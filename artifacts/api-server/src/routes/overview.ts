import { count } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { db, respondersTable, touristProfilesTable, usersTable } from "@workspace/db";
import { GetPlatformOverviewResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/overview", async (_req, res): Promise<void> => {
  const [userCount] = await db.select({ value: count() }).from(usersTable);
  const [touristCount] = await db
    .select({ value: count() })
    .from(touristProfilesTable);
  const [responderCount] = await db
    .select({ value: count() })
    .from(respondersTable);

  res.json(
    GetPlatformOverviewResponse.parse({
      status: "Foundation online",
      activeRoles: Number(userCount?.value ?? 0),
      foundationModules: 3,
      responseReadiness:
        Number(touristCount?.value ?? 0) > 0 &&
        Number(responderCount?.value ?? 0) > 0
          ? "Demo network ready"
          : "Setup in progress",
      lastUpdated: new Date().toISOString(),
    }),
  );
});

export default router;