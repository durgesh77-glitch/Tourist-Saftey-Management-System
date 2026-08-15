import { AlertCircle, ArrowRight, CheckCircle2, Clock3, LogOut, MapPinned, Route as RouteIcon, ShieldCheck } from "lucide-react";
import { useMemo } from "react";
import { Link, useLocation } from "wouter";
import { getGetCurrentTripQueryKey, getGetRouteSafetyQueryKey, useGetCurrentTrip, useGetRouteSafety, useStartTrip } from "@workspace/api-client-react";
import { BrandMark } from "@/components/brand-mark";
import { SectionLabel } from "@/components/section-label";
import { clearSession, getStoredSession } from "@/lib/session";

function errorCopy(error: unknown) {
  const message = typeof error === "object" && error !== null
    ? ((error as { error?: string; message?: string }).error ?? (error as { message?: string }).message)
    : undefined;
  if (message && /active trip|already.*trip|current trip/i.test(message)) {
    return "You already have an active trip. Finish it before starting another.";
  }
  if (typeof error === "object" && error !== null) {
    const value = error as { error?: string; message?: string };
    return value.error ?? value.message ?? "The safety service did not respond. Try again.";
  }
  return "The safety service did not respond. Try again.";
}

function scoreTone(riskLevel?: string) {
  if (riskLevel === "SAFE" || riskLevel === "LOW") return "text-primary";
  if (riskLevel === "MODERATE") return "text-accent-foreground";
  if (riskLevel === "HIGH") return "text-orange-700";
  return "text-destructive";
}

