import { integer, pgTable, serial, text, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const respondersTable = pgTable(
  "responders",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    availabilityStatus: text("availability_status").notNull(),
    responderType: text("responder_type").notNull(),
  },
  (table) => ({
    userIdUnique: uniqueIndex("responders_user_id_unique").on(table.userId),
  }),
);

export const insertResponderSchema = createInsertSchema(respondersTable).omit({
  id: true,
});

export type InsertResponder = z.infer<typeof insertResponderSchema>;
export type Responder = typeof respondersTable.$inferSelect;