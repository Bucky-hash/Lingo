"use client";

import { useState } from "react";
import { X, Check, Crown, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { FeatureRow, Badge } from "./ui-kit";
import { api } from "@/lib/api";

const FREE_FEATURES = [
  { label: "3 videos per day", included: true },
  { label: "Dictation & shadowing", included: true },
  { label: "Basic vocab review", included: true },
  { label: "Unlimited videos", included: false },
  { label: "AI pronunciation scoring", included: false },
  { label: "Offline downloads", included: false },
];

const PRO_FEATURES = [
  { label: "Unlimited videos", included: true },
  { label: "AI pronunciation scoring", included: true },
  { label: "Smart spaced-repetition", included: true },
  { label: "Offline downloads", included: true },
  { label: "Detailed progress stats", included: true },
  { label: "Priority new content", included: true },
];

export function Paywall({ onClose, onSubscribed }) {
  const [plan, setPlan] = useState("yearly");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubscribe() {
    setSubmitting(true);
    setError(null);
    try {
      const backendPlan = plan === "yearly" ? "PREMIUM_YEARLY" : "PREMIUM_MONTHLY";
      const result = await api.paywall.subscribe({ plan: backendPlan });
      onSubscribed?.(result);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center">
      <div className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-card shadow-2xl sm:rounded-3xl">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-transform active:scale-90"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="overflow-y-auto px-6 pb-6 pt-8">
          {/* Hero */}
          <div className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
              <Crown className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-2xl font-black text-foreground text-balance">
              Unlock Parrot Pro
            </h2>
            <p className="mt-1 text-sm font-semibold text-muted-foreground text-pretty">
              Learn faster with unlimited videos and AI feedback on every word.
            </p>
          </div>

          {/* Plan toggle */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <PlanCard
              active={plan === "monthly"}
              onClick={() => setPlan("monthly")}
              title="Monthly"
              price="$9.99"
              per="/month"
            />

            <PlanCard
              active={plan === "yearly"}
              onClick={() => setPlan("yearly")}
              title="Yearly"
              price="$4.99"
              per="/month"
              badge="Save 50%"
            />
          </div>

          {/* Comparison */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border-2 border-border bg-background p-4">
              <p className="text-sm font-black text-muted-foreground">Free</p>
              <ul className="mt-2">
                {FREE_FEATURES.map((f) => (
                  <FeatureRow
                    key={f.label}
                    label={f.label}
                    included={f.included}
                  />
                ))}
              </ul>
            </div>
            <div className="relative rounded-2xl border-2 border-primary bg-accent/40 p-4">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge tone="teal">
                  <Sparkles className="h-3 w-3" /> Pro
                </Badge>
              </span>
              <p className="text-sm font-black text-primary">Pro</p>
              <ul className="mt-2">
                {PRO_FEATURES.map((f) => (
                  <FeatureRow
                    key={f.label}
                    label={f.label}
                    included={f.included}
                  />
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sticky CTA */}
        <div className="border-t border-border bg-card px-6 py-4">
          {error && (
            <p className="mb-2 text-center text-xs font-bold text-destructive">
              {error}
            </p>
          )}
          <button
            onClick={handleSubscribe}
            disabled={submitting}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-primary text-base font-black text-primary-foreground shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            <Crown className="h-5 w-5" />
            {submitting
              ? "Processing..."
              : plan === "yearly"
                ? "Start yearly plan"
                : "Start monthly plan"}
          </button>
          <p className="mt-2 text-center text-xs font-semibold text-muted-foreground">
            7-day free trial, cancel anytime
          </p>
        </div>
      </div>
    </div>
  );
}

function PlanCard({ active, onClick, title, price, per, badge }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all active:scale-[0.98]",
        active
          ? "border-primary bg-accent/40"
          : "border-border bg-background hover:border-muted-foreground/30",
      )}
    >
      {badge && (
        <span className="absolute -top-2.5 right-3">
          <Badge tone="orange">{badge}</Badge>
        </span>
      )}
      <span className="flex items-center gap-2 text-sm font-extrabold text-foreground">
        <span
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded-full border-2",
            active
              ? "border-primary bg-primary text-primary-foreground"
              : "border-muted",
          )}
        >
          {active && <Check className="h-3 w-3" />}
        </span>
        {title}
      </span>
      <span className="mt-2 text-2xl font-black text-foreground">{price}</span>
      <span className="text-xs font-bold text-muted-foreground">{per}</span>
    </button>
  );
}
