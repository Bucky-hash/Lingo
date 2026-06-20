"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Search, SlidersHorizontal, Film } from "lucide-react";
import { api } from "@/lib/api";
import { CATEGORIES, LEVELS, durationBucket, levelTone } from "@/lib/data";
import { VideoCard, VideoCardSkeleton } from "@/components/video-card";
import { LevelBadge } from "@/components/ui-kit";

const DURATIONS = [
  { value: "all", label: "Any length" },
  { value: "short", label: "Short (<2min)" },
  { value: "medium", label: "Medium (2-5min)" },
  { value: "long", label: "Long (5min+)" },
];

const SORTS = [
  { value: "recommended", label: "Recommended for you" },
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Most popular" },
];

export function VideoLibrary({ saved, onToggleSave, onOpenVideo }) {
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("all");
  const [duration, setDuration] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recommended");

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    api.videos
      .search({
        level: level === "all" ? undefined : level,
        category: category === "All" ? undefined : category,
        q: query.trim() || undefined,
      })
      .then((data) => {
        if (!cancelled) setVideos(data);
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
  }, [category, level, query]);

  const results = useMemo(() => {
    let list = videos.filter((v) => {
      if (duration !== "all" && durationBucket(v.durationSeconds) !== duration)
        return false;
      return true;
    });
    if (sort === "newest")
      list = [...list].sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    if (sort === "popular")
      list = [...list].sort(
        (a, b) => Number(!!b.popular) - Number(!!a.popular),
      );
    return list;
  }, [videos, duration, sort]);

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-black text-foreground md:text-3xl">
          Video Library
        </h1>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          Pick real-world videos to practice dictation and shadowing.
        </p>
      </div>

      {/* Sticky filter bar */}
      <div className="sticky top-[57px] z-10 -mx-4 mb-6 space-y-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur md:top-[61px] md:-mx-8 md:px-8">
        {/* Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search videos or channels..."
            className="h-11 w-full rounded-full border border-border bg-card pl-11 pr-4 text-sm font-semibold text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/30"
          />
        </div>

        {/* Category tabs (scrollable) */}
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {["All", ...CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "min-h-[44px] whitespace-nowrap rounded-full px-4 text-sm font-bold transition-colors active:scale-95",
                category === c
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-accent",
              )}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Level + duration + sort */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setLevel("all")}
            className={cn(
              "min-h-[44px] rounded-full px-3 text-sm font-bold transition-colors active:scale-95",
              level === "all"
                ? "bg-foreground text-background"
                : "bg-secondary text-secondary-foreground hover:bg-accent",
            )}
          >
            All levels
          </button>
          {LEVELS.map((lv) => {
            const tone = levelTone(lv);
            const active = level === lv;
            return (
              <button
                key={lv}
                onClick={() => setLevel(lv)}
                aria-pressed={active}
                className={cn(
                  "flex min-h-[44px] items-center rounded-full px-3 text-sm font-extrabold transition-all active:scale-95",
                  active
                    ? tone === "beginner"
                      ? "bg-success text-success-foreground"
                      : tone === "intermediate"
                        ? "bg-warning text-warning-foreground"
                        : "bg-destructive text-destructive-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-accent",
                )}
              >
                {lv}
              </button>
            );
          })}

          <div className="ml-auto flex items-center gap-2">
            <FilterSelect
              icon={<SlidersHorizontal className="h-4 w-4" />}
              value={duration}
              onChange={(v) => setDuration(v)}
              options={DURATIONS}
            />

            <FilterSelect
              value={sort}
              onChange={(v) => setSort(v)}
              options={SORTS}
            />
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <VideoLibrarySkeleton />
      ) : error ? (
        <div className="rounded-2xl border border-dashed border-destructive/40 bg-card py-16 text-center text-sm font-semibold text-destructive">
          Không tải được video: {error}
        </div>
      ) : results.length === 0 ? (
        <EmptyState
          onReset={() => {
            setCategory("All");
            setLevel("all");
            setDuration("all");
            setQuery("");
          }}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {results.map((v) => (
            <VideoCard
              key={v.id}
              video={v}
              saved={saved.has(v.id)}
              onToggleSave={onToggleSave}
              onOpen={onOpenVideo}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterSelect({ value, onChange, options, icon }) {
  return (
    <div className="relative flex min-h-[44px] items-center gap-1.5 rounded-full bg-secondary pl-3 pr-2 text-sm font-bold text-secondary-foreground">
      {icon}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer appearance-none bg-transparent py-2 pr-4 font-bold outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function EmptyState({ onReset }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <Film className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-lg font-extrabold">
        No videos match your filters
      </h3>
      <p className="mt-1 max-w-sm text-sm font-semibold text-muted-foreground">
        Try a different category, level, or search term to find more content to
        practice with.
      </p>
      <button
        onClick={onReset}
        className="mt-4 min-h-[44px] rounded-full bg-primary px-5 font-extrabold text-primary-foreground transition-colors hover:bg-primary-hover active:scale-95"
      >
        Clear filters
      </button>
    </div>
  );
}

export function VideoLibrarySkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <VideoCardSkeleton key={i} />
      ))}
    </div>
  );
}
