"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  Crown,
  ChevronRight,
  Pencil,
  LogOut,
  Sparkles,
  Type,
} from "lucide-react";
import { Toggle, Badge, Segmented } from "@/components/ui-kit";
import { useSettings } from "@/components/settings-provider";
import { api } from "@/lib/api";

const LANGUAGES = ["Spanish", "French", "German", "Japanese", "English"];
const GOALS = ["5 min", "10 min", "15 min", "20 min"];

export function Profile({ onUpgrade }) {
  const {
    textSize,
    setTextSize,
    soundEffects,
    setSoundEffects,
    haptics,
    setHaptics,
  } = useSettings();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [dailyReminder, setDailyReminder] = useState(true);
  const [streakAlert, setStreakAlert] = useState(true);
  const [weeklySummary, setWeeklySummary] = useState(false);
  const [reminderTime, setReminderTime] = useState("19:00");
  const [language, setLanguage] = useState("Spanish");
  const [goal, setGoal] = useState("10 min");
  const [avatarOpen, setAvatarOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.profile
      .get()
      .then((res) => {
        if (!cancelled) setProfile(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function handleLogout() {
    api.auth.logout();
    window.location.reload();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-sm font-semibold text-muted-foreground">
        Đang tải hồ sơ...
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="rounded-2xl border border-dashed border-destructive/40 bg-card py-16 text-center text-sm font-semibold text-destructive">
        Không tải được hồ sơ: {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
        <button
          onClick={() => setAvatarOpen((o) => !o)}
          className="relative h-24 w-24 overflow-hidden rounded-3xl active:scale-95"
          aria-label="Change avatar"
        >
          <Image
            src={profile.avatarUrl || "/avatar-user.png"}
            alt="Your avatar"
            fill
            sizes="96px"
            className="object-cover"
          />
          <span className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
            <Pencil className="h-3.5 w-3.5" />
          </span>
        </button>
        <div>
          <h1 className="text-xl font-black">{profile.displayName}</h1>
          <div className="mt-1 flex items-center justify-center gap-2">
            <Badge tone="yellow">
              <Crown className="h-3 w-3" /> {profile.league} League
            </Badge>
            <span className="text-xs font-bold text-muted-foreground">
              {profile.xp} XP · {profile.streak} day streak
            </span>
          </div>
        </div>

        {avatarOpen && (
          <div className="grid w-full grid-cols-4 gap-3 border-t border-border pt-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <button
                key={i}
                onClick={() => setAvatarOpen(false)}
                className="relative aspect-square overflow-hidden rounded-2xl border-2 border-transparent bg-secondary transition-colors hover:border-primary active:scale-95"
              >
                <Image
                  src="/avatar-user.png"
                  alt={`Avatar option ${i + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Upgrade banner */}
      {!profile.premium && (
        <button
          onClick={onUpgrade}
          className="flex w-full items-center gap-3 rounded-2xl border-2 border-primary bg-accent p-4 text-left transition-transform active:scale-[0.99]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <p className="font-black text-accent-foreground">Go Premium</p>
            <p className="text-sm font-semibold text-accent-foreground/80">
              Unlimited practice, offline downloads & more.
            </p>
          </div>
          <ChevronRight className="h-5 w-5 text-accent-foreground" />
        </button>
      )}

      {/* Account */}
      <SettingsGroup title="Account">
        <Row label="Display name" value={profile.displayName} />
        <Row label="Change password" />
        <Row label="Linked email" value={profile.email} />
      </SettingsGroup>

      {/* Learning */}
      <SettingsGroup title="Learning">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <span className="text-sm font-bold">Target language</span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-lg bg-secondary px-3 py-2 text-sm font-bold text-secondary-foreground outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2 px-4 py-3">
          <span className="text-sm font-bold">Daily goal</span>
          <div className="flex flex-wrap gap-2">
            {GOALS.map((g) => (
              <button
                key={g}
                onClick={() => setGoal(g)}
                className={cn(
                  "min-h-[44px] rounded-full px-4 text-sm font-extrabold transition-colors active:scale-95",
                  goal === g
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground",
                )}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
        <Row label="Current level (CEFR)" value={profile.currentLevel} />
      </SettingsGroup>

      {/* Notifications */}
      <SettingsGroup title="Notifications">
        <ToggleRow
          label="Daily reminder"
          checked={dailyReminder}
          onChange={setDailyReminder}
        />
        {dailyReminder && (
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="text-sm font-bold text-muted-foreground">
              Reminder time
            </span>
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="rounded-lg bg-secondary px-3 py-2 text-sm font-bold text-secondary-foreground outline-none"
            />
          </div>
        )}
        <ToggleRow
          label="Streak at risk alert"
          checked={streakAlert}
          onChange={setStreakAlert}
        />
        <ToggleRow
          label="Weekly progress summary"
          checked={weeklySummary}
          onChange={setWeeklySummary}
        />
      </SettingsGroup>

      {/* Accessibility / text size */}
      <SettingsGroup title="Accessibility">
        <div className="flex flex-col gap-3 px-4 py-3">
          <span className="flex items-center gap-2 text-sm font-bold">
            <Type className="h-4 w-4" /> Text size
          </span>
          <Segmented
            value={textSize}
            onChange={setTextSize}
            options={[
              { value: "small", label: "Small" },
              { value: "medium", label: "Medium" },
              { value: "large", label: "Large" },
            ]}
            className="self-start"
          />
        </div>
      </SettingsGroup>

      {/* Appearance */}
      <SettingsGroup title="Appearance">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <span className="flex items-center gap-2 text-sm font-bold">
            Dark mode
            <Badge tone="neutral">Coming soon</Badge>
          </span>
          <Toggle checked={false} disabled label="Dark mode (coming soon)" />
        </div>
      </SettingsGroup>

      {/* Audio */}
      <SettingsGroup title="Audio & Haptics">
        <ToggleRow
          label="Sound effects"
          checked={soundEffects}
          onChange={setSoundEffects}
        />
        <ToggleRow
          label="Haptic feedback (mobile)"
          checked={haptics}
          onChange={setHaptics}
        />
      </SettingsGroup>

      {/* About */}
      <SettingsGroup title="About & Support">
        <Row label="App version" value="2026.1.0" />
        <Row label="Help center" />
        <button
          onClick={handleLogout}
          className="flex min-h-[44px] w-full items-center px-4 py-3 text-left text-sm font-extrabold text-destructive active:scale-[0.99]"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Log out
        </button>
      </SettingsGroup>
    </div>
  );
}

function SettingsGroup({ title, children }) {
  return (
    <section>
      <h2 className="mb-2 px-1 text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
        {title}
      </h2>
      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {children}
      </div>
    </section>
  );
}

function Row({ label, value }) {
  return (
    <button className="flex min-h-[44px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary active:scale-[0.99]">
      <span className="text-sm font-bold">{label}</span>
      <span className="flex items-center gap-2">
        {value && (
          <span className="text-sm font-semibold text-muted-foreground">
            {value}
          </span>
        )}
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </span>
    </button>
  );
}

function ToggleRow({ label, checked, onChange }) {
  return (
    <div className="flex min-h-[44px] items-center justify-between gap-3 px-4 py-3">
      <span className="text-sm font-bold">{label}</span>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  );
}
