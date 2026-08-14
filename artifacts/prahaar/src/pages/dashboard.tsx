import { ArrowLeft, CheckCircle2, Clock3, LogOut, Map, Radio, ShieldCheck, UserRound } from "lucide-react";
import { Link, useLocation, useRoute } from "wouter";
import { getGetPlatformOverviewQueryKey, useGetPlatformOverview } from "@workspace/api-client-react";
import { clearSession, getStoredSession } from "@/lib/session";
import { BrandMark } from "@/components/brand-mark";
import { MetricCard } from "@/components/metric-card";
import { SectionLabel } from "@/components/section-label";

const roleDetails = {
  tourist: { label: "Tourist view", title: "Travel with a clearer picture.", copy: "Your Phase 1 home is ready to orient you. This foundation establishes the trusted access point for future safety coordination.", accent: "Stay oriented" },
  responder: { label: "Responder view", title: "A calmer start to coordination.", copy: "Your Phase 1 home is ready to connect the response picture. This foundation establishes role-aware access before operational workflows arrive.", accent: "Ready to coordinate" },
  admin: { label: "Administrator view", title: "See the foundation, keep it sound.", copy: "Your Phase 1 home is ready to show platform posture. This foundation establishes a measured view of access and readiness.", accent: "Foundation posture" },
} as const;

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/dashboard/:role");
  const session = getStoredSession();
  const role = (params?.role ?? "tourist") as keyof typeof roleDetails;
  const details = roleDetails[role] ?? roleDetails.tourist;
  const overviewQuery = useGetPlatformOverview({ query: { queryKey: getGetPlatformOverviewQueryKey() } });
  const overview = overviewQuery.data;

  function logout() {
    clearSession();
    setLocation("/");
  }

  return (
    <div className="noise min-h-[100dvh] bg-background">
      <header className="border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <Link href="/" className="focus-ring rounded-xl" data-testid="link-dashboard-home"><BrandMark /></Link>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block"><p className="text-xs font-bold">{session?.user.name ?? "Demo operator"}</p><p className="font-mono-app text-[10px] uppercase tracking-wider text-muted-foreground">{session?.user.role ?? role}</p></div>
            <span className="grid size-10 place-items-center rounded-full bg-accent text-xs font-extrabold text-foreground" data-testid="avatar-dashboard-user">{session?.user.name.split(" ").map((part) => part[0]).join("").slice(0, 2) ?? "DO"}</span>
            <button onClick={logout} className="focus-ring ml-1 rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-destructive" aria-label="Log out" data-testid="button-dashboard-logout"><LogOut size={17} /></button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 sm:py-16">
        <div className="flex flex-col gap-8 border-b border-border/70 pb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link href="/login" className="focus-ring inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-primary" data-testid="link-switch-role"><ArrowLeft size={14} /> Switch demo role</Link>
            <SectionLabel>{details.label}</SectionLabel>
            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.04] tracking-[-.05em] sm:text-6xl">{details.title}</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">{details.copy}</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/[.05] px-4 py-3 text-sm font-bold text-primary"><Radio size={17} className="animate-pulse-line" /> {details.accent}</div>
        </div>

        <section className="py-10" aria-labelledby="posture-heading">
          <div className="flex items-end justify-between"><div><p className="font-mono-app text-[10px] uppercase tracking-[.2em] text-muted-foreground">Phase 1 snapshot</p><h2 id="posture-heading" className="mt-2 text-2xl font-extrabold tracking-tight">Current platform posture</h2></div><span className="hidden items-center gap-2 text-xs font-semibold text-muted-foreground sm:flex"><Clock3 size={14} /> {overview?.lastUpdated ?? "Syncing baseline"}</span></div>
          {overviewQuery.isLoading ? <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-36 animate-pulse rounded-2xl bg-secondary/70" />)}</div> : overviewQuery.isError ? <div className="mt-7 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive" data-testid="status-dashboard-error">The platform posture could not be loaded. Refresh to try again.<button onClick={() => overviewQuery.refetch()} className="ml-2 font-bold underline focus-ring" data-testid="button-retry-dashboard">Retry</button></div> : <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4"><MetricCard label="Platform status" value={overview?.status ?? "Operational"} detail="Core signal" icon="status" /><MetricCard label="Active roles" value={overview?.activeRoles ?? 3} detail="Access paths" icon="roles" /><MetricCard label="Foundation modules" value={overview?.foundationModules ?? 4} detail="Phase 1 scope" icon="modules" /><MetricCard label="Readiness" value={overview?.responseReadiness ?? "Coordinated"} detail="Operating posture" tone="accent" icon="readiness" /></div>}
        </section>

        <section className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
          <article className="relative overflow-hidden rounded-3xl border border-border/80 bg-card p-7 shadow-soft sm:p-9">
            <div className="absolute right-0 top-0 h-44 w-44 rounded-full border-[24px] border-primary/[.06] translate-x-1/3 -translate-y-1/3" />
            <span className="grid size-11 place-items-center rounded-xl bg-accent/20 text-foreground"><Map size={20} /></span>
            <h2 className="mt-8 text-2xl font-extrabold tracking-tight">Your workspace is intentionally quiet.</h2>
            <p className="mt-3 max-w-lg text-sm leading-7 text-muted-foreground">Phase 1 does not simulate live incidents, maps, or alerts. What you see here is the honest starting point: identity, role context, and platform readiness are connected.</p>
            <div className="mt-8 flex items-center gap-3 border-t border-border/70 pt-5 text-xs font-bold text-primary"><CheckCircle2 size={16} /> Foundation access confirmed</div>
          </article>
          <article className="rounded-3xl border border-border/80 bg-secondary/45 p-7 sm:p-9">
            <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><UserRound size={20} /></span>
            <h2 className="mt-8 text-2xl font-extrabold tracking-tight">Signed in as</h2>
            <p className="mt-3 break-words text-sm font-bold">{session?.user.email ?? "demo@prahaar.local"}</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{session?.user.description ?? details.copy}</p>
            <button onClick={logout} className="focus-ring mt-8 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs font-extrabold uppercase tracking-wider hover:bg-background" data-testid="button-dashboard-switch">End demo session <LogOut size={14} /></button>
          </article>
        </section>
      </main>
      <footer className="mx-auto max-w-[1240px] px-5 pb-8 sm:px-8"><div className="flex items-center gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground"><ShieldCheck size={14} className="text-primary" /> PRAHAAR Phase 1 foundation · Predict Risk. Prevent Incidents. Respond Faster.</div></footer>
    </div>
  );
}