import { eq } from "drizzle-orm";
import { db, respondersTable, touristProfilesTable, usersTable } from "@workspace/db";
import { logger } from "./logger";

const demoUsers = [
  { name: "Ananya Mehta", email: "tourist@prahaar.demo", role: "TOURIST" },
  { name: "Dev Rao", email: "responder@prahaar.demo", role: "RESPONDER" },
  { name: "Mira Sen", email: "admin@prahaar.demo", role: "ADMIN" },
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

  logger.info("Demo foundation data ready");
}