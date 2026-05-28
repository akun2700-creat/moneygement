"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Crown, LogOut, Menu, Plus, Search, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { useUIStore } from "@/lib/ui-store";
import { toast } from "@/lib/toast";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { TransactionDialog } from "@/components/transactions/transaction-dialog";
import { Toaster } from "@/components/ui/toaster";
import { MOBILE_PRIMARY, NAV_ITEMS, SECONDARY_NAV, type NavItem } from "./nav";

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const txCount = useStore((s) => s.data.transactions.length);

  const renderItem = (item: NavItem) => {
    const active = pathname === item.href;
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        className={cn(
          "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          active
            ? "bg-primary/10 font-semibold text-primary"
            : "text-muted-foreground hover:bg-accent hover:text-foreground",
        )}
      >
        {active && (
          <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
        )}
        <Icon className="size-[18px]" />
        {item.label}
        {item.href === "/transactions" && txCount > 0 && (
          <span className="num ml-auto rounded-full bg-muted px-1.5 text-[10px] font-semibold text-muted-foreground">
            {txCount}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="flex flex-col">
      <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Menu
      </p>
      <nav className="flex flex-col gap-0.5">{NAV_ITEMS.map(renderItem)}</nav>
      <p className="px-3 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Lainnya
      </p>
      <nav className="flex flex-col gap-0.5">{SECONDARY_NAV.map(renderItem)}</nav>
    </div>
  );
}

function UpgradeCard() {
  return (
    <Link
      href="/pricing"
      className="block rounded-xl bg-gradient-to-br from-primary to-emerald-600 p-4 text-primary-foreground shadow-sm transition-transform hover:scale-[1.02]"
    >
      <div className="flex items-center gap-2">
        <Crown className="size-4" />
        <p className="text-sm font-semibold">Upgrade ke Pro</p>
      </div>
      <p className="mt-1 text-xs text-primary-foreground/80">
        Akun & transaksi tak terbatas, analitik lanjutan, scan struk.
      </p>
    </Link>
  );
}

function UserCard() {
  const profile = useStore((s) => s.data.profile);
  const logout = useStore((s) => s.logout);
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
        {initials(profile.name || "U")}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{profile.name}</p>
        <Badge variant={profile.plan === "pro" ? "default" : "muted"}>
          {profile.plan === "pro" ? "Pro" : "Free"}
        </Badge>
      </div>
      <button
        onClick={logout}
        className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
        aria-label="Keluar"
      >
        <LogOut className="size-4" />
      </button>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const plan = useStore((s) => s.data.profile.plan);
  const runDueRecurring = useStore((s) => s.runDueRecurring);
  const { openTxDialog, mobileNavOpen, setMobileNav } = useUIStore();

  // Auto-post any due recurring rules (Pro only; no-op otherwise / when nothing due).
  React.useEffect(() => {
    const created = runDueRecurring();
    if (created > 0) {
      toast(`${created} transaksi berulang dibuat otomatis`, { tone: "success" });
    }
  }, [runDueRecurring]);

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-card p-4 lg:flex">
        <Logo href="/dashboard" className="mb-6 px-2" />
        <div className="flex-1 overflow-y-auto">
          <NavLinks />
        </div>
        <div className="space-y-3">
          {plan === "free" && <UpgradeCard />}
          <UserCard />
        </div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNav(false)}
              className="absolute inset-0 bg-black/50"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", duration: 0.3, bounce: 0 }}
              className="absolute inset-y-0 left-0 flex w-72 flex-col border-r bg-card p-4"
            >
              <div className="mb-6 flex items-center justify-between px-2">
                <Logo href="/dashboard" />
                <button
                  onClick={() => setMobileNav(false)}
                  className="rounded-md p-1 text-muted-foreground hover:bg-accent"
                >
                  <X className="size-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <NavLinks onNavigate={() => setMobileNav(false)} />
              </div>
              <div className="space-y-3">
                {plan === "free" && <UpgradeCard />}
                <UserCard />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main column */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur lg:px-8">
          <button
            onClick={() => setMobileNav(true)}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent lg:hidden"
            aria-label="Menu"
          >
            <Menu className="size-5" />
          </button>
          <div className="lg:hidden">
            <Logo href="/dashboard" showText={false} />
          </div>
          <div className="relative hidden lg:block lg:w-96">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              onKeyDown={(e) => {
                if (e.key === "Enter") router.push("/transactions");
              }}
              placeholder="Cari transaksi, kategori, akun…"
              className="h-9 w-full rounded-lg border border-input bg-subtle pl-9 pr-12 text-sm placeholder:text-muted-foreground focus:bg-background focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
            <kbd className="absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              ⌘K
            </kbd>
          </div>
          <div className="flex-1" />
          <button
            type="button"
            className="relative flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Notifikasi"
            title="Notifikasi"
          >
            <Bell className="size-[18px]" />
            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-rose-500" />
          </button>
          <ThemeToggle />
          <Button size="sm" onClick={() => openTxDialog()} className="gap-1.5">
            <Plus className="size-4" />
            <span className="hidden sm:inline">Catat Transaksi</span>
            <span className="sm:hidden">Catat</span>
          </Button>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 lg:px-8 lg:pb-10">
          <div key={pathname} className="animate-fade-in">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t bg-card/95 px-2 py-1.5 backdrop-blur lg:hidden">
        {MOBILE_PRIMARY.slice(0, 2).map((item) => (
          <BottomLink key={item.href} item={item} active={pathname === item.href} />
        ))}
        <button
          onClick={() => openTxDialog()}
          className="-mt-6 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-background"
          aria-label="Catat transaksi"
        >
          <Plus className="size-6" />
        </button>
        {MOBILE_PRIMARY.slice(2, 4).map((item) => (
          <BottomLink key={item.href} item={item} active={pathname === item.href} />
        ))}
      </nav>

      <TransactionDialog />
      <Toaster />
    </div>
  );
}

function BottomLink({
  item,
  active,
}: {
  item: (typeof MOBILE_PRIMARY)[number];
  active: boolean;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "flex flex-1 flex-col items-center gap-0.5 rounded-md py-1.5 text-[10px] font-medium",
        active ? "text-primary" : "text-muted-foreground",
      )}
    >
      <Icon className="size-5" />
      {item.label}
    </Link>
  );
}
