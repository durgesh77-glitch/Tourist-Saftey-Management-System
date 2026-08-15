import { eq } from "drizzle-orm";
import {
  db,
  respondersTable,
  routeSafetyFactorsTable,
  routesTable,
  touristProfilesTable,
  usersTable,
} from "@workspace/db";
import { logger } from "./logger";

const demoUsers = [
  { name: "Ananya Mehta", email: "tourist@prahaar.demo", role: "TOURIST" },
  { name: "Dev Rao", email: "responder@prahaar.demo", role: "RESPONDER" },
  { name: "Mira Sen", email: "admin@prahaar.demo", role: "ADMIN" },
] as const;

const routeSeeds = [
  {
    routeCode: "ROUTE_A",
    name: "Main Highway",
    routeTag: "BALANCED ROUTE",
    distanceKm: 9.6,
    estimatedMinutes: 34,
    emergencyServiceAccessibility: "Good access",
    historicalIncidentCount: 4,
    policeAvailability: "Nearby at 2.1 km",
    hospitalAvailability: "12 min to hospital",
    networkAvailability: "Strong",
    roadAccessibility: "Fully accessible",
    factors: [
      ["historical_incidents", "Historical incidents", 10, 25, "Some prior incidents on this corridor."],
      ["emergency_access", "Emergency access", 4, 15, "Responders can reach the main highway quickly."],
      ["weather", "Weather condition", 4, 15, "Light exposure to changing weather conditions."],
      ["current_incidents", "Current incidents", 2, 10, "No active incident cluster detected."],
      ["time_of_day", "Time of day", 3, 10, "Moderate traffic at the selected demo time."],
      ["crowd_density", "Crowd density", 2, 5, "Regular tourist and local movement."],
      ["network_availability", "Network availability", 2, 5, "Reliable mobile coverage along most of the route."],
      ["route_isolation", "Route isolation", 3, 5, "Short stretches have fewer nearby services."],
      ["road_accessibility", "Road accessibility", 2, 5, "Standard vehicles and emergency vehicles can pass."],
      ["safety_infrastructure", "Nearby safety infrastructure", 2, 5, "Lighting and signage are available at key points."],
    ],
  },
  {
    routeCode: "ROUTE_B",
    name: "Riverside Road",
    routeTag: "FASTEST ROUTE",
    distanceKm: 7.8,
    estimatedMinutes: 25,
    emergencyServiceAccessibility: "Limited access",
    historicalIncidentCount: 9,
    policeAvailability: "6.4 km to station",
    hospitalAvailability: "22 min to hospital",
    networkAvailability: "Intermittent",
    roadAccessibility: "Narrow in sections",
    factors: [
      ["historical_incidents", "Historical incidents", 17, 25, "Recent incident frequency is elevated near the river bend."],
      ["emergency_access", "Emergency access", 9, 15, "Limited access points can slow emergency arrival."],
      ["weather", "Weather condition", 10, 15, "Low-lying sections are more exposed to heavy rain."],
      ["current_incidents", "Current incidents", 7, 10, "A simulated caution signal is active near the promenade."],
      ["time_of_day", "Time of day", 8, 10, "Visibility is reduced on the riverside stretch."],
      ["crowd_density", "Crowd density", 4, 5, "The promenade is busy around the demo travel window."],
      ["network_availability", "Network availability", 4, 5, "Coverage drops across two riverside sections."],
      ["route_isolation", "Route isolation", 4, 5, "Longer gaps between staffed public locations."],
      ["road_accessibility", "Road accessibility", 3, 5, "Narrow sections may slow a response vehicle."],
      ["safety_infrastructure", "Nearby safety infrastructure", 4, 5, "Fewer lit public safety points are nearby."],
    ],
  },
  {
    routeCode: "ROUTE_C",
    name: "Hill View Road",
    routeTag: "SAFEST ROUTE",
    distanceKm: 12.4,
    estimatedMinutes: 46,
    emergencyServiceAccessibility: "Two access points",
    historicalIncidentCount: 1,
    policeAvailability: "Nearby at 1.4 km",
    hospitalAvailability: "10 min to hospital",
    networkAvailability: "Strong",
    roadAccessibility: "Clear and maintained",
    factors: [
      ["historical_incidents", "Historical incidents", 4, 25, "Very few historical incidents in the corridor."],
      ["emergency_access", "Emergency access", 2, 15, "Two clear access points support a quick response."],
      ["weather", "Weather condition", 2, 15, "Conditions are stable on the higher route."],
      ["current_incidents", "Current incidents", 1, 10, "No current incident signal is present."],
      ["time_of_day", "Time of day", 1, 10, "The route remains visible and lightly trafficked."],
      ["crowd_density", "Crowd density", 1, 5, "Low crowd density keeps movement predictable."],
      ["network_availability", "Network availability", 1, 5, "Strong coverage is available end to end."],
      ["route_isolation", "Route isolation", 1, 5, "Safety facilities are spaced along the route."],
      ["road_accessibility", "Road accessibility", 1, 5, "The road is clear and maintained."],
      ["safety_infrastructure", "Nearby safety infrastructure", 1, 5, "Lighting, signage, and staffed points are present."],
    ],
  },
] as const;

export async function seedDemoData(): Promise<void> {
  for (const demoUser of demoUsers) {
    const [user] = await db
      .insert(usersTable)
      .values(demoUser)
      .onConflictDoNothing({ target: usersTable.email })
      .returning();

    const existingUser =
      user ??
      (await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.email, demoUser.email))
        .limit(1))[0];

    if (!existingUser) {
      continue;
    }

    if (demoUser.role === "TOURIST") {
      await db
        .insert(touristProfilesTable)
        .values({
          userId: existingUser.id,
          emergencyContact: "Not configured",
          preferredLanguage: "English",
        })
        .onConflictDoNothing();
    }

    if (demoUser.role === "RESPONDER") {
      await db
        .insert(respondersTable)
        .values({
          userId: existingUser.id,
          availabilityStatus: "AVAILABLE",
          responderType: "Field response",
        })
        .onConflictDoNothing();
    }
  }

  for (const routeSeed of routeSeeds) {
    const [insertedRoute] = await db
      .insert(routesTable)
      .values({
        routeCode: routeSeed.routeCode,
        name: routeSeed.name,
        routeTag: routeSeed.routeTag,
        distanceKm: routeSeed.distanceKm,
        estimatedMinutes: routeSeed.estimatedMinutes,
        emergencyServiceAccessibility: routeSeed.emergencyServiceAccessibility,
        historicalIncidentCount: routeSeed.historicalIncidentCount,
        policeAvailability: routeSeed.policeAvailability,
        hospitalAvailability: routeSeed.hospitalAvailability,
        networkAvailability: routeSeed.networkAvailability,
        roadAccessibility: routeSeed.roadAccessibility,
      })
      .onConflictDoNothing({ target: routesTable.routeCode })
      .returning();

    const route =
      insertedRoute ??
      (
        await db
          .select()
          .from(routesTable)
          .where(eq(routesTable.routeCode, routeSeed.routeCode))
          .limit(1)
      )[0];

    if (!route) continue;

    await db
      .insert(routeSafetyFactorsTable)
      .values(
        routeSeed.factors.map(
          ([factorKey, factorLabel, score, maxScore, explanation]) => ({
            routeId: route.id,
            factorKey,
            factorLabel,
            score,
            maxScore,
            explanation,
          }),
        ),
      )
      .onConflictDoNothing({
        target: [
          routeSafetyFactorsTable.routeId,
          routeSafetyFactorsTable.factorKey,
        ],
      });
  }

  logger.info("Demo foundation data ready");
}