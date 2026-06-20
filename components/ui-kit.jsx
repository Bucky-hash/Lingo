"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

import { levelTone } from "@/lib/data";

/* ---------- Level badge (color-coded by difficulty) ---------- */
export function LevelBadge({ level, className }) {
  const tone = levelTone(level);
  const styles = {
    beginner: "bg-success/15 text-success",
    intermediate: "bg-warning/25 text-warning-foreground",
    advanced: "bg-destructive/15 text-destructive",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-extrabold tracking-wide",
        styles[tone],
        className,
      )}
    >
      {level}
    </span>
  );
}

/* ---------- Generic pill badge ---------- */
export function Badge({ children, tone = "neutral", className }) {
  const tones = {
    neutral: "bg-secondary text-secondary-foreground",
    teal: "bg-accent text-accent-foreground",
    orange: "bg-[oklch(0.7_0.16_55)]/15 text-[oklch(0.55_0.16_45)]",
    blue: "bg-info/15 text-info",
    yellow: "bg-warning/25 text-warning-foreground",
    red: "bg-destructive/15 text-destructive",
    green: "bg-success/15 text-success",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ---------- Segmented control ---------- */
export function Segmented({
  options,
  value,
  onChange,
  size = "md",
  className,
}) {
  return (
    <div
      className={cn("inline-flex rounded-full bg-secondary p-1", className)}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded-full font-bold transition-all duration-150 active:scale-95",
              size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2 text-sm",
              "min-h-[44px] flex items-center justify-center",
              active
                ? "bg-card text-primary shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Toggle switch ---------- */
export function Toggle({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-full transition-colors duration-150",
        checked ? "bg-primary" : "bg-muted",
        disabled && "opacity-50",
      )}
    >
      <span
        className={cn(
          "absolute top-1 h-5 w-5 rounded-full bg-card shadow-sm transition-transform duration-150",
          checked ? "translate-x-6" : "translate-x-1",
        )}
      />
    </button>
  );
}

/* ---------- Horizontal progress bar ---------- */
export function ProgressBar({ value, className, barClassName }) {
  return (
    <div
      className={cn(
        "h-2.5 w-full overflow-hidden rounded-full bg-muted",
        className,
      )}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full bg-primary transition-all duration-500",
          barClassName,
        )}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

/* ---------- Score circle (color + icon, colorblind-safe) ---------- */
export function ScoreCircle({ score, size = 120, label }) {
  const tone = score >= 80 ? "green" : score >= 50 ? "yellow" : "red";
  const colors = {
    green: "oklch(0.7 0.16 150)",
    yellow: "oklch(0.82 0.16 85)",
    red: "oklch(0.62 0.21 25)",
  };
  const stroke = colors[tone];
  const radius = (size - 14) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;
  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="oklch(0.92 0.004 240)"
          strokeWidth={10}
        />

        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-black text-foreground">{score}%</span>
        {label && (
          <span className="text-xs font-bold text-muted-foreground">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

/* ---------- Section heading ---------- */
export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-black text-foreground text-balance md:text-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm font-semibold text-muted-foreground text-pretty">
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

/* ---------- Checkmark/dash row used in plan comparison ---------- */
export function FeatureRow({ label, included }) {
  return (
    <li className="flex items-center gap-3 py-2 text-sm font-semibold">
      <span
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
          included
            ? "bg-success/15 text-success"
            : "bg-muted text-muted-foreground",
        )}
      >
        {included ? (
          <Check className="h-4 w-4" />
        ) : (
          <span className="h-0.5 w-2.5 rounded bg-current" />
        )}
      </span>
      <span className={included ? "text-foreground" : "text-muted-foreground"}>
        {label}
      </span>
    </li>
  );
}
