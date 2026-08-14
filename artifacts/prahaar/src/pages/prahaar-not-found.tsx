import { ArrowLeft, Compass } from "lucide-react";
import { Link } from "wouter";
import { BrandMark } from "@/components/brand-mark";

export default function PrahaarNotFound() {
  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="mx-auto flex h-[76px] max-w-[1240px] items-center px-5 sm:px-8"><Link href="/" className="focus-ring rounded-xl" data-testid="link-not-found-home"><BrandMark /></Link></header>
      <main className="mx-auto flex max-w-[1240px] flex-col items-center px-5 pb-20 pt-24 text-center sm:px-8 sm:pt-32">
        <span className="grid size-16 place-items-center rounded-2xl bg-accent/25 text-primary"><Compass size={30} /></span>
        <p className="mt-8 font-mono-app text-[11px] uppercase tracking-[.2em] text-primary">Signal not found / 404</p>
        <h1 className="mt-4 text-6xl font-extrabold tracking-[-.07em] sm:text-8xl">Off the map.</h1>
        <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">This route is outside the PRAHAAR Phase 1 foundation. Return to the overview to choose a supported starting point.</p>
        <Link href="/" className="focus-ring mt-9 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-extrabold text-primary-foreground hover:-translate-y-0.5" data-testid="link-return-overview"><ArrowLeft size={16} /> Return to overview</Link>
      </main>
    </div>
  );
}