"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Volume2,
  X,
  Check,
  Flame,
  PartyPopper,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import { VOCAB } from "@/lib/data";
import { ProgressBar } from "@/components/ui-kit";
import { useSettings } from "@/components/settings-provider";

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildSession(words) {
  return words.map((w) => {
    const type = Math.random() > 0.5 ? "A" : "B";
    const options = shuffle([w.word, ...w.distractors.slice(0, 3)]);
    return { word: w, type, options, answer: w.word };
  });
}

export function VocabReview({ onGoToLibrary }) {
  const { vibrate } = useSettings();
  const due = VOCAB.filter((w) => w.due);
  const mastered = VOCAB.filter((w) => w.mastered);
  const hasWords = VOCAB.length > 0;

  const [state, setState] = useState("overview");
  const [questions, setQuestions] = useState([]);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);

  const current = questions[step];

  function startSession() {
    setQuestions(buildSession(due.length ? due : VOCAB));
    setStep(0);
    setSelected(null);
    setRevealed(false);
    setCombo(0);
    setCorrectCount(0);
    setState("active");
  }

  function choose(option) {
    if (revealed) return;
    setSelected(option);
  }

  function check() {
    if (selected == null || !current) return;
    const correct = selected === current.answer;
    setRevealed(true);
    if (correct) {
      setCombo((c) => c + 1);
      setCorrectCount((n) => n + 1);
      vibrate("success");
    } else {
      setCombo(0);
      setShakeKey((k) => k + 1);
      vibrate("error");
    }
  }

  function continueNext() {
    if (step + 1 >= questions.length) {
      setState("summary");
      return;
    }
    setStep((s) => s + 1);
    setSelected(null);
    setRevealed(false);
  }

  function dontRemember() {
    // mark for extra review without penalty, move on
    setRevealed(true);
    setSelected(current?.answer ?? null);
    setCombo(0);
  }

  // ---- Empty state ----
  if (!hasWords) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-accent text-accent-foreground">
          <BookOpen className="h-9 w-9" />
        </div>
        <h2 className="mt-5 text-xl font-black">No saved words yet</h2>
        <p className="mt-2 max-w-sm text-sm font-semibold text-muted-foreground">
          Save your first word from a video to start reviewing with spaced
          repetition.
        </p>
        <button
          onClick={onGoToLibrary}
          className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-6 font-extrabold text-primary-foreground transition-colors hover:bg-primary-hover active:scale-95"
        >
          Browse Video Library <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  // ---- Overview ----
  if (state === "overview") {
    return (
      <div className="mx-auto max-w-xl">
        <div className="mb-5">
          <h1 className="text-2xl font-black md:text-3xl">Smart Vocab</h1>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            Review your saved words with spaced repetition.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="grid grid-cols-2 gap-4">
            <Stat label="Due today" value={due.length} tone="primary" />
            <Stat label="Mastered" value={mastered.length} tone="success" />
          </div>
          <div className="mt-5">
            <div className="mb-1.5 flex justify-between text-xs font-bold text-muted-foreground">
              <span>Collection progress</span>
              <span>
                {mastered.length}/{VOCAB.length}
              </span>
            </div>
            <ProgressBar
              value={(mastered.length / VOCAB.length) * 100}
              barClassName="bg-success"
            />
          </div>
          <button
            onClick={startSession}
            className="mt-6 w-full rounded-full bg-primary py-3.5 text-base font-extrabold text-primary-foreground transition-colors hover:bg-primary-hover active:scale-[0.98]"
          >
            Start Review
          </button>
        </div>
      </div>
    );
  }

  // ---- Summary ----
  if (state === "summary") {
    const needPractice = questions.length - correctCount;
    const xp = correctCount * 10;
    return (
      <div className="mx-auto max-w-md">
        <div className="animate-pop rounded-2xl border border-border bg-card p-8 text-center shadow-md">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-accent text-accent-foreground">
            <PartyPopper className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-xl font-black">Session complete!</h2>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <Stat label="Mastered" value={correctCount} tone="success" />
            <Stat label="Keep practicing" value={needPractice} tone="warning" />
          </div>
          <div className="mt-4 rounded-xl bg-accent px-4 py-3 text-accent-foreground">
            <span className="text-2xl font-black">+{xp}</span>
            <span className="ml-1 font-bold">XP earned</span>
          </div>
          <button
            onClick={() => setState("overview")}
            className="mt-6 w-full rounded-full bg-primary py-3.5 font-extrabold text-primary-foreground transition-colors hover:bg-primary-hover active:scale-[0.98]"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  // ---- Active session ----
  const progress = ((step + (revealed ? 1 : 0)) / questions.length) * 100;
  const isCorrect = revealed && selected === current.answer;

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col">
      {/* Top bar */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => setState("overview")}
          aria-label="Exit review session"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground active:scale-90"
        >
          <X className="h-5 w-5" />
        </button>
        <ProgressBar value={progress} className="h-3" />
        <div className="flex shrink-0 items-center gap-1 rounded-full bg-[oklch(0.7_0.16_55)]/15 px-2.5 py-1 text-sm font-extrabold text-[oklch(0.55_0.16_45)]">
          <Flame className="h-4 w-4" />
          {combo}
        </div>
      </div>

      {/* Question card */}
      <div key={step} className="flex-1 animate-slide-in">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          {current.type === "A" ? (
            <div className="text-center">
              <p className="mb-4 text-sm font-bold text-muted-foreground">
                Listen and choose the word
              </p>
              <button
                aria-label="Play word audio"
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-foreground transition-transform active:scale-90"
              >
                <Volume2 className="h-7 w-7" />
              </button>
            </div>
          ) : (
            <div>
              <p className="mb-3 text-sm font-bold text-muted-foreground">
                Fill in the blank
              </p>
              <div className="rounded-xl border border-border bg-secondary p-4">
                <p className="text-lg font-extrabold leading-relaxed text-foreground">
                  {current.word.example.replace("_____", "______")}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-muted-foreground">
                    from: {current.word.sourceVideo}
                  </span>
                  <button
                    aria-label="Play sentence audio"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-primary shadow-sm active:scale-90"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Options */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {current.options.map((opt) => {
              const isSel = selected === opt;
              const isAns = opt === current.answer;
              let style = "border-border bg-card hover:bg-secondary";
              let icon = null;
              if (revealed) {
                if (isAns) {
                  style = "border-success bg-success/10 text-success";
                  icon = <Check className="h-4 w-4" />;
                } else if (isSel) {
                  style =
                    "border-destructive bg-destructive/10 text-destructive";
                  icon = <X className="h-4 w-4" />;
                }
              } else if (isSel) {
                style = "border-primary bg-accent text-accent-foreground";
              }
              return (
                <button
                  key={`${opt}-${shakeKey}`}
                  onClick={() => choose(opt)}
                  disabled={revealed}
                  className={cn(
                    "flex min-h-[52px] items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left font-extrabold transition-all active:scale-[0.98]",
                    style,
                    revealed && isSel && !isAns && "animate-shake",
                  )}
                >
                  <span>{opt}</span>
                  {icon}
                </button>
              );
            })}
          </div>

          <button
            onClick={dontRemember}
            disabled={revealed}
            className="mt-4 w-full text-center text-sm font-bold text-muted-foreground underline-offset-2 hover:underline disabled:opacity-40"
          >
            I don&apos;t remember this word
          </button>
        </div>
      </div>

      {/* Action / feedback */}
      {!revealed ? (
        <button
          onClick={check}
          disabled={selected == null}
          className={cn(
            "mt-6 w-full rounded-full py-3.5 text-base font-extrabold transition-all active:scale-[0.98]",
            selected == null
              ? "cursor-not-allowed bg-muted text-muted-foreground"
              : "bg-primary text-primary-foreground hover:bg-primary-hover",
          )}
        >
          {current.type === "A" ? "Continue" : "Check"}
        </button>
      ) : (
        <div
          className={cn(
            "mt-6 animate-slide-up rounded-2xl border-2 p-4",
            isCorrect
              ? "border-success bg-success/10"
              : "border-destructive bg-destructive/10",
          )}
        >
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full text-background",
                isCorrect ? "bg-success" : "bg-destructive",
              )}
            >
              {isCorrect ? (
                <Check className="h-4 w-4" />
              ) : (
                <X className="h-4 w-4" />
              )}
            </span>
            <span
              className={cn(
                "font-black",
                isCorrect ? "text-success" : "text-destructive",
              )}
            >
              {isCorrect ? "Correct!" : "Keep practicing"}
            </span>
          </div>
          <div className="mt-2 pl-9">
            <p className="font-extrabold text-foreground">
              {current.word.word}{" "}
              <span className="font-mono text-sm font-normal text-muted-foreground">
                {current.word.ipa}
              </span>
            </p>
            <p className="text-sm font-semibold text-muted-foreground">
              {current.word.definition}
            </p>
          </div>
          <button
            onClick={continueNext}
            className="mt-3 w-full rounded-full bg-primary py-3 font-extrabold text-primary-foreground transition-colors hover:bg-primary-hover active:scale-[0.98]"
          >
            Continue
          </button>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, tone }) {
  const tones = {
    primary: "text-primary",
    success: "text-success",
    warning: "text-warning-foreground",
  };
  return (
    <div className="rounded-xl bg-secondary p-4 text-center">
      <div className={cn("text-3xl font-black", tones[tone])}>{value}</div>
      <div className="mt-0.5 text-xs font-bold text-muted-foreground">
        {label}
      </div>
    </div>
  );
}
