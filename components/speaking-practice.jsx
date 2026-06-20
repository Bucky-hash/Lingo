"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Volume2,
  Eye,
  EyeOff,
  Repeat2,
  Check,
  TriangleAlert,
  RotateCcw,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { api } from "@/lib/api";
import { Segmented, ScoreCircle } from "@/components/ui-kit";
import { Waveform, MicButton, useRecorder } from "@/components/recorder";
import { useSettings } from "@/components/settings-provider";

// Build a simple word-level diff between the expected text and what was transcribed,
// used to highlight which words matched in the result card.
function buildDiff(expectedText, transcribedText) {
  const expected = expectedText.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim().split(/\s+/);
  const heard = (transcribedText || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim().split(/\s+/);
  return expected.map((word, i) => ({
    target: word,
    user: heard[i] || "—",
    match: heard[i] === word,
  }));
}

export function SpeakingPractice({ onLimit }) {
  const { vibrate } = useSettings();
  const [mode, setMode] = useState("read");
  const [prompts, setPrompts] = useState([]);
  const [promptsLoading, setPromptsLoading] = useState(true);
  const [promptsError, setPromptsError] = useState(null);
  const [index, setIndex] = useState(0);
  const [showText, setShowText] = useState(false);
  const [heardSample, setHeardSample] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [usesToday, setUsesToday] = useState(0);
  const [result, setResult] = useState(null);
  const [scoring, setScoring] = useState(false);
  const [scoreError, setScoreError] = useState(null);
  const { phase, transcript, supported, start, stop, reset, setPhase } =
    useRecorder();

  useEffect(() => {
    let cancelled = false;
    api.speaking
      .prompts()
      .then((data) => {
        if (!cancelled) setPrompts(data);
      })
      .catch((err) => {
        if (!cancelled) setPromptsError(err.message);
      })
      .finally(() => {
        if (!cancelled) setPromptsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const prompt = prompts[index];

  // Once recognition finishes and we have a transcript, submit it for scoring.
  useEffect(() => {
    if (phase !== "done" || !prompt || !transcript || result) return;
    setScoring(true);
    setScoreError(null);
    api.speaking
      .submit({ promptId: prompt.id, transcribedText: transcript })
      .then((res) => {
        setResult(res);
        vibrate(res.pronunciationScore >= 80 ? "success" : "error");
      })
      .catch((err) => {
        setScoreError(err.message);
      })
      .finally(() => {
        setScoring(false);
      });
  }, [phase, prompt, transcript, result, vibrate]);

  function handleToggleRecord() {
    if (phase === "recording") {
      stop();
    } else {
      if (usesToday >= 5) {
        onLimit();
        return;
      }
      if (!supported) {
        setScoreError(
          "Trình duyệt không hỗ trợ nhận diện giọng nói. Hãy thử Chrome.",
        );
        return;
      }
      setUsesToday((n) => n + 1);
      setResult(null);
      start();
    }
  }

  function next() {
    setIndex((i) => (i + 1) % prompts.length);
    setShowText(false);
    setHeardSample(false);
    setResult(null);
    setScoreError(null);
    reset();
  }

  function retry() {
    setResult(null);
    setScoreError(null);
    reset();
  }

  if (promptsLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-sm font-semibold text-muted-foreground">
        Đang tải bài luyện nói...
      </div>
    );
  }

  if (promptsError || prompts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-destructive/40 bg-card py-16 text-center text-sm font-semibold text-destructive">
        Không tải được bài luyện nói: {promptsError || "Không có dữ liệu"}
      </div>
    );
  }

  const diff = result ? buildDiff(prompt.text, transcript) : [];

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 text-center">
        <h1 className="text-2xl font-black md:text-3xl">Speaking Practice</h1>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          Drill your pronunciation with AI scoring and IPA feedback.
        </p>
      </div>

      <div className="mb-6 flex justify-center">
        <Segmented
          value={mode}
          onChange={(m) => {
            setMode(m);
            reset();
            setHeardSample(false);
            setShowText(false);
          }}
          options={[
            { value: "read", label: "Read Aloud" },
            { value: "listen", label: "Listen & Repeat" },
          ]}
        />
      </div>

      {/* Prompt card */}
      <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
        {mode === "read" ? (
          <>
            <p className="text-2xl font-black leading-snug text-foreground text-balance md:text-3xl">
              {prompt.text}
            </p>
            <p className="mt-3 font-mono text-base text-muted-foreground">
              {prompt.ipa}
            </p>
          </>
        ) : (
          <>
            <button
              onClick={() => setHeardSample(true)}
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-foreground transition-transform active:scale-90"
              aria-label="Play native audio sample"
            >
              <Volume2 className="h-6 w-6" />
            </button>
            <p className="mt-3 text-sm font-bold text-muted-foreground">
              {heardSample
                ? "Now record yourself repeating it"
                : "Tap to hear the native sample first"}
            </p>
            {showText ? (
              <div className="mt-4">
                <p className="text-xl font-black text-foreground text-balance">
                  {prompt.text}
                </p>
                <p className="mt-2 font-mono text-sm text-muted-foreground">
                  {prompt.ipa}
                </p>
              </div>
            ) : (
              heardSample && (
                <button
                  onClick={() => setShowText(true)}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-secondary px-4 text-sm font-bold text-secondary-foreground active:scale-95"
                >
                  <Eye className="h-4 w-4" /> Show text
                </button>
              )
            )}
            {showText && (
              <button
                onClick={() => setShowText(false)}
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-muted-foreground"
              >
                <EyeOff className="h-3.5 w-3.5" /> Hide text
              </button>
            )}
          </>
        )}

        {/* Recorder */}
        <div className="mt-6">
          <Waveform active={phase === "recording"} />
          <div className="mt-4 flex items-center justify-center gap-4">
            <MicButton
              recording={phase === "recording"}
              onToggle={handleToggleRecord}
              disabled={phase === "processing"}
            />
          </div>
          {(phase === "done" || phase === "low-confidence") && (
            <button
              onClick={() => setComparing((c) => !c)}
              className={cn(
                "mx-auto mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors active:scale-95",
                comparing
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground",
              )}
            >
              <Repeat2 className="h-4 w-4" />
              Compare with native
            </button>
          )}
        </div>
      </div>

      {/* Processing state */}
      {(phase === "processing" || scoring) && (
        <div className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span className="font-bold text-muted-foreground">
            Analyzing your pronunciation...
          </span>
        </div>
      )}

      {/* Low confidence / no speech detected */}
      {phase === "low-confidence" && (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-warning/40 bg-warning/10 p-6 text-center shadow-sm">
          <TriangleAlert className="h-6 w-6 text-warning-foreground" />
          <p className="font-extrabold text-foreground">
            Couldn&apos;t hear you clearly — try again
          </p>
          <p className="text-sm font-semibold text-muted-foreground">
            Move somewhere quieter and speak a little louder.
          </p>
          <button
            onClick={reset}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 font-extrabold text-primary-foreground active:scale-95"
          >
            <RotateCcw className="h-4 w-4" /> Retry
          </button>
        </div>
      )}

      {/* Scoring error */}
      {scoreError && phase === "done" && !scoring && !result && (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-6 text-center shadow-sm">
          <TriangleAlert className="h-6 w-6 text-destructive" />
          <p className="font-extrabold text-foreground">Lỗi khi chấm điểm</p>
          <p className="text-sm font-semibold text-muted-foreground">
            {scoreError}
          </p>
          <button
            onClick={retry}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 font-extrabold text-primary-foreground active:scale-95"
          >
            <RotateCcw className="h-4 w-4" /> Retry
          </button>
        </div>
      )}

      {/* Scoring result */}
      {result && (
        <ScoringCard
          result={result}
          transcript={transcript}
          diff={diff}
          onRetry={retry}
          onNext={next}
        />
      )}
    </div>
  );
}

function ScoringCard({ result, transcript, diff, onRetry, onNext }) {
  const score = result.pronunciationScore;
  const high = score >= 80;
  return (
    <div className="mt-6 animate-pop rounded-2xl border border-border bg-card p-6 shadow-md">
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:gap-6">
        <div className="relative">
          <ScoreCircle score={score} />
          <span
            className={cn(
              "absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full text-background",
              high ? "bg-success" : "bg-warning",
            )}
          >
            {high ? (
              <Check className="h-4 w-4" />
            ) : (
              <TriangleAlert className="h-4 w-4" />
            )}
          </span>
        </div>
        <div className="flex-1 space-y-2 self-stretch">
          <p className="text-sm font-bold text-foreground">{result.feedback}</p>
          <p className="text-xs font-bold text-muted-foreground">
            +{result.xpAwarded} XP
          </p>
        </div>
      </div>

      {/* What you said vs target */}
      <div className="mt-6 rounded-xl bg-secondary p-4">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
          Word-by-word comparison
        </p>
        <div className="space-y-2 font-mono text-sm">
          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs font-bold text-muted-foreground">
              Target
            </span>
            {diff.map((d, i) => (
              <span
                key={i}
                className={cn(
                  "rounded px-1",
                  d.match
                    ? "text-success"
                    : "bg-destructive/15 text-destructive",
                )}
              >
                {d.target}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs font-bold text-muted-foreground">You</span>
            {diff.map((d, i) => (
              <span
                key={i}
                className={cn(
                  "rounded px-1",
                  d.match
                    ? "text-success"
                    : "bg-destructive/15 text-destructive",
                )}
              >
                {d.user}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        <button
          onClick={onRetry}
          className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border-2 border-border font-extrabold text-foreground transition-colors hover:bg-secondary active:scale-95"
        >
          <RotateCcw className="h-4 w-4" /> Try Again
        </button>
        <button
          onClick={onNext}
          className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-primary font-extrabold text-primary-foreground transition-colors hover:bg-primary-hover active:scale-95"
        >
          Next <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
