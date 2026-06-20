"use client";

import { cn } from "@/lib/utils";
import {
  Home,
  LibraryBig,
  Mic,
  Layers,
  Trophy,
  User,
  Sparkles,
} from "lucide-react";

const NAV = [
  { view: "dashboard", label: "Home", icon: Home },
  { view: "library", label: "Library", icon: LibraryBig },
  { view: "speaking", label: "Speaking", icon: Mic },
  { view: "vocab", label: "Vocab", icon: Layers },
  { view: "arena", label: "Arena", icon: Trophy },
  { view: "profile", label: "Profile", icon: User },
];

export function AppShell({ current, onNavigate, onUpgrade, streak, children }) {
  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-card px-4 py-6 md:flex">
        <div className="flex items-center gap-2 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-xl font-black tracking-tight">Parrot</span>
        </div>

        <nav className="mt-8 flex flex-col gap-1">
          {NAV.map((item) => {
            const active = current === item.view;
            const Icon = item.icon;
            return (
              <button
                key={item.view}
                onClick={() => onNavigate(item.view)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[44px] items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold transition-colors duration-150 active:scale-[0.98]",
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={onUpgrade}
          className="mt-auto flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-extrabold text-primary-foreground transition-colors duration-150 hover:bg-primary-hover active:scale-95"
        >
          <Sparkles className="h-4 w-4" />
          Upgrade to Premium
        </button>
      </aside>

      {/* Main column */}
      <div className="md:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur md:px-8">
          <div className="flex items-center gap-2 md:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-lg font-black">Parrot</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full bg-[oklch(0.7_0.16_55)]/15 px-3 py-1.5 text-sm font-extrabold text-[oklch(0.55_0.16_45)]">
              <span aria-hidden>🔥</span>
              <span>{streak}</span>
              <span className="sr-only">day learning streak</span>
            </div>
            <button
              onClick={onUpgrade}
              className="hidden rounded-full border-2 border-primary px-3 py-1.5 text-sm font-extrabold text-primary transition-colors hover:bg-accent active:scale-95 sm:block md:hidden lg:block"
            >
              Upgrade
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 md:px-8 md:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around border-t border-border bg-card px-1 py-1 md:hidden">
        {NAV.map((item) => {
          const active = current === item.view;
          const Icon = item.icon;
          return (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-bold transition-colors",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
