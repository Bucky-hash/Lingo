"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  Play,
  Bookmark,
  Newspaper,
  Clapperboard,
  Music,
  Briefcase,
  Plane,
  Coffee,
} from "lucide-react";

import { formatDuration } from "@/lib/data";
import { LevelBadge, Badge } from "@/components/ui-kit";

const CATEGORY_ICON = {
  News: Newspaper,
  "Movies & TV": Clapperboard,
  Songs: Music,
  Business: Briefcase,
  Travel: Plane,
  "Daily Life": Coffee,
};

export function VideoCard({ video, saved, onToggleSave, onOpen }) {
  const CategoryIcon = CATEGORY_ICON[video.category];
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-transform duration-150 hover:scale-[1.02]">
      {/* Save button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleSave(video.id);
        }}
        aria-label={saved ? "Remove from saved" : "Save video"}
        aria-pressed={saved}
        className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-card active:scale-90"
      >
        <Bookmark
          className={cn("h-4 w-4", saved && "fill-primary text-primary")}
        />
      </button>

      <button
        onClick={() => onOpen(video)}
        className="block w-full text-left"
        aria-label={`Open ${video.title}`}
      >
        {/* Thumbnail */}
        <div className="relative aspect-video w-full overflow-hidden bg-muted">
          <Image
            src={video.thumbnail || "/placeholder.svg"}
            alt={`Thumbnail for ${video.title}`}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover"
          />

          <div className="absolute inset-0 flex items-center justify-center bg-foreground/10 opacity-0 transition-opacity group-hover:opacity-100">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card/95 text-primary shadow-md">
              <Play className="h-5 w-5 translate-x-0.5 fill-current" />
            </span>
          </div>
          {/* Level badge top-left */}
          <div className="absolute left-2 top-2">
            <LevelBadge level={video.level} className="bg-card/95 shadow-sm" />
          </div>
          {/* Duration badge bottom-right */}
          <span className="absolute bottom-2 right-2 rounded-md bg-foreground/80 px-1.5 py-0.5 text-xs font-bold text-background">
            {formatDuration(video.durationSeconds)}
          </span>
        </div>

        {/* Body */}
        <div className="flex flex-col gap-2 p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <CategoryIcon className="h-3.5 w-3.5" />
            {video.category}
          </div>
          <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-foreground">
            {video.title}
          </h3>
          <p className="text-xs font-semibold text-muted-foreground">
            {video.source}
          </p>
          <div className="flex items-center gap-1.5 pt-0.5">
            {video.isNew && <Badge tone="blue">New</Badge>}
            {video.popular && <Badge tone="orange">Popular</Badge>}
          </div>
        </div>
      </button>
    </div>
  );
}

export function VideoCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="aspect-video w-full animate-pulse bg-muted" />
      <div className="flex flex-col gap-2 p-3">
        <div className="h-3 w-20 animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}
