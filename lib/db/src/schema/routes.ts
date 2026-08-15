import { integer, pgTable, real, serial, text, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const routesTable = pgTable("routes", {
  id: serial("id").primaryKey(),
  routeCode: text("route_code").notNull().unique(),
  name: text("name").notNull(),
  routeTag: text("route_tag").notNull(),
  distanceKm: real("distance_km").notNull(),
  estimatedMinutes: integer("estimated_minutes").notNull(),
  emergencyServiceAccessibility: text("emergency_service_accessibility").notNull(),
  historicalIncidentCount: integer("historical_incident_count").notNull(),
  policeAvailability: text("police_availability").notNull(),
  hospitalAvailability: text("hospital_availability").notNull(),
  networkAvailability: text("network_availability").notNull(),
  roadAccessibility: text("road_accessibility").notNull(),
});

export const insertRouteSchema = createInsertSchema(routesTable).omit({
  id: true,
});

export type InsertRoute = z.infer<typeof insertRouteSchema>;
export type Route = typeof routesTable.$inferSelect;

export const routeSafetyFactorsTable = pgTable(
  "route_safety_factors",
  {
    id: serial("id").primaryKey(),
    routeId: integer("route_id")
      .notNull()
      .references(() => routesTable.id, { onDelete: "cascade" }),
    factorKey: text("factor_key").notNull(),
    factorLabel: text("factor_label").notNull(),
    score: real("score").notNull(),
    maxScore: real("max_score").notNull(),
    explanation: text("explanation").notNull(),
  },
  (table) => ({
    routeFactorUnique: uniqueIndex("route_safety_factors_route_key_unique").on(
      table.routeId,
      table.factorKey,
    ),
  }),
);

export const insertRouteSafetyFactorSchema = createInsertSchema(
  routeSafetyFactorsTable,
).omit({
  id: true,
});

export type InsertRouteSafetyFactor = z.infer<
  typeof insertRouteSafetyFactorSchema
>;
export type RouteSafetyFactor = typeof routeSafetyFactorsTable.$inferSelect;