"use client";

import { cn } from "@/lib/utils";
import { Crown, Swords, TrendingUp, TrendingDown } from "lucide-react";
import { LEADERBOARD } from "@/lib/data";

const PROMOTE_ZONE = 3; // top 3 promote
const DEMOTE_ZONE = 8; // bottom ranks demote

export function Arena() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-black md:text-3xl">Arena</h1>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          Compete in the Gold League — top 3 promote this week.
        </p>
      </div>

      {/* Live challenge */}
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Swords className="h-6 w-6" />
          </span>
          <div>
            <h2 className="font-black text-foreground">Live Challenge</h2>
            <p className="text-sm font-semibold text-muted-foreground">
              Race a friend in a 60-second vocab sprint.
            </p>
          </div>
        </div>
        <button className="min-h-[44px] w-full rounded-full bg-primary px-6 font-extrabold text-primary-foreground transition-colors hover:bg-primary-hover active:scale-95 sm:w-auto">
          Challenge a friend
        </button>
      </div>

      {/* Leaderboard */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center gap-2 border-b border-border px-5 py-4">
          <Crown className="h-5 w-5 text-warning-foreground" />
          <h2 className="font-extrabold">Gold League</h2>
        </div>
        <ul>
          {LEADERBOARD.map((u, i) => {
            const promote = u.rank <= PROMOTE_ZONE;
            const demote = u.rank >= DEMOTE_ZONE;
            const showPromoteLine = u.rank === PROMOTE_ZONE;
            const showDemoteLine = u.rank === DEMOTE_ZONE - 1;
            return (
              <li key={u.rank}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-5 py-3",
                    u.isYou && "bg-accent",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-black",
                      promote
                        ? "bg-success/15 text-success"
                        : demote
                          ? "bg-destructive/15 text-destructive"
                          : "bg-secondary text-muted-foreground",
                    )}
                  >
                    {u.rank}
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-black text-primary">
                    {u.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <span
                    className={cn(
                      "flex-1 truncate font-extrabold",
                      u.isYou ? "text-accent-foreground" : "text-foreground",
                    )}
                  >
                    {u.name}
                    {promote && (
                      <TrendingUp className="ml-1.5 inline h-3.5 w-3.5 text-success" />
                    )}
                    {demote && (
                      <TrendingDown className="ml-1.5 inline h-3.5 w-3.5 text-destructive" />
                    )}
                  </span>
                  <span className="shrink-0 text-sm font-black text-foreground">
                    {u.xp.toLocaleString()}
                    <span className="ml-1 text-xs font-bold text-muted-foreground">
                      XP
                    </span>
                  </span>
                </div>
                {showPromoteLine && (
                  <ZoneLine tone="promote" label="Promotion zone" />
                )}
                {showDemoteLine && (
                  <ZoneLine tone="demote" label="Demotion zone" />
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function ZoneLine({ tone, label }) {
  return (
    <div className="flex items-center gap-2 px-5 py-1">
      <span
        className={cn(
          "h-0.5 flex-1 rounded-full",
          tone === "promote" ? "bg-success" : "bg-destructive",
        )}
      />

      <span
        className={cn(
          "text-[11px] font-extrabold uppercase tracking-wide",
          tone === "promote" ? "text-success" : "text-destructive",
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          "h-0.5 flex-1 rounded-full",
          tone === "promote" ? "bg-success" : "bg-destructive",
        )}
      />
    </div>
  );
}
