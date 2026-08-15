import { AlertCircle, ArrowLeft, ArrowRight, Check, ChevronDown, Clock3, Compass, Info, Loader2, MapPin, Route as RouteIcon, ShieldAlert, ShieldCheck, Signal, Siren, Stethoscope } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { getGetRouteSafetyQueryKey, useGetRouteSafety, usePlanTrip, useSelectTripRoute, useStartTrip } from "@workspace/api-client-react";
import type { RouteSafetyAssessment, TripPlanResponse } from "@workspace/api-client-react";
import { BrandMark } from "@/components/brand-mark";
import { SectionLabel } from "@/components/section-label";
import { getStoredSession } from "@/lib/session";

const locations = [
  { value: "Kesar Gate", detail: "Old city district" },
  { value: "Lakeview Transit Hub", detail: "North interchange" },
  { value: "Amber Ridge Market", detail: "Hill market quarter" },
  { value: "Riverfront Museum", detail: "East promenade" },
  { value: "Cedar Point Lodge", detail: "Outer valley" },
];

function errorCopy(error: unknown) {
  const message = typeof error === "object" && error !== null
    ? ((error as { error?: string; message?: string }).error ?? (error as { message?: string }).message)
    : undefined;
  if (message && /active trip|already.*trip|current trip/i.test(message)) {
    return "You already have an active trip. Finish it before planning or starting another.";
  }
  if (typeof error === "object" && error !== null) {
    const value = error as { error?: string; message?: string };
    return value.error ?? value.message ?? "The safety service did not respond. Try again.";
  }
  return "The safety service did not respond. Try again.";
}

function scoreTone(riskLevel: string) {
  if (riskLevel === "SAFE" || riskLevel === "LOW") return { text: "text-primary", bar: "bg-primary", wash: "bg-primary/10" };
  if (riskLevel === "MODERATE") return { text: "text-accent-foreground", bar: "bg-accent", wash: "bg-accent/15" };
  if (riskLevel === "HIGH") return { text: "text-orange-700", bar: "bg-orange-600", wash: "bg-orange-100" };
  return { text: "text-destructive", bar: "bg-destructive", wash: "bg-destructive/10" };
}

function RouteMap({ routes, selectedId, onSelect, start, destination }: { routes: RouteSafetyAssessment[]; selectedId: number | null; onSelect: (route: RouteSafetyAssessment) => void; start: string; destination: string }) {
  const routeColors = ["#167b70", "#d49b28", "#b94b3d"];
  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-[#e9eee8] p-4 shadow-soft sm:p-7" data-testid="visual-route-map">
      <div className="signal-grid absolute inset-0 opacity-40" />
      <div className="relative min-h-[340px] sm:min-h-[400px]">
        <div className="absolute left-2 top-2 z-10 max-w-[140px] rounded-xl border border-border/80 bg-card/95 p-3 shadow-sm sm:left-4 sm:top-4"><div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground"><span className="grid size-5 place-items-center rounded-md bg-primary text-primary-foreground"><MapPin size={12} /></span> Start</div><p className="mt-2 text-xs font-bold leading-4">{start || "Choose start"}</p></div>
        <div className="absolute bottom-2 right-2 z-10 max-w-[140px] rounded-xl border border-border/80 bg-card/95 p-3 text-right shadow-sm sm:bottom-4 sm:right-4"><div className="flex items-center justify-end gap-2 text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">Destination <span className="grid size-5 place-items-center rounded-md bg-destructive text-destructive-foreground"><MapPin size={12} /></span></div><p className="mt-2 text-xs font-bold leading-4">{destination || "Choose destination"}</p></div>
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 800 400" preserveAspectRatio="none" aria-label="Simulated route map">
          <path d="M102 82 C 212 28, 278 170, 384 126 S 576 86, 690 302" fill="none" stroke="#c4cdc4" strokeWidth="34" strokeLinecap="round" />
          <path d="M102 82 C 212 28, 278 170, 384 126 S 576 86, 690 302" fill="none" stroke="#f4f6f1" strokeWidth="22" strokeLinecap="round" strokeDasharray="4 9" />
          {routes.map((route, index) => {
            const paths = ["M102 82 C 220 56, 290 70, 390 154 S 552 218, 690 302", "M102 82 C 192 140, 284 245, 390 210 S 545 152, 690 302", "M102 82 C 220 246, 320 300, 445 264 S 590 276, 690 302"];
            const selected = route.id === selectedId;
            return <path key={route.id} d={paths[index] ?? paths[0]} onClick={() => onSelect(route)} fill="none" stroke={routeColors[index] ?? routeColors[0]} strokeWidth={selected ? 9 : 5} strokeLinecap="round" strokeDasharray={selected ? undefined : "12 11"} opacity={selected ? 1 : .72} className="cursor-pointer transition-all duration-300" data-testid={`path-route-${route.routeCode}`} />;
          })}
          <circle cx="102" cy="82" r="9" fill="#167b70" stroke="#f4f6f1" strokeWidth="5" /><circle cx="690" cy="302" r="9" fill="#b94b3d" stroke="#f4f6f1" strokeWidth="5" />
        </svg>
        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-3 rounded-xl border border-border/70 bg-card/90 px-3 py-2.5 backdrop-blur-sm sm:left-7 sm:right-7"><span className="font-mono-app text-[9px] uppercase tracking-wider text-muted-foreground">Tap a route</span>{routes.map((route, index) => <button key={route.id} onClick={() => onSelect(route)} className={`focus-ring inline-flex items-center gap-1.5 text-xs font-extrabold ${route.id === selectedId ? "text-foreground" : "text-muted-foreground"}`} data-testid={`button-map-route-${route.routeCode}`}><span className="size-2 rounded-full" style={{ backgroundColor: routeColors[index] ?? routeColors[0] }} /> {route.routeCode}</button>)}</div>
      </div>
    </div>
  );
}

