"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  X,
  Play,
  Bookmark,
  Volume2,
  Plus,
  Check,
  Mic,
  Repeat2,
} from "lucide-react";

import {
  LevelBadge,
  Segmented,
  ScoreCircle,
  ProgressBar,
} from "@/components/ui-kit";
import { Waveform, MicButton, useRecorder } from "@/components/recorder";
import { useSettings } from "@/components/settings-provider";

const SUBTITLE = [
  { text: "World", ipa: "/wɜːld/", def: "the earth and all its people" },
  { text: "leaders", ipa: "/ˈliː.dəz/", def: "people who guide a group" },
  { text: "gathered", ipa: "/ˈɡæð.əd/", def: "came together in one place" },
  { text: "for", ipa: "/fɔː/", def: "with the purpose of" },
  { text: "the", ipa: "/ðə/", def: "definite article" },
  { text: "annual", ipa: "/ˈæn.ju.əl/", def: "happening once a year" },
  { text: "summit", ipa: "/ˈsʌm.ɪt/", def: "an important meeting of leaders" },
];

const TRANSLATION =
  "Các nhà lãnh đạo thế giới tụ họp cho hội nghị thượng đỉnh thường niên.";
const DICTATION_TARGET = SUBTITLE.map((w) => w.text).join(" ");

const SPEEDS = [
  { value: "0.5", label: "0.5x" },
  { value: "0.75", label: "0.75x" },
  { value: "1", label: "1x" },
  { value: "1.25", label: "1.25x" },
  { value: "1.5", label: "1.5x" },
];

export function Player({ video, onClose, saved, onToggleSave }) {
  const { vibrate } = useSettings();
  const [mode, setMode] = useState("watch");
  const [speed, setSpeed] = useState("1");
  const [activeWord, setActiveWord] = useState(null);
  const [savedWords, setSavedWords] = useState(new Set());

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border px-4 py-3">
        <button
          onClick={onClose}
          aria-label="Close player"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground active:scale-90"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 px-2">
          <LevelBadge level={video.level} />
          <span className="truncate text-sm font-extrabold">{video.title}</span>
        </div>
        <button
          onClick={() => onToggleSave(video.id)}
          aria-label={saved ? "Remove from saved" : "Save video"}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground active:scale-90"
        >
          <Bookmark
            className={cn("h-5 w-5", saved && "fill-primary text-primary")}
          />
        </button>
      </header>

      <div className="mx-auto w-full max-w-3xl flex-1 overflow-y-auto px-4 py-5">
        {/* Video */}
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-foreground/5">
          <Image
            src={video.thumbnail || "/placeholder.svg"}
            alt={video.title}
            fill
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />

          <div className="absolute inset-0 flex items-center justify-center bg-foreground/15">
            <button
              aria-label="Play video"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-card/95 text-primary shadow-md active:scale-90"
            >
              <Play className="h-7 w-7 translate-x-0.5 fill-current" />
            </button>
          </div>
        </div>

        {/* Speed control */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-muted-foreground">Speed</span>
          <Segmented
            size="sm"
            value={speed}
            onChange={setSpeed}
            options={SPEEDS}
          />
        </div>

        {/* Mode toggle */}
        <div className="mt-5 flex justify-center">
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: "watch", label: "Watch" },
              { value: "dictation", label: "Dictation" },
              { value: "shadowing", label: "Shadowing" },
            ]}
          />
        </div>

        <div className="mt-5">
          {mode === "watch" && (
            <WatchMode onWordTap={setActiveWord} savedWords={savedWords} />
          )}
          {mode === "dictation" && <DictationMode />}
          {mode === "shadowing" && <ShadowingMode vibrate={vibrate} />}
        </div>
      </div>

      {/* Word popup */}
      {activeWord && (
        <WordPopup
          word={activeWord}
          saved={savedWords.has(activeWord.text)}
          onSave={() => {
            setSavedWords((p) => new Set(p).add(activeWord.text));
          }}
          onClose={() => setActiveWord(null)}
        />
      )}
    </div>
  );
}

function WatchMode({ onWordTap, savedWords }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <p className="mb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
        Tap any word for a definition
      </p>
      <p className="text-lg font-extrabold leading-relaxed text-foreground">
        {SUBTITLE.map((w) => (
          <button
            key={w.text}
            onClick={() => onWordTap(w)}
            className={cn(
              "mr-1 rounded-md px-0.5 transition-colors hover:bg-accent",
              savedWords.has(w.text) && "bg-accent text-accent-foreground",
            )}
          >
            {w.text}
          </button>
        ))}
      </p>
      <p className="mt-3 border-t border-border pt-3 text-base font-semibold leading-relaxed text-muted-foreground">
        {TRANSLATION}
      </p>
    </div>
  );
}