export default function TouristDashboard() {
  const [, setLocation] = useLocation();
  const session = getStoredSession();
  const touristUserId = session?.user.id ?? 1;
  const currentQuery = useGetCurrentTrip(
    { touristUserId },
    { query: { queryKey: getGetCurrentTripQueryKey({ touristUserId }) } },
  );
  const currentTrip = currentQuery.data;
  const routeId = currentTrip?.selectedRouteId ?? 0;
  const routeQuery = useGetRouteSafety(
    routeId,
    { query: { enabled: Boolean(currentTrip?.hasTrip && currentTrip.selectedRouteId), queryKey: getGetRouteSafetyQueryKey(routeId) } },
  );
  const startMutation = useStartTrip();

  const initials = useMemo(() => session?.user.name.split(" ").map((part) => part[0]).join("").slice(0, 2) ?? "TR", [session?.user.name]);
  const statusLabel = currentTrip?.status === "ACTIVE" ? "Trip active" : currentTrip?.status === "SELECTED" ? "Route selected" : "Planning session";

  function logout() {
    clearSession();
    setLocation("/");
  }

  function startTrip() {
    if (!currentTrip?.tripId || !currentTrip.selectedRouteId) return;
    startMutation.mutate(
      { data: { touristUserId, tripId: currentTrip.tripId } },
      { onSuccess: () => currentQuery.refetch() },
    );
  }

  return (
    <div className="noise min-h-[100dvh] bg-background">
      <header className="border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <Link href="/" className="focus-ring rounded-xl" data-testid="link-tourist-home"><BrandMark /></Link>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block"><p className="text-xs font-bold">{session?.user.name ?? "Tourist account"}</p><p className="font-mono-app text-[10px] uppercase tracking-wider text-muted-foreground">Tourist view</p></div>
            <span className="grid size-10 place-items-center rounded-full bg-accent text-xs font-extrabold text-foreground" data-testid="avatar-tourist-user">{initials}</span>
            <button onClick={logout} className="focus-ring ml-1 rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-destructive" aria-label="Log out" data-testid="button-tourist-logout"><LogOut size={17} /></button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-col gap-7 border-b border-border/70 pb-9 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel>Tourist safety desk</SectionLabel>
            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.04] tracking-[-.05em] sm:text-6xl">Know the route<br /><span className="text-primary">before you move.</span></h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">Plan a fictional journey, compare the safety picture, then select one route for your trip.</p>
          </div>
          <Link href="/dashboard/tourist/plan" className="focus-ring inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-extrabold text-primary-foreground transition-transform hover:-translate-y-0.5" data-testid="link-plan-trip"><MapPinned size={17} /> Plan a trip <ArrowRight size={16} /></Link>
        </div>

        <section className="py-9" aria-labelledby="current-trip-heading">
          <div className="flex items-end justify-between gap-4">
            <div><p className="font-mono-app text-[10px] uppercase tracking-[.2em] text-muted-foreground">Live trip state</p><h2 id="current-trip-heading" className="mt-2 text-2xl font-extrabold tracking-tight">Your current trip</h2></div>
            <div className="hidden items-center gap-2 text-xs font-semibold text-muted-foreground sm:flex"><Clock3 size={14} /> Safety status updates when you act</div>
          </div>

          {currentQuery.isLoading && <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_.8fr]"><div className="h-64 animate-pulse rounded-3xl bg-secondary/70" /><div className="h-64 animate-pulse rounded-3xl bg-secondary/50" /></div>}
          {currentQuery.isError && <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between" data-testid="status-current-trip-error"><span className="flex items-center gap-2 font-semibold"><AlertCircle size={17} /> {errorCopy(currentQuery.error)}</span><button onClick={() => currentQuery.refetch()} className="focus-ring w-fit font-bold underline" data-testid="button-retry-current-trip">Retry</button></div>}

          {!currentQuery.isLoading && !currentQuery.isError && !currentTrip?.hasTrip && (
            <div className="mt-6 overflow-hidden rounded-3xl border border-dashed border-primary/30 bg-primary/[.035] p-7 sm:p-10" data-testid="status-no-active-trip">
              <div className="flex max-w-2xl flex-col gap-5 sm:flex-row sm:items-start">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent/25 text-foreground"><RouteIcon size={22} /></span>
                <div><h3 className="text-2xl font-extrabold tracking-tight">No active trip</h3><p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">Choose two fictional locations to see three simulated route assessments. PRAHAAR will keep the authoritative score and risk explanation visible before you start.</p><Link href="/dashboard/tourist/plan" className="focus-ring mt-6 inline-flex items-center gap-2 rounded-xl border border-primary/25 bg-card px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-primary hover:border-primary/50" data-testid="link-start-planning">Plan a Safe Trip <ArrowRight size={15} /></Link></div>
              </div>
            </div>
          )}

          {!currentQuery.isLoading && !currentQuery.isError && currentTrip?.hasTrip && (
            <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
              <article className="relative overflow-hidden rounded-3xl border border-border/80 bg-card p-7 shadow-soft sm:p-9" data-testid="card-current-trip">
                <div className="absolute right-0 top-0 h-48 w-48 translate-x-1/3 -translate-y-1/3 rounded-full border-[28px] border-primary/[.06]" />
                <div className="relative flex items-start justify-between gap-4">
                  <div><span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 font-mono-app text-[10px] font-medium uppercase tracking-wider text-primary"><span className="size-1.5 rounded-full bg-primary" /> {statusLabel}</span><h3 className="mt-7 text-2xl font-extrabold tracking-tight sm:text-3xl">{currentTrip.startLocation} <span className="font-normal text-muted-foreground">to</span> {currentTrip.destination}</h3><p className="mt-2 font-mono-app text-[10px] uppercase tracking-[.16em] text-muted-foreground">Trip ID / {currentTrip.tripId}</p></div>
                  <ShieldCheck className="hidden text-primary sm:block" size={30} />
                </div>
                <div className="mt-9 grid gap-3 border-t border-border/70 pt-5 sm:grid-cols-3">
                  <div><p className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">State</p><p className="mt-1 text-sm font-bold">{currentTrip.status ?? "Planning"}</p></div>
                  <div><p className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">Route</p><p className="mt-1 text-sm font-bold">{currentTrip.selectedRouteId ? `Route ${String(currentTrip.selectedRouteId).padStart(2, "0")}` : "Not selected"}</p></div>
                  <div><p className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">Created</p><p className="mt-1 text-sm font-bold">{currentTrip.createdAt ? new Date(currentTrip.createdAt).toLocaleDateString() : "Just now"}</p></div>
                </div>
                {currentTrip.status === "PLANNING" && <Link href="/dashboard/tourist/plan" className="focus-ring mt-7 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-primary-foreground" data-testid="link-continue-trip-planning">Choose a route <ArrowRight size={15} /></Link>}
                {currentTrip.status === "SELECTED" && <button onClick={startTrip} disabled={startMutation.isPending} className="focus-ring mt-7 inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-foreground transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60" data-testid="button-start-trip-dashboard">{startMutation.isPending ? "Starting trip..." : "Start this trip"} <ArrowRight size={15} /></button>}
                {currentTrip.status === "ACTIVE" && <div className="mt-7 inline-flex items-center gap-2 rounded-xl bg-primary/10 px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-primary" data-testid="status-trip-active"><CheckCircle2 size={15} /> Trip started and being monitored</div>}
                {startMutation.isError && <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-destructive" data-testid="status-start-trip-error"><AlertCircle size={14} /> {errorCopy(startMutation.error)} Try the action again when ready.</p>}
              </article>

              <article className="rounded-3xl border border-border/80 bg-secondary/45 p-7 sm:p-9" data-testid="card-selected-route-summary">
                {routeQuery.isLoading && <><div className="h-4 w-28 animate-pulse rounded bg-secondary" /><div className="mt-5 h-20 animate-pulse rounded-2xl bg-secondary" /><div className="mt-5 h-12 animate-pulse rounded bg-secondary" /></>}
                {routeQuery.isError && <div className="text-sm text-destructive" data-testid="status-route-detail-error"><p className="flex items-center gap-2 font-bold"><AlertCircle size={16} /> Route detail unavailable</p><button onClick={() => routeQuery.refetch()} className="focus-ring mt-3 font-bold underline" data-testid="button-retry-route-detail">Retry route detail</button></div>}
                {!routeQuery.isLoading && !routeQuery.isError && routeQuery.data && <><p className="font-mono-app text-[10px] uppercase tracking-[.18em] text-muted-foreground">Authoritative assessment</p><div className="mt-6 flex items-end justify-between gap-4"><div><h3 className="text-xl font-extrabold">{routeQuery.data.name}</h3><p className="mt-1 text-xs text-muted-foreground">{routeQuery.data.routeTag}</p></div><div className={`text-5xl font-extrabold tracking-[-.06em] ${scoreTone(routeQuery.data.riskLevel)}`} data-testid="text-current-route-score">{routeQuery.data.safetyScore}<span className="text-lg tracking-normal text-muted-foreground">/100</span></div></div><div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4 text-xs"><span className="font-extrabold uppercase tracking-wider text-muted-foreground">Risk level</span><span className="rounded-full bg-card px-3 py-1.5 font-extrabold tracking-wider text-foreground">{routeQuery.data.riskLevel}</span></div><p className="mt-5 text-sm leading-6 text-muted-foreground">This score is calculated by the safety service from access, incident, response, and connectivity factors.</p><div className="mt-5 rounded-2xl border border-accent/30 bg-accent/10 p-4"><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-foreground">Active warnings</p>{routeQuery.data.riskIncreasingFactors.length > 0 ? <ul className="mt-3 space-y-2 text-xs leading-5 text-muted-foreground">{routeQuery.data.riskIncreasingFactors.map((warning) => <li key={warning}>— {warning}</li>)}</ul> : <p className="mt-2 text-xs leading-5 text-muted-foreground">No active warnings are attached to this route assessment.</p>}</div><div className="mt-4 grid grid-cols-2 gap-2 text-xs"><div className="rounded-xl bg-background/70 p-3"><p className="font-extrabold uppercase tracking-wider text-muted-foreground">Emergency support</p><p className="mt-1 font-bold">{routeQuery.data.emergencyServiceAccessibility}</p></div><div className="rounded-xl bg-background/70 p-3"><p className="font-extrabold uppercase tracking-wider text-muted-foreground">Nearest hospital</p><p className="mt-1 font-bold">{routeQuery.data.hospitalAvailability}</p></div></div></>}
                {!routeQuery.isLoading && !routeQuery.isError && !routeQuery.data && <div className="text-sm text-muted-foreground">Select a route in the planner to view its assessment here.</div>}
              </article>
            </div>
          )}
        </section>
      </main>
      <footer className="mx-auto max-w-[1240px] px-5 pb-8 sm:px-8"><div className="flex items-center gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground"><ShieldCheck size={14} className="text-primary" /> PRAHAAR Phase 2 · Predict Risk. Prevent Incidents. Respond Faster.</div></footer>
    </div>
  );
}