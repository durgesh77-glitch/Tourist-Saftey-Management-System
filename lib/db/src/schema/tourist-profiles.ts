import { integer, pgTable, serial, text, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const touristProfilesTable = pgTable(
  "tourist_profiles",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    emergencyContact: text("emergency_contact").notNull(),
    preferredLanguage: text("preferred_language").notNull(),
  },
  (table) => ({
    userIdUnique: uniqueIndex("tourist_profiles_user_id_unique").on(table.userId),
  }),
);

export const insertTouristProfileSchema = createInsertSchema(touristProfilesTable).omit({
  id: true,
});

export type InsertTouristProfile = z.infer<typeof insertTouristProfileSchema>;
export type TouristProfile = typeof touristProfilesTable.$inferSelect;