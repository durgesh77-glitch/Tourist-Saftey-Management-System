import { ShieldCheck } from "lucide-react";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3" data-testid="brand-mark">
      <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lift">
        <ShieldCheck size={21} strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block text-[15px] font-extrabold tracking-[.24em] text-foreground">PRAHAAR</span>
          <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[.18em] text-muted-foreground">Tourist safety network</span>
        </span>
      )}
    </div>
  );
}