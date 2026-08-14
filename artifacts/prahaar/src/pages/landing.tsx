import { ArrowRight, Check, ChevronDown, Compass, Radio, ShieldAlert, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { useGetPlatformOverview, useHealthCheck, getGetPlatformOverviewQueryKey, getHealthCheckQueryKey } from "@workspace/api-client-react";
import type { PlatformOverview } from "@workspace/api-client-react";
import { SiteHeader } from "@/components/site-header";
import { SectionLabel } from "@/components/section-label";
import { MetricCard } from "@/components/metric-card";

const fallbackOverview: PlatformOverview = {
  status: "Operational",
  activeRoles: 3,
  foundationModules: 4,
  responseReadiness: "Coordinated",
  lastUpdated: "Phase 1 baseline",
};

function OverviewSkeleton() {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-36 animate-pulse rounded-2xl bg-secondary/70" />)}</div>;
}

export default function Landing() {
  const overviewQuery = useGetPlatformOverview({ query: { queryKey: getGetPlatformOverviewQueryKey() } });
  const healthQuery = useHealthCheck({ query: { queryKey: getHealthCheckQueryKey() } });
  const overview = overviewQuery.data ?? fallbackOverview;
  const isLoading = overviewQuery.isLoading;
  const isError = overviewQuery.isError;
  const healthStatus = healthQuery.data?.status ?? "Monitoring";

  return (
    <div className="noise min-h-[100dvh] overflow-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative mx-auto max-w-[1240px] px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:pb-28 lg:pt-32">
          <div className="pointer-events-none absolute -right-20 top-10 h-[500px] w-[500px] rounded-full border border-primary/10 sm:right-5">
            <div className="absolute inset-10 rounded-full border border-primary/10" />
            <div className="absolute inset-24 rounded-full border border-accent/20" />
            <span className="absolute left-1/2 top-0 h-1/2 w-px origin-bottom bg-accent/50" />
          </div>
          <div className="relative max-w-3xl">
            <div className="animate-rise-in mb-7 flex items-center gap-3 text-xs font-bold uppercase tracking-[.18em] text-primary">
              <span className="grid size-7 place-items-center rounded-md bg-accent text-foreground"><Radio size={14} /></span>
              Phase 1 / Live foundation
            </div>
            <h1 className="animate-rise-in-delay max-w-4xl text-[clamp(3.1rem,8vw,7.1rem)] font-extrabold leading-[.93] tracking-[-.065em] text-foreground">
              Safety that<br /><span className="text-primary">moves first.</span>
            </h1>
            <p className="animate-rise-in-delay-2 mt-8 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl">
              PRAHAAR gives tourist safety teams a shared view of emerging risk, clear roles, and a calmer path from signal to response.
            </p>
            <div className="animate-rise-in-delay-2 mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/login" className="focus-ring group inline-flex items-center justify-center gap-3 rounded-xl bg-primary px-6 py-3.5 text-sm font-extrabold text-primary-foreground shadow-lift transition-transform hover:-translate-y-0.5" data-testid="link-open-command-portal">
                Open command portal <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <a href="#foundation" className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card/70 px-6 py-3.5 text-sm font-bold text-foreground hover:bg-secondary" data-testid="link-explore-foundation">
                Explore the foundation <ChevronDown size={16} />
              </a>
            </div>
          </div>
          <div className="relative mt-20 grid gap-5 border-t border-border/70 pt-6 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <p className="font-mono-app text-xs uppercase tracking-widest text-muted-foreground">Operational promise</p>
              <p className="mt-3 max-w-2xl text-2xl font-bold leading-tight tracking-tight sm:text-3xl">Predict Risk. Prevent Incidents. Respond Faster.</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <span className="size-2 rounded-full bg-primary animate-pulse-line" /> Network signal: {healthStatus}
            </div>
          </div>
        </section>

        <section id="foundation" className="border-y border-border/70 bg-secondary/35">
          <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
              <div>
                <SectionLabel>One foundation, three perspectives</SectionLabel>
                <h2 className="max-w-lg text-3xl font-extrabold leading-tight tracking-[-.04em] sm:text-5xl">A shared operating picture for every person in the loop.</h2>
              </div>
              <p className="max-w-xl text-base leading-7 text-muted-foreground">Phase 1 keeps the surface deliberate: establish trusted access, expose the platform signal, and give each role a clear starting point. No theatre. No invented coverage.</p>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {[
                { icon: Compass, title: "Tourists", copy: "A clear, approachable entry point for people moving through unfamiliar places.", note: "Orient" },
                { icon: ShieldAlert, title: "Responders", copy: "A role-aware home for teams preparing to coordinate around what matters.", note: "Coordinate" },
                { icon: Sparkles, title: "Administrators", copy: "A measured view of the foundation and who is connected to it.", note: "Steward" },
              ].map(({ icon: Icon, title, copy, note }) => (
                <article key={title} className="group rounded-2xl border border-border/80 bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/40" data-testid={`card-role-${title.toLowerCase()}`}>
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground"><Icon size={20} /></span>
                    <span className="font-mono-app text-[10px] uppercase tracking-widest text-primary">{note}</span>
                  </div>
                  <h3 className="mt-10 text-xl font-extrabold">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{copy}</p>
                  <div className="mt-6 h-px w-full bg-border/70 transition-colors group-hover:bg-accent" />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="readiness" className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <SectionLabel>System posture</SectionLabel>
              <h2 className="text-3xl font-extrabold tracking-[-.04em] sm:text-4xl">The signal, at a glance.</h2>
            </div>
            <p className="font-mono-app text-[11px] uppercase tracking-widest text-muted-foreground">Last updated · {overview.lastUpdated}</p>
          </div>
          <div className="mt-9">
            {isLoading ? <OverviewSkeleton /> : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <MetricCard label="Platform status" value={overview.status} detail={`Health check: ${healthStatus}`} icon="status" />
                <MetricCard label="Active roles" value={overview.activeRoles} detail="Connected access paths" icon="roles" />
                <MetricCard label="Foundation modules" value={overview.foundationModules} detail="Phase 1 building blocks" icon="modules" />
                <MetricCard label="Response readiness" value={overview.responseReadiness} detail="Shared operating posture" tone="accent" icon="readiness" />
              </div>
            )}
            {isError && <div className="mt-4 flex items-center justify-between rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" data-testid="status-overview-error"><span>Platform overview is temporarily unavailable. Showing the Phase 1 baseline.</span><button onClick={() => overviewQuery.refetch()} className="font-bold underline focus-ring" data-testid="button-retry-overview">Retry</button></div>}
          </div>
        </section>

        <section className="mx-auto max-w-[1240px] px-5 pb-20 sm:px-8 sm:pb-28">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-7 py-10 text-primary-foreground sm:px-12 sm:py-14">
            <div className="signal-grid absolute inset-0 opacity-20" />
            <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono-app text-[10px] uppercase tracking-[.2em] text-primary-foreground/65">Ready when the signal changes</p>
                <h2 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight tracking-[-.04em] sm:text-5xl">Enter the Phase 1 command portal.</h2>
              </div>
              <Link href="/login" className="focus-ring inline-flex shrink-0 items-center justify-center gap-3 rounded-xl bg-accent px-5 py-3.5 text-sm font-extrabold text-foreground hover:brightness-105" data-testid="link-cta-sign-in">Choose a demo role <ArrowRight size={17} /></Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-border/70 px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© 2025 PRAHAAR · Predictive Tourist Risk Assessment & Intelligent Emergency Response</span>
          <span className="font-mono-app uppercase tracking-wider">Foundation / v1.0</span>
        </div>
      </footer>
    </div>
  );
}