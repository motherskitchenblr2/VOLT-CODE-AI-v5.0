import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

/** Day (neumorphic) / Dark theme switch. Persists in localStorage; attr on <html>. */
export const ThemeToggle: React.FC<{ compact?: boolean }> = ({ compact }) => {
  const [isDay, setIsDay] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const stored = localStorage.getItem("volt-theme");
    return stored ? stored === "day" : false;
  });

  useEffect(() => {
    document.documentElement.dataset.theme = isDay ? "day" : "dark";
  }, [isDay]);

  useEffect(() => {
    const syncTheme = () =>
      setIsDay(localStorage.getItem("volt-theme") === "day");
    window.addEventListener("volt:theme-change", syncTheme);
    return () => window.removeEventListener("volt:theme-change", syncTheme);
  }, []);

  const toggle = () => {
    const next = !isDay;
    localStorage.setItem("volt-theme", next ? "day" : "dark");
    setIsDay(next);
    window.dispatchEvent(new Event("volt:theme-change"));
  };

  return (
    <button
      onClick={toggle}
      aria-label={isDay ? "Switch to dark theme" : "Switch to day theme"}
      className={`icon-btn rounded-xl border border-[var(--color-border)] ${
        compact ? "" : ""
      }`}
      style={{ minHeight: "44px", minWidth: "44px" }}
    >
      {isDay ? (
        <Moon className="w-5 h-5 text-[var(--color-accent)]" />
      ) : (
        <Sun className="w-5 h-5 text-[var(--color-accent)]" />
      )}
    </button>
  );
};
