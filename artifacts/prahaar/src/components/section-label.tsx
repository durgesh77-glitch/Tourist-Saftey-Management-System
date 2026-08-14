export function SectionLabel({ children }: { children: string }) {
  return (
    <div className="mb-4 flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[.22em] text-primary">
      <span className="h-px w-8 bg-accent" />
      {children}
    </div>
  );
}