function DictationMode() {
  const [input, setInput] = useState("");
  const [checked, setChecked] = useState(false);

  const targetWords = DICTATION_TARGET.split(" ");
  const inputWords = input.trim().split(/\s+/);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-extrabold">Type what you hear</p>
        <button
          aria-label="Replay audio"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground active:scale-90"
        >
          <Volume2 className="h-4 w-4" />
        </button>
      </div>

      <textarea
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          setChecked(false);
        }}
        rows={3}
        placeholder="Start typing the sentence you hear..."
        className="mt-3 w-full resize-none rounded-xl border border-border bg-background p-3 font-semibold text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
      />

      {checked && (
        <div className="mt-3 rounded-xl bg-secondary p-3">
          <p className="mb-1.5 text-xs font-bold text-muted-foreground">
            Result
          </p>
          <p className="text-base font-extrabold leading-relaxed">
            {targetWords.map((tw, i) => {
              const correct =
                inputWords[i]?.toLowerCase().replace(/[.,]/g, "") ===
                tw.toLowerCase();
              return (
                <span
                  key={i}
                  className={cn(
                    "mr-1 inline-flex items-center gap-0.5 rounded px-1",
                    correct
                      ? "text-success"
                      : "bg-destructive/15 text-destructive",
                  )}
                >
                  {tw}
                  {correct ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <X className="h-3 w-3" />
                  )}
                </span>
              );
            })}
          </p>
        </div>
      )}

      <button
        onClick={() => setChecked(true)}
        disabled={!input.trim()}
        className={cn(
          "mt-4 w-full rounded-full py-3 font-extrabold transition-colors active:scale-[0.98]",
          input.trim()
            ? "bg-primary text-primary-foreground hover:bg-primary-hover"
            : "cursor-not-allowed bg-muted text-muted-foreground",
        )}
      >
        Check answer
      </button>
    </div>
  );
}

function ShadowingMode({ vibrate }) {
  const { phase, start, stop, reset } = useRecorder();
  const [comparing, setComparing] = useState(false);
  const result = {
    overall: 79,
    pronunciation: 80,
    intonation: 72,
    fluency: 84,
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <p className="text-sm font-extrabold">Shadow the native speaker</p>
      <p className="mt-1 text-base font-bold leading-relaxed text-foreground">
        {DICTATION_TARGET}
      </p>

      <div className="mt-4">
        <Waveform active={phase === "recording"} />
        <div className="mt-4 flex items-center justify-center gap-4">
          <MicButton
            recording={phase === "recording"}
            onToggle={() => {
              if (phase === "recording") {
                stop();
                vibrate(result.overall >= 80 ? "success" : "error");
              } else start();
            }}
            disabled={phase === "processing"}
          />
        </div>
        {phase === "done" && (
          <button
            onClick={() => setComparing((c) => !c)}
            className={cn(
              "mx-auto mt-4 flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors active:scale-95",
              comparing
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground",
            )}
          >
            <Repeat2 className="h-4 w-4" /> Compare with native
          </button>
        )}
      </div>

      {phase === "processing" && (
        <p className="mt-4 text-center text-sm font-bold text-muted-foreground">
          Analyzing your pronunciation...
        </p>
      )}

      {phase === "done" && (
        <div className="mt-5 animate-pop">
          <div className="flex items-center gap-4">
            <ScoreCircle score={result.overall} size={96} />
            <div className="flex-1 space-y-2">
              <MiniBar label="Pronunciation" value={result.pronunciation} />
              <MiniBar label="Intonation" value={result.intonation} />
              <MiniBar label="Fluency" value={result.fluency} />
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-secondary p-3 text-sm">
            <span className="font-bold text-muted-foreground">Work on: </span>
            <span className="font-extrabold text-destructive">
              summit /ˈsʌm.ɪt/
            </span>
          </div>
          <button
            onClick={reset}
            className="mt-4 w-full rounded-full border-2 border-border py-2.5 font-extrabold text-foreground active:scale-[0.98]"
          >
            Record again
          </button>
        </div>
      )}
    </div>
  );
}

function MiniBar({ label, value }) {
  return (
    <div>
      <div className="mb-0.5 flex justify-between text-xs font-bold">
        <span className="text-muted-foreground">{label}</span>
        <span>{value}%</span>
      </div>
      <ProgressBar value={value} className="h-2" />
    </div>
  );
}

function WordPopup({ word, saved, onSave, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/30 sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm animate-slide-up rounded-t-3xl border border-border bg-card p-5 shadow-md sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-black text-foreground">{word.text}</h3>
            <p className="font-mono text-sm text-muted-foreground">
              {word.ipa}
            </p>
          </div>
          <button
            aria-label="Play pronunciation"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground active:scale-90"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-sm font-semibold text-foreground">
          <span className="text-muted-foreground">Quick definition: </span>
          {word.def}
        </p>
        <button
          onClick={() => {
            onSave();
            onClose();
          }}
          disabled={saved}
          className={cn(
            "mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full font-extrabold transition-colors active:scale-[0.98]",
            saved
              ? "bg-success/15 text-success"
              : "bg-primary text-primary-foreground hover:bg-primary-hover",
          )}
        >
          {saved ? (
            <>
              <Check className="h-4 w-4" /> Saved to SRS
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> Save to SRS
            </>
          )}
        </button>
      </div>
    </div>
  );
}
