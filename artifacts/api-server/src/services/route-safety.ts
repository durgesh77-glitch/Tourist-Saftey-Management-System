import { desc, eq } from "drizzle-orm";
import {
  db,
  routeSafetyFactorsTable,
  routesTable,
  type Route,
  type RouteSafetyFactor,
} from "@workspace/db";

export const RISK_THRESHOLDS = [
  { max: 20, level: "SAFE" },
  { max: 40, level: "LOW" },
  { max: 60, level: "MODERATE" },
  { max: 80, level: "HIGH" },
  { max: 100, level: "CRITICAL" },
] as const;

const FACTOR_WEIGHTS: Record<string, number> = {
  historical_incidents: 25,
  emergency_access: 15,
  weather: 15,
  current_incidents: 10,
  time_of_day: 10,
  crowd_density: 5,
  network_availability: 5,
  route_isolation: 5,
  road_accessibility: 5,
  safety_infrastructure: 5,
};

const routeTags: Record<string, string> = {
  ROUTE_A: "BALANCED ROUTE",
  ROUTE_B: "FASTEST ROUTE",
  ROUTE_C: "SAFEST ROUTE",
};

function riskLevelForScore(score: number): string {
  return (
    RISK_THRESHOLDS.find((threshold) => score <= threshold.max)?.level ??
    "CRITICAL"
  );
}

function impactForFactor(factor: RouteSafetyFactor): "increasing" | "reducing" {
  return factor.score / factor.maxScore >= 0.45 ? "increasing" : "reducing";
}

export type RouteAssessment = {
  id: number;
  routeCode: string;
  name: string;
  distanceKm: number;
  estimatedMinutes: number;
  safetyScore: number;
  riskLevel: string;
  routeTag: string;
  emergencyServiceAccessibility: string;
  historicalIncidentCount: number;
  policeAvailability: string;
  hospitalAvailability: string;
  networkAvailability: string;
  roadAccessibility: string;
  riskIncreasingFactors: string[];
  riskReducingFactors: string[];
  factorBreakdown: Array<{
    key: string;
    label: string;
    score: number;
    maxScore: number;
    weightPercent: number;
    impact: "increasing" | "reducing";
    explanation: string;
  }>;
};

export function scoreFromFactors(factors: RouteSafetyFactor[]): number {
  const total = factors.reduce((sum, factor) => sum + factor.score, 0);
  const maximum = factors.reduce((sum, factor) => sum + factor.maxScore, 0);
  if (maximum === 0) return 0;
  return Math.round((total / maximum) * 100);
}

export async function getRouteAssessment(
  routeId: number,
): Promise<RouteAssessment | null> {
  const [route] = await db
    .select()
    .from(routesTable)
    .where(eq(routesTable.id, routeId))
    .limit(1);
  if (!route) return null;

  const factors = await db
    .select()
    .from(routeSafetyFactorsTable)
    .where(eq(routeSafetyFactorsTable.routeId, routeId))
    .orderBy(desc(routeSafetyFactorsTable.maxScore));

  return assessmentFromData(route, factors);
}

export function assessmentFromData(
  route: Route,
  factors: RouteSafetyFactor[],
): RouteAssessment {
  const score = scoreFromFactors(factors);
  const sortedIncreasing = factors
    .filter((factor) => impactForFactor(factor) === "increasing")
    .sort((a, b) => b.score / b.maxScore - a.score / a.maxScore)
    .slice(0, 4);
  const sortedReducing = factors
    .filter((factor) => impactForFactor(factor) === "reducing")
    .sort((a, b) => a.score / a.maxScore - b.score / b.maxScore)
    .slice(0, 4);

  return {
    id: route.id,
    routeCode: route.routeCode,
    name: route.name,
    distanceKm: route.distanceKm,
    estimatedMinutes: route.estimatedMinutes,
    safetyScore: score,
    riskLevel: riskLevelForScore(score),
    routeTag: route.routeTag || routeTags[route.routeCode] || "ROUTE OPTION",
    emergencyServiceAccessibility: route.emergencyServiceAccessibility,
    historicalIncidentCount: route.historicalIncidentCount,
    policeAvailability: route.policeAvailability,
    hospitalAvailability: route.hospitalAvailability,
    networkAvailability: route.networkAvailability,
    roadAccessibility: route.roadAccessibility,
    riskIncreasingFactors: sortedIncreasing.map(
      (factor) => `${factor.factorLabel} — ${factor.explanation}`,
    ),
    riskReducingFactors: sortedReducing.map(
      (factor) => `${factor.factorLabel} — ${factor.explanation}`,
    ),
    factorBreakdown: factors.map((factor) => ({
      key: factor.factorKey,
      label: factor.factorLabel,
      score: factor.score,
      maxScore: factor.maxScore,
      weightPercent: FACTOR_WEIGHTS[factor.factorKey] ?? factor.maxScore,
      impact: impactForFactor(factor),
      explanation: factor.explanation,
    })),
  };
}