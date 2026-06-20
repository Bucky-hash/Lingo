"use client";

import { cn } from "@/lib/utils";
import { Mic, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/* Animated waveform showing (simulated) live input level */
export function Waveform({ active }) {
  const bars = 28;
  return (
    <div className="flex h-12 items-center justify-center gap-1" aria-hidden>
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "w-1 rounded-full transition-all duration-150",
            active ? "bg-primary" : "bg-muted",
          )}
          style={{
            height: active
              ? `${20 + Math.abs(Math.sin((i + 1) * 1.3)) * 70}%`
              : "20%",
            animation: active
              ? `flame ${0.4 + (i % 5) * 0.12}s ease-in-out infinite`
              : undefined,
          }}
        />
      ))}
    </div>
  );
}

export function MicButton({ recording, onToggle, disabled }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-label={recording ? "Stop recording" : "Start recording"}
      className={cn(
        "flex h-16 w-16 items-center justify-center rounded-full text-primary-foreground shadow-md transition-transform duration-150 active:scale-90 disabled:opacity-50",
        recording
          ? "bg-destructive animate-pulse-ring"
          : "bg-primary hover:bg-primary-hover",
      )}
    >
      {recording ? (
        <Square className="h-6 w-6 fill-current" />
      ) : (
        <Mic className="h-7 w-7" />
      )}
    </button>
  );
}

/* Records speech using the browser's Web Speech API (SpeechRecognition)
   and exposes the transcribed text alongside a record -> processing -> done lifecycle. */

export function useRecorder() {
  const [phase, setPhase] = useState("idle");
  const [transcript, setTranscript] = useState("");
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const text = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join(" ")
        .trim();
      setTranscript(text);
      setPhase(text ? "done" : "low-confidence");
    };

    recognition.onerror = () => {
      setPhase("low-confidence");
    };

    recognition.onend = () => {
      setPhase((p) => (p === "recording" ? "processing" : p));
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.abort();
    };
  }, []);

  function start() {
    if (!recognitionRef.current) {
      setPhase("low-confidence");
      return;
    }
    setTranscript("");
    setPhase("recording");
    try {
      recognitionRef.current.start();
    } catch {
      // start() throws if already started; ignore
    }
  }

  function stop() {
    setPhase("processing");
    recognitionRef.current?.stop();
  }

  function reset() {
    setPhase("idle");
    setTranscript("");
  }

  return { phase, transcript, supported, start, stop, reset, setPhase };
}
