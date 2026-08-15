import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { db, routesTable, tripsTable, usersTable } from "@workspace/db";
import {
  GetCurrentTripQueryParams,
  GetCurrentTripResponse,
  GetRouteSafetyParams,
  GetRouteSafetyResponse,
  PlanTripBody,
  PlanTripResponse,
  SelectTripRouteBody,
  SelectTripRouteResponse,
  StartTripBody,
  StartTripResponse,
} from "@workspace/api-zod";
import {
  assessmentFromData,
  getRouteAssessment,
} from "../services/route-safety";
import { routeSafetyFactorsTable } from "@workspace/db";

const router: IRouter = Router();

async function isTourist(userId: number): Promise<boolean> {
  const [user] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(and(eq(usersTable.id, userId), eq(usersTable.role, "TOURIST")))
    .limit(1);
  return Boolean(user);
}

async function planResponse(
  trip: typeof tripsTable.$inferSelect,
): Promise<unknown> {
  const routes = await db.select().from(routesTable).orderBy(routesTable.id);
  const factors = await db
    .select()
    .from(routeSafetyFactorsTable)
    .where(inArray(routeSafetyFactorsTable.routeId, routes.map((route) => route.id)));
  const assessments = routes.map((route) =>
    assessmentFromData(
      route,
      factors.filter((factor) => factor.routeId === route.id),
    ),
  );

  return PlanTripResponse.parse({
    tripId: trip.id,
    touristUserId: trip.touristUserId,
    startLocation: trip.startLocation,
    destination: trip.destination,
    status: trip.status,
    routes: assessments,
  });
}

function tripResponse(trip: typeof tripsTable.$inferSelect) {
  return {
    id: trip.id,
    touristUserId: trip.touristUserId,
    startLocation: trip.startLocation,
    destination: trip.destination,
    status: trip.status,
    selectedRouteId: trip.selectedRouteId,
    startedAt: trip.startedAt?.toISOString() ?? null,
    createdAt: trip.createdAt.toISOString(),
  };
}

router.post("/trips/plan", async (req, res): Promise<void> => {
  const parsed = PlanTripBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Choose both a starting point and destination." });
    return;
  }
  if (!(await isTourist(parsed.data.touristUserId))) {
    res.status(400).json({ error: "Only a tourist demo account can plan a trip." });
    return;
  }

  const [trip] = await db
    .insert(tripsTable)
    .values({
      touristUserId: parsed.data.touristUserId,
      startLocation: parsed.data.startLocation,
      destination: parsed.data.destination,
      status: "PLANNING",
    })
    .returning();

  if (!trip) {
    res.status(500).json({ error: "The trip could not be created." });
    return;
  }

  res.json(await planResponse(trip));
});

router.post("/trips/select", async (req, res): Promise<void> => {
  const parsed = SelectTripRouteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Choose one of the available routes." });
    return;
  }

  const [trip] = await db
    .select()
    .from(tripsTable)
    .where(
      and(
        eq(tripsTable.id, parsed.data.tripId),
        eq(tripsTable.touristUserId, parsed.data.touristUserId),
      ),
    )
    .limit(1);
  const [route] = await db
    .select({ id: routesTable.id })
    .from(routesTable)
    .where(eq(routesTable.id, parsed.data.routeId))
    .limit(1);

  if (!trip || !route) {
    res.status(404).json({ error: "That trip or route could not be found." });
    return;
  }
  if (trip.status === "ACTIVE") {
    res.status(400).json({ error: "This trip is already active." });
    return;
  }

  const [updated] = await db
    .update(tripsTable)
    .set({ selectedRouteId: route.id, status: "SELECTED" })
    .where(eq(tripsTable.id, trip.id))
    .returning();

  if (!updated) {
    res.status(500).json({ error: "The route could not be selected." });
    return;
  }
  res.json(SelectTripRouteResponse.parse(tripResponse(updated)));
});

router.post("/trips/start", async (req, res): Promise<void> => {
  const parsed = StartTripBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Select a route before starting your trip." });
    return;
  }

  const [trip] = await db
    .select()
    .from(tripsTable)
    .where(
      and(
        eq(tripsTable.id, parsed.data.tripId),
        eq(tripsTable.touristUserId, parsed.data.touristUserId),
      ),
    )
    .limit(1);
  if (!trip) {
    res.status(404).json({ error: "That trip could not be found." });
    return;
  }
  if (!trip.selectedRouteId) {
    res.status(400).json({ error: "Select one route before starting your trip." });
    return;
  }

  const [activeTrip] = await db
    .select({ id: tripsTable.id })
    .from(tripsTable)
    .where(
      and(
        eq(tripsTable.touristUserId, parsed.data.touristUserId),
        eq(tripsTable.status, "ACTIVE"),
        ne(tripsTable.id, trip.id),
      ),
    )
    .orderBy(desc(tripsTable.createdAt))
    .limit(1);
  if (activeTrip) {
    res.status(409).json({
      error: "You already have an active trip. Finish it before starting another.",
    });
    return;
  }
  if (trip.status === "ACTIVE") {
    res.json(StartTripResponse.parse(tripResponse(trip)));
    return;
  }

  const [updated] = await db
    .update(tripsTable)
    .set({ status: "ACTIVE", startedAt: new Date() })
    .where(eq(tripsTable.id, trip.id))
    .returning();
  if (!updated) {
    res.status(500).json({ error: "The trip could not be started." });
    return;
  }
  res.json(StartTripResponse.parse(tripResponse(updated)));
});

router.get("/trips/current", async (req, res): Promise<void> => {
  const parsed = GetCurrentTripQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "A valid tourist user is required." });
    return;
  }

  const [trip] = await db
    .select()
    .from(tripsTable)
    .where(
      and(
        eq(tripsTable.touristUserId, parsed.data.touristUserId),
        eq(tripsTable.status, "ACTIVE"),
      ),
    )
    .orderBy(desc(tripsTable.startedAt))
    .limit(1);

  res.json(
    GetCurrentTripResponse.parse({
      hasTrip: Boolean(trip),
      tripId: trip?.id ?? null,
      touristUserId: trip?.touristUserId ?? null,
      startLocation: trip?.startLocation ?? null,
      destination: trip?.destination ?? null,
      status: trip?.status ?? null,
      selectedRouteId: trip?.selectedRouteId ?? null,
      startedAt: trip?.startedAt?.toISOString() ?? null,
      createdAt: trip?.createdAt?.toISOString() ?? null,
    }),
  );
});

router.get("/routes/:routeId/safety", async (req, res): Promise<void> => {
  const parsed = GetRouteSafetyParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "A valid route is required." });
    return;
  }

  const assessment = await getRouteAssessment(parsed.data.routeId);
  if (!assessment) {
    res.status(404).json({ error: "That route could not be found." });
    return;
  }

  res.json(GetRouteSafetyResponse.parse(assessment));
});

export default router;