import { ArrowUpRight, LogIn } from "lucide-react";
import { Link, useLocation } from "wouter";
import { BrandMark } from "@/components/brand-mark";
import { clearSession, getStoredSession } from "@/lib/session";

export function SiteHeader() {
  const [location, setLocation] = useLocation();
  const session = getStoredSession();
  const isLanding = location === "/";

  function logout() {
    clearSession();
    setLocation("/");
  }

  return (
    <header className="relative z-10 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <Link href="/" className="focus-ring rounded-xl" data-testid="link-home">
          <BrandMark />
        </Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          {isLanding && (
            <>
              <a href="#foundation" className="focus-ring text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground" data-testid="link-foundation">Foundation</a>
              <a href="#readiness" className="focus-ring text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground" data-testid="link-readiness">Readiness</a>
            </>
          )}
          <Link href="/login" className="focus-ring flex items-center gap-2 text-sm font-bold text-foreground" data-testid="link-sign-in">
            {session ? "Switch role" : "Demo sign-in"} <LogIn size={16} />
          </Link>
          {session && (
            <button onClick={logout} className="focus-ring text-sm font-semibold text-muted-foreground transition-colors hover:text-destructive" data-testid="button-logout">Log out</button>
          )}
        </nav>
        <Link href="/login" className="focus-ring flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-extrabold uppercase tracking-[.12em] text-primary md:hidden" data-testid="link-mobile-sign-in">
          {session ? "Role" : "Sign in"} <ArrowUpRight size={14} />
        </Link>
      </div>
    </header>
  );
}