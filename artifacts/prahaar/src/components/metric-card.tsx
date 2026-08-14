import { Activity, BarChart3, Layers3, UsersRound } from "lucide-react";

const icons = { status: Activity, roles: UsersRound, modules: Layers3, readiness: BarChart3 };

export function MetricCard({ label, value, detail, tone = "primary", icon }: { label: string; value: string | number; detail: string; tone?: "primary" | "accent"; icon: keyof typeof icons }) {
  const Icon = icons[icon];
  return (
    <article className="group rounded-2xl border border-border/80 bg-card p-5 shadow-soft transition-transform duration-300 hover:-translate-y-1" data-testid={`metric-card-${icon}`}>
      <div className="flex items-start justify-between">
        <span className={`grid size-9 place-items-center rounded-lg ${tone === "accent" ? "bg-accent/20 text-foreground" : "bg-primary/10 text-primary"}`}><Icon size={17} /></span>
        <span className="font-mono-app text-[10px] uppercase tracking-wider text-muted-foreground">Phase 01</span>
      </div>
      <p className="mt-7 text-[11px] font-bold uppercase tracking-[.17em] text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-extrabold tracking-tight text-foreground" data-testid={`value-${icon}`}>{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
    </article>
  );
}