function RouteCard({ route, selected, onSelect, disabled }: { route: RouteSafetyAssessment; selected: boolean; onSelect: () => void; disabled: boolean }) {
  const tone = scoreTone(route.riskLevel);
  return (
    <button onClick={onSelect} disabled={disabled} className={`focus-ring w-full rounded-2xl border p-5 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-70 ${selected ? "border-primary bg-primary/[.055] shadow-lift" : "border-border/80 bg-card hover:-translate-y-0.5 hover:border-primary/40"}`} data-testid={`button-select-route-${route.routeCode}`}>
      <div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><span className="font-mono-app text-[10px] font-medium uppercase tracking-[.18em] text-primary">{route.routeCode}</span>{selected && <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-primary-foreground"><Check size={10} /> Selected</span>}</div><h3 className="mt-2 text-lg font-extrabold tracking-tight">{route.name}</h3><p className="mt-1 text-xs text-muted-foreground">{route.routeTag}</p></div><div className={`text-4xl font-extrabold tracking-[-.06em] ${tone.text}`} data-testid={`text-route-score-${route.routeCode}`}>{route.safetyScore}<span className="text-xs tracking-normal text-muted-foreground">/100</span></div></div>
      <div className="mt-5 flex items-center gap-4 border-t border-border/70 pt-4 text-xs font-semibold text-muted-foreground"><span className="inline-flex items-center gap-1.5"><RouteIcon size={13} /> {route.distanceKm} km</span><span className="inline-flex items-center gap-1.5"><Clock3 size={13} /> {route.estimatedMinutes} min</span><span className={`ml-auto rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${tone.wash} ${tone.text}`}>{route.riskLevel}</span></div>
    </button>
  );
}

export default function TouristPlan() {
  const [, setLocation] = useLocation();
  const session = getStoredSession();
  const touristUserId = session?.user.id ?? 1;
  const [start, setStart] = useState("");
  const [destination, setDestination] = useState("");
  const [plan, setPlan] = useState<TripPlanResponse | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const planMutation = usePlanTrip();
  const selectMutation = useSelectTripRoute();
  const startMutation = useStartTrip();
  const selectedRouteQuery = useGetRouteSafety(
    selectedRouteId ?? 0,
    { query: { enabled: Boolean(selectedRouteId), queryKey: getGetRouteSafetyQueryKey(selectedRouteId ?? 0) } },
  );
  const selectedRoute = useMemo(() => plan?.routes.find((route) => route.id === selectedRouteId) ?? null, [plan?.routes, selectedRouteId]);
  const assessment = selectedRouteQuery.data ?? selectedRoute;
  const busy = selectMutation.isPending || startMutation.isPending;

  function submitPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanStart = start.trim();
    const cleanDestination = destination.trim();
    if (!cleanStart || !cleanDestination) {
      setFormError("Choose both a start and destination before comparing routes.");
      return;
    }
    if (cleanStart === cleanDestination) {
      setFormError("Start and destination must be different locations.");
      return;
    }
    setFormError("");
    setPlan(null);
    setSelectedRouteId(null);
    planMutation.mutate({ data: { touristUserId, startLocation: cleanStart, destination: cleanDestination } }, { onSuccess: (response) => setPlan(response) });
  }

  function selectRoute(route: RouteSafetyAssessment) {
    if (!plan?.tripId || selectMutation.isPending) return;
    setSelectedRouteId(route.id);
    selectMutation.mutate(
      { data: { touristUserId, tripId: plan.tripId, routeId: route.id } },
      { onSuccess: (response) => setSelectedRouteId(response.selectedRouteId ?? route.id) },
    );
  }

  function startTrip() {
    if (!plan?.tripId || !selectedRouteId) return;
    startMutation.mutate(
      { data: { touristUserId, tripId: plan.tripId } },
      { onSuccess: () => setLocation("/dashboard/tourist") },
    );
  }

  return (
    <div className="noise min-h-[100dvh] bg-background">
      <header className="border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <Link href="/" className="focus-ring rounded-xl" data-testid="link-planner-home"><BrandMark /></Link>
          <Link href="/dashboard/tourist" className="focus-ring inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground" data-testid="link-back-dashboard"><ArrowLeft size={16} /> Back to dashboard</Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] px-5 py-9 sm:px-8 sm:py-14">
        <div className="max-w-3xl"><SectionLabel>Trip planner / simulated routes</SectionLabel><h1 className="mt-3 text-4xl font-extrabold leading-[1.04] tracking-[-.05em] sm:text-6xl">Compare the safety picture<br /><span className="text-primary">before you leave.</span></h1><p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">Select fictional locations below. PRAHAAR returns three backend-assessed options; the score and risk level are never estimated in the browser.</p></div>

        <form onSubmit={submitPlan} className="mt-9 rounded-3xl border border-border/80 bg-card p-5 shadow-soft sm:p-7" data-testid="form-plan-trip">
          <div className="grid gap-5 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
            <label className="block"><span className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.16em] text-muted-foreground"><span className="grid size-5 place-items-center rounded-md bg-primary text-primary-foreground"><MapPin size={11} /></span> Start location</span><div className="relative mt-2"><select value={start} onChange={(event) => setStart(event.target.value)} className="focus-ring w-full appearance-none rounded-xl border border-input bg-background px-4 py-3.5 pr-10 text-sm font-semibold outline-none focus:border-primary" data-testid="select-trip-start"><option value="">Choose a location</option>{locations.map((location) => <option key={location.value} value={location.value}>{location.value} — {location.detail}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={17} /></div></label>
            <label className="block"><span className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.16em] text-muted-foreground"><span className="grid size-5 place-items-center rounded-md bg-destructive text-destructive-foreground"><MapPin size={11} /></span> Destination</span><div className="relative mt-2"><select value={destination} onChange={(event) => setDestination(event.target.value)} className="focus-ring w-full appearance-none rounded-xl border border-input bg-background px-4 py-3.5 pr-10 text-sm font-semibold outline-none focus:border-primary" data-testid="select-trip-destination"><option value="">Choose a location</option>{locations.map((location) => <option key={location.value} value={location.value}>{location.value} — {location.detail}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={17} /></div></label>
            <button type="submit" disabled={planMutation.isPending} className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-extrabold text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60" data-testid="button-compare-routes">{planMutation.isPending ? <><Loader2 size={17} className="animate-spin" /> Assessing</> : <><Compass size={17} /> Compare routes</>}</button>
          </div>
          {formError && <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-destructive" data-testid="status-plan-validation"><AlertCircle size={14} /> {formError}</p>}
          {planMutation.isError && <div className="mt-4 flex flex-col gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-xs text-destructive sm:flex-row sm:items-center sm:justify-between" data-testid="status-plan-error"><span className="flex items-center gap-2 font-semibold"><AlertCircle size={15} /> {errorCopy(planMutation.error)}</span><button type="button" onClick={() => submitPlan({ preventDefault: () => {} } as FormEvent<HTMLFormElement>)} className="focus-ring w-fit font-bold underline" data-testid="button-retry-plan">Try again</button></div>}
        </form>

        {planMutation.isPending && <section className="mt-9 grid gap-5 lg:grid-cols-[1.15fr_.85fr]"><div className="h-[400px] animate-pulse rounded-3xl bg-secondary/70" /><div className="space-y-3">{[1, 2, 3].map((item) => <div key={item} className="h-36 animate-pulse rounded-2xl bg-secondary/60" />)}</div></section>}
        {plan && !planMutation.isPending && <section className="mt-9" aria-labelledby="route-results-heading" data-testid="section-route-results">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="font-mono-app text-[10px] uppercase tracking-[.2em] text-muted-foreground">Assessment / trip {plan.tripId}</p><h2 id="route-results-heading" className="mt-2 text-2xl font-extrabold tracking-tight">Three routes, one informed choice.</h2><p className="mt-2 text-xs text-muted-foreground">Phase 2 risk thresholds treat a lower score as lower exposure.</p></div><span className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground"><Signal size={14} className="text-primary" /> Service response received</span></div>
          <div className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]"><RouteMap routes={plan.routes} selectedId={selectedRouteId} onSelect={selectRoute} start={plan.startLocation} destination={plan.destination} /><div className="space-y-3">{plan.routes.map((route) => <RouteCard key={route.id} route={route} selected={selectedRouteId === route.id} onSelect={() => selectRoute(route)} disabled={busy} />)}</div></div>

          {selectMutation.isError && <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between" data-testid="status-select-route-error"><span className="flex items-center gap-2 font-semibold"><AlertCircle size={16} /> {errorCopy(selectMutation.error)}</span><span className="text-xs font-semibold">Choose another route to retry.</span></div>}

          {selectedRoute && assessment && <article className="mt-5 rounded-3xl border border-border/80 bg-card p-6 shadow-soft sm:p-8" data-testid="panel-route-assessment">
            <div className="flex flex-col gap-6 xl:flex-row xl:justify-between"><div className="max-w-xl"><div className="flex flex-wrap items-center gap-2"><span className="font-mono-app text-[10px] uppercase tracking-[.18em] text-primary">{assessment.routeCode} / selected route</span><span className="rounded-full bg-secondary px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider">{assessment.riskLevel} risk</span></div><h3 className="mt-3 text-2xl font-extrabold tracking-tight">{assessment.name}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{assessment.routeTag}. Review the factors below before starting.</p></div><div className="flex items-center gap-4 rounded-2xl bg-secondary/60 px-5 py-4"><div className={`text-5xl font-extrabold tracking-[-.07em] ${scoreTone(assessment.riskLevel).text}`} data-testid="text-selected-route-score">{assessment.safetyScore}</div><div className="border-l border-border pl-4"><p className="font-mono-app text-[10px] uppercase tracking-wider text-muted-foreground">Safety score</p><p className="mt-1 text-xs font-bold text-muted-foreground">Backend assessed / 100</p></div></div></div>
            <div className="mt-7 grid gap-5 border-t border-border/70 pt-6 xl:grid-cols-[1fr_1fr]">
              <div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-muted-foreground">Why this score</p>{selectedRouteQuery.isLoading && <div className="mt-4 space-y-2">{[1, 2, 3].map((item) => <div key={item} className="h-12 animate-pulse rounded-xl bg-secondary/70" />)}</div>}{selectedRouteQuery.isError && <p className="mt-4 text-xs text-destructive" data-testid="status-assessment-error">The detailed factor breakdown could not be loaded. <button onClick={() => selectedRouteQuery.refetch()} className="focus-ring font-bold underline" data-testid="button-retry-assessment">Retry</button></p>}{!selectedRouteQuery.isLoading && !selectedRouteQuery.isError && <div className="mt-4 space-y-2">{assessment.factorBreakdown.map((factor) => <div key={factor.key} className="rounded-xl border border-border/70 bg-background/60 p-3"><div className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-xs font-bold">{factor.impact === "reducing" ? <ShieldCheck size={14} className="text-primary" /> : <ShieldAlert size={14} className="text-destructive" />}{factor.label}</span><span className="font-mono-app text-[10px] text-muted-foreground">{factor.weightPercent}% weight</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary"><span className={`block h-full rounded-full ${factor.impact === "reducing" ? "bg-primary" : "bg-destructive"}`} style={{ width: `${Math.min(100, (factor.score / Math.max(factor.maxScore, 1)) * 100)}%` }} /></div><p className="mt-2 text-[11px] leading-5 text-muted-foreground">{factor.explanation}</p></div>)}</div>}</div>
              <div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-muted-foreground">Risk signals and access</p><div className="mt-4 grid gap-2 sm:grid-cols-2">{[{ icon: Siren, label: "Emergency access", value: assessment.emergencyServiceAccessibility }, { icon: ShieldCheck, label: "Police availability", value: assessment.policeAvailability }, { icon: Stethoscope, label: "Hospital access", value: assessment.hospitalAvailability }, { icon: Signal, label: "Network availability", value: assessment.networkAvailability }, { icon: RouteIcon, label: "Road accessibility", value: assessment.roadAccessibility }, { icon: ShieldAlert, label: "Historical incidents", value: String(assessment.historicalIncidentCount) }].map(({ icon: Icon, label, value }) => <div key={label} className="rounded-xl bg-secondary/55 p-3"><div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground"><Icon size={13} /> {label}</div><p className="mt-2 text-xs font-bold">{value}</p></div>)}</div><div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-destructive/15 bg-destructive/[.04] p-4"><p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-destructive"><ShieldAlert size={13} /> Increases risk</p><ul className="mt-3 space-y-2 text-xs leading-5 text-muted-foreground">{assessment.riskIncreasingFactors.map((factor) => <li key={factor}>— {factor}</li>)}</ul></div><div className="rounded-xl border border-primary/15 bg-primary/[.04] p-4"><p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-primary"><ShieldCheck size={13} /> Reduces risk</p><ul className="mt-3 space-y-2 text-xs leading-5 text-muted-foreground">{assessment.riskReducingFactors.map((factor) => <li key={factor}>— {factor}</li>)}</ul></div></div></div>
            </div>
            <div className="mt-7 flex flex-col gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between"><p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"><Info size={15} className="mt-0.5 shrink-0 text-primary" /> Selecting a route prepares this trip. Starting it creates your one active trip.</p><button onClick={startTrip} disabled={!selectedRouteId || busy} className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3.5 text-sm font-extrabold text-foreground transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50" data-testid="button-start-trip">{startMutation.isPending ? <><Loader2 size={17} className="animate-spin" /> Starting</> : <>Start trip <ArrowRight size={16} /></>}</button></div>
            {startMutation.isError && <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-destructive" data-testid="status-start-error"><AlertCircle size={14} /> {errorCopy(startMutation.error)} If another active trip exists, finish that trip before starting a new one.</p>}
          </article>}
        </section>}

        {!plan && !planMutation.isPending && <div className="mt-9 rounded-3xl border border-dashed border-border bg-secondary/25 p-8 sm:p-12" data-testid="status-planner-empty"><div className="max-w-xl"><span className="grid size-11 place-items-center rounded-xl bg-accent/25"><Compass size={20} /></span><h2 className="mt-6 text-2xl font-extrabold tracking-tight">Your route assessment will appear here.</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Choose a start and destination to see the simulated route visualization, official score, risk reasons, and response access signals.</p></div></div>}
      </main>
    </div>
  );
}