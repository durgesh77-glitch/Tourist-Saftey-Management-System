import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { getListDemoUsersQueryKey, useDemoLogin, useListDemoUsers } from "@workspace/api-client-react";
import type { DemoUser } from "@workspace/api-client-react";
import { BrandMark } from "@/components/brand-mark";
import { storeSession } from "@/lib/session";

const roleMeta: Record<string, { eyebrow: string; tint: string }> = {
  TOURIST: { eyebrow: "For people on the move", tint: "bg-accent/20" },
  RESPONDER: { eyebrow: "For coordinated teams", tint: "bg-primary/10" },
  ADMIN: { eyebrow: "For platform stewards", tint: "bg-secondary" },
};

export default function Login() {
  const [, setLocation] = useLocation();
  const usersQuery = useListDemoUsers({ query: { queryKey: getListDemoUsersQueryKey() } });
  const loginMutation = useDemoLogin();
  const [selectedUser, setSelectedUser] = useState<DemoUser | null>(null);
  const [email, setEmail] = useState("");

  function selectUser(user: DemoUser) {
    setSelectedUser(user);
    setEmail(user.email);
  }

  function signIn() {
    if (!email.trim()) return;
    loginMutation.mutate({ data: { email: email.trim() } }, {
      onSuccess: (session) => {
        storeSession(session);
        setLocation(session.dashboardPath);
      },
    });
  }

  const users = usersQuery.data ?? [];

  return (
    <div className="noise min-h-[100dvh] bg-background">
      <header className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <Link href="/" className="focus-ring rounded-xl" data-testid="link-login-home"><BrandMark /></Link>
        <Link href="/" className="focus-ring flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground" data-testid="link-back-home"><ArrowLeft size={16} /> Back to overview</Link>
      </header>
      <main className="mx-auto grid max-w-[1240px] gap-12 px-5 pb-16 pt-10 sm:px-8 sm:pt-16 lg:grid-cols-[.75fr_1.25fr] lg:items-center lg:gap-24 lg:pt-20">
        <section className="max-w-md">
          <div className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground"><ShieldCheck size={23} /></div>
          <p className="mt-8 font-mono-app text-[10px] font-medium uppercase tracking-[.2em] text-primary">Secure demo access / phase 1</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-.05em] sm:text-6xl">Choose your<br /><span className="text-primary">point of view.</span></h1>
          <p className="mt-6 text-base leading-7 text-muted-foreground">No password required for this foundation preview. Select a role to see how PRAHAAR sets the right starting context.</p>
          <div className="mt-10 border-l-2 border-accent pl-5">
            <p className="text-sm font-bold">One network. Clear responsibility.</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">Demo access is intentionally limited to the Phase 1 surfaces.</p>
          </div>
        </section>
        <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-soft sm:p-8" aria-labelledby="demo-access-title">
          <div className="flex items-center justify-between gap-4">
            <div><p className="font-mono-app text-[10px] uppercase tracking-[.18em] text-muted-foreground">Role-based access</p><h2 id="demo-access-title" className="mt-2 text-2xl font-extrabold tracking-tight">Demo accounts</h2></div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-primary">Live</span>
          </div>
          {usersQuery.isLoading && <div className="mt-8 space-y-3">{[1, 2, 3].map((item) => <div key={item} className="h-[88px] animate-pulse rounded-2xl bg-secondary/70" />)}</div>}
          {usersQuery.isError && <div className="mt-8 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive" data-testid="status-users-error"><div className="flex items-center gap-2 font-bold"><AlertCircle size={17} /> Accounts could not be loaded</div><button onClick={() => usersQuery.refetch()} className="mt-3 font-bold underline focus-ring" data-testid="button-retry-users">Retry loading accounts</button></div>}
          {!usersQuery.isLoading && !usersQuery.isError && users.length === 0 && <div className="mt-8 rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground" data-testid="status-users-empty">No demo accounts are available right now.</div>}
          <div className="mt-8 space-y-3">
            {users.map((user) => {
              const meta = roleMeta[user.role] ?? roleMeta.TOURIST;
              const isSelected = selectedUser?.id === user.id;
              return <button key={user.id} onClick={() => selectUser(user)} className={`focus-ring flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 ${isSelected ? "border-primary bg-primary/[.06] shadow-lift" : "border-border/80 bg-background/50 hover:border-primary/40"}`} data-testid={`button-select-role-${user.role.toLowerCase()}`}>
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${meta.tint} text-primary`}>{user.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>
                <span className="min-w-0 flex-1"><span className="block text-[10px] font-extrabold uppercase tracking-[.15em] text-primary">{meta.eyebrow}</span><span className="mt-1 block font-bold">{user.name}</span><span className="mt-1 block text-xs text-muted-foreground">{user.description}</span></span>
                <span className={`mt-1 size-4 rounded-full border-2 ${isSelected ? "border-primary bg-primary ring-4 ring-primary/10" : "border-border"}`} />
              </button>;
            })}
          </div>
          <div className="mt-7 border-t border-border/70 pt-6">
            <label htmlFor="demo-email" className="text-xs font-extrabold uppercase tracking-[.14em] text-muted-foreground">Account email</label>
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-input bg-background px-4 py-3 focus-within:border-primary">
              <Mail size={17} className="text-muted-foreground" />
              <input id="demo-email" value={email} onChange={(event) => setEmail(event.target.value)} onKeyDown={(event) => event.key === "Enter" && signIn()} placeholder="Select an account above" className="focus-ring min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70" data-testid="input-demo-email" />
            </div>
            {loginMutation.isError && <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-destructive" data-testid="status-login-error"><AlertCircle size={14} /> That account was not recognised. Try another demo account.</p>}
            <button onClick={signIn} disabled={!email.trim() || loginMutation.isPending} className="focus-ring mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-extrabold text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50" data-testid="button-demo-sign-in">
              {loginMutation.isPending ? <><Loader2 size={17} className="animate-spin" /> Establishing session</> : <>Enter as {selectedUser?.role ? selectedUser.role.toLowerCase() : "selected role"} <ArrowRight size={17} /></>}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}