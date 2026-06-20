"use client";

import { useState } from "react";
import { SettingsProvider } from "@/components/settings-provider";
import { AppShell } from "@/components/app-shell";
import { VideoLibrary } from "@/components/video-library";
import { Dashboard } from "@/components/dashboard";
import { SpeakingPractice } from "@/components/speaking-practice";
import { VocabReview } from "@/components/vocab-review";
import { Arena } from "@/components/arena";
import { Profile } from "@/components/profile";
import { Player } from "@/components/player";
import { Paywall } from "@/components/paywall";

export default function Page() {
  const [view, setView] = useState("dashboard");
  const [activeVideo, setActiveVideo] = useState(null);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [saved, setSaved] = useState(new Set(["v3"]));

  const streak = 12;

  function toggleSave(id) {
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <SettingsProvider>
      <AppShell
        current={view}
        onNavigate={setView}
        onUpgrade={() => setPaywallOpen(true)}
        streak={streak}
      >
        {view === "dashboard" && (
          <Dashboard
            streak={streak}
            onNavigate={setView}
            onResume={(v) => setActiveVideo(v)}
          />
        )}
        {view === "library" && (
          <VideoLibrary
            saved={saved}
            onToggleSave={toggleSave}
            onOpenVideo={(v) => setActiveVideo(v)}
          />
        )}
        {view === "speaking" && (
          <SpeakingPractice onLimit={() => setPaywallOpen(true)} />
        )}
        {view === "vocab" && (
          <VocabReview onGoToLibrary={() => setView("library")} />
        )}
        {view === "arena" && <Arena />}
        {view === "profile" && (
          <Profile onUpgrade={() => setPaywallOpen(true)} />
        )}
      </AppShell>

      {activeVideo && (
        <Player
          video={activeVideo}
          onClose={() => setActiveVideo(null)}
          saved={saved.has(activeVideo.id)}
          onToggleSave={toggleSave}
        />
      )}

      {paywallOpen && <Paywall onClose={() => setPaywallOpen(false)} />}
    </SettingsProvider>
  );
}
