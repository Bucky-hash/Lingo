"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [textSize, setTextSize] = useState("medium");
  const [soundEffects, setSoundEffects] = useState(true);
  const [haptics, setHaptics] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute("data-text-size", textSize);
  }, [textSize]);

  const vibrate = useCallback(
    (kind) => {
      if (!haptics) return;
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(kind === "success" ? 12 : [40, 30, 40]);
      }
    },
    [haptics],
  );

  return (
    <SettingsContext.Provider
      value={{
        textSize,
        setTextSize,
        soundEffects,
        setSoundEffects,
        haptics,
        setHaptics,
        vibrate,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
