"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  Flame,
  Play,
  BookMarked,
  GraduationCap,
  Mic2,
  Crown,
  ArrowRight,
} from "lucide-react";
import { VIDEOS, formatDuration } from "@/lib/data";
import { LevelBadge } from "@/components/ui-kit";

const WEEK = [
  { day: "Mon", done: true },
  { day: "Tue", done: true },
  { day: "Wed", done: true },
  { day: "Thu", done: false },
  { day: "Fri", done: true },
  { day: "Sat", done: true },
  { day: "Sun", done: false },
];

const LEAGUES = ["Bronze", "Silver", "Gold", "Sapphire", "Crown"];

function Confetti() {
  const colors = [
    "oklch(0.6 0.118 184)",
    "oklch(0.82 0.16 85)",
    "oklch(0.62 0.16 250)",
    "oklch(0.7 0.16 150)",
    "oklch(0.7 0.16 55)",
  ];

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      {Array.from({ length: 24 }).map((_, i) => (
        <span
          key={i}
          className="absolute top-2 h-2 w-2 rounded-sm"
          style={{
            left: `${(i * 4.3) % 100}%`,
            background: colors[i % colors.length],
            animation: `confetti-fall ${0.9 + (i % 5) * 0.15}s ease-in ${(i % 6) * 0.05}s forwards`,
          }}
        />
      ))}
    </div>
  );
}

export function Dashboard({ streak, onNavigate, onResume }) {
  const isMilestone = [7, 30, 100].includes(streak);
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    if (isMilestone) {
      setCelebrate(true);
      const t = setTimeout(() => setCelebrate(false), 2000);
      return () => clearTimeout(t);
    }
  }, [isMilestone]);

  const resumeVideo = VIDEOS[7];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black md:text-3xl">Welcome back!</h1>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          Keep your streak alive and learn something new today.
        </p>
      </div>

      {/* Streak + league row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Streak */}
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm">
          {celebrate && <Confetti />}
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "flex h-16 w-16 items-center justify-center rounded-2xl bg-[oklch(0.7_0.16_55)]/15 text-[oklch(0.55_0.16_45)]",
                celebrate && "animate-flame",
              )}
            >
              <Flame className="h-8 w-8" />
            </div>
            <div>
              <div className="text-4xl font-black leading-none text-foreground">
                {streak}
              </div>
              <div className="mt-1 text-sm font-bold text-muted-foreground">
                day streak
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm font-semibold text-muted-foreground">
            {isMilestone
              ? `Milestone reached — ${streak} days strong!`
              : `${7 - (streak % 7)} days to your next milestone.`}
          </p>
        </div>

        {/* League */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
            <Crown className="h-4 w-4 text-warning-foreground" />
            Current League
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warning/25 text-2xl">
              <Crown className="h-6 w-6 text-warning-foreground" />
            </span>
            <div>
              <div className="text-xl font-black text-foreground">Gold</div>
              <div className="text-xs font-bold text-muted-foreground">
                Rank 4 of 30
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            {LEAGUES.map((l, i) => (
              <div
                key={l}
                className={cn(
                  "h-1.5 flex-1 rounded-full",
                  i <= 2 ? "bg-primary" : "bg-muted",
                )}
                title={l}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Weekly activity */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-sm font-extrabold text-foreground">
          Weekly Activity
        </h2>
        <div className="mt-4 flex items-end justify-between gap-2">
          {WEEK.map((d) => (
            <div
              key={d.day}
              className="flex flex-1 flex-col items-center gap-2"
            >
              <div
                className={cn(
                  "h-12 w-full rounded-xl",
                  d.done ? "bg-success" : "bg-muted",
                )}
              />

              <span className="text-xs font-bold text-muted-foreground">
                {d.day}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Resume card */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl sm:w-48 sm:shrink-0">
            <Image
              src={resumeVideo.thumbnail || "/placeholder.svg"}
              alt={resumeVideo.title}
              fill
              sizes="200px"
              className="object-cover"
            />

            <span className="absolute bottom-1.5 right-1.5 rounded bg-foreground/80 px-1.5 py-0.5 text-[11px] font-bold text-background">
              {formatDuration(resumeVideo.durationSeconds)}
            </span>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-primary">
                Continue learning
              </span>
              <LevelBadge level={resumeVideo.level} />
            </div>
            <h3 className="mt-1 font-extrabold leading-snug text-foreground">
              {resumeVideo.title}
            </h3>
            <p className="text-sm font-semibold text-muted-foreground">
              {resumeVideo.source}
            </p>
          </div>
          <button
            onClick={() => onResume(resumeVideo)}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-primary px-5 font-extrabold text-primary-foreground transition-colors hover:bg-primary-hover active:scale-95"
          >
            <Play className="h-4 w-4 fill-current" />
            Resume
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard
          icon={BookMarked}
          label="Words saved"
          value="248"
          tone="teal"
        />
        <StatCard
          icon={GraduationCap}
          label="Lessons this week"
          value="9"
          tone="blue"
        />
        <StatCard
          icon={Mic2}
          label="Avg. pronunciation"
          value="82%"
          tone="green"
          className="col-span-2 lg:col-span-1"
        />
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <QuickLink
          label="Browse videos"
          onClick={() => onNavigate("library")}
        />
        <QuickLink
          label="Practice speaking"
          onClick={() => onNavigate("speaking")}
        />
        <QuickLink label="Review vocab" onClick={() => onNavigate("vocab")} />
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, tone, className }) {
  const tones = {
    teal: "bg-accent text-accent-foreground",
    blue: "bg-info/15 text-info",
    green: "bg-success/15 text-success",
  };
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-5 shadow-sm",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl",
          tones[tone],
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="mt-3 text-2xl font-black text-foreground">{value}</div>
      <div className="text-sm font-bold text-muted-foreground">{label}</div>
    </div>
  );
}

function QuickLink({ label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex min-h-[44px] items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-sm font-extrabold text-foreground shadow-sm transition-colors hover:bg-secondary active:scale-[0.98]"
    >
      {label}
      <ArrowRight className="h-4 w-4 text-muted-foreground" />
    </button>
  );
}
