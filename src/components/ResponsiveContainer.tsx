import React, { useState, useEffect, useMemo } from "react";
import {
  Play,
  Sparkles,
  Bot,
  Users,
  GitPullRequest,
  Menu,
  X,
  Shield,
  History,
  Settings,
  Wrench,
  Server,
  Info,
  Zap,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

interface ResponsiveContainerProps {
  content: React.ReactNode;
  _terminal: React.ReactNode;
  _diagnostics: React.ReactNode;
  currentView: string;
  setCurrentView: (view: string) => void;
  sentinelLevel?: "green" | "yellow" | "red";
  sentinelLabel?: string;
  selectedModel?: { name: string; provider: string };
}

type NavItem = [
  view: string,
  label: string,
  icon: React.ReactNode,
  category?: "primary" | "secondary" | "tertiary",
];

const PRIMARY_TABS: NavItem[] = [
  ["editor", "Editor", <Play className="w-5 h-5" />, "primary"],
  ["ide", "IDE Canvas", <Sparkles className="w-5 h-5" />, "primary"],
  ["swarm", "Agent Swarm", <Bot className="w-5 h-5" />, "primary"],
  ["meeting", "Agents", <Users className="w-5 h-5" />, "primary"],
];

const ALL_ROUTES: NavItem[] = [
  ["editor", "Editor", <Play className="w-5 h-5" />, "primary"],
  ["ide", "IDE Canvas", <Sparkles className="w-5 h-5" />, "primary"],
  ["swarm", "Agent Swarm", <Bot className="w-5 h-5" />, "primary"],
  ["meeting", "Agents", <Users className="w-5 h-5" />, "primary"],
  ["sentinel", "Sentinel", <Shield className="w-5 h-5" />, "secondary"],
  [
    "pr-review",
    "PR Review",
    <GitPullRequest className="w-5 h-5" />,
    "secondary",
  ],
  ["github", "GitHub", <GitPullRequest className="w-5 h-5" />, "secondary"],
  ["repo-ops", "Repo Ops", <Wrench className="w-5 h-5" />, "secondary"],
  ["history", "History", <History className="w-5 h-5" />, "tertiary"],
  ["admin", "Admin", <Server className="w-5 h-5" />, "tertiary"],
  ["settings", "Settings", <Settings className="w-5 h-5" />, "tertiary"],
  ["about", "About", <Info className="w-5 h-5" />, "tertiary"],
];

const CATEGORY_LABELS = {
  primary: "CORE WORKSPACE",
  secondary: "SWARM INTELLIGENCE",
  tertiary: "SYSTEM & CONFIG",
};

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  content,
  _terminal,
  _diagnostics,
  currentView,
  setCurrentView,
  sentinelLevel,
  sentinelLabel,
  selectedModel,
}) => {
  const [navOpen, setNavOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(0);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () => setWindowWidth(window.innerWidth);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) return;
    const viewport = window.visualViewport;
    const handleResize = () => {
      const heightDiff = window.innerHeight - viewport.height;
      setKeyboardOpen(heightDiff > 150);
    };
    viewport.addEventListener("resize", handleResize);
    viewport.addEventListener("scroll", handleResize);
    handleResize();
    return () => {
      viewport.removeEventListener("resize", handleResize);
      viewport.removeEventListener("scroll", handleResize);
    };
  }, []);

  const title = ALL_ROUTES.find(([v]) => v === currentView)?.[1] ?? "Editor";
  const isMobile = windowWidth > 0 && windowWidth < 768;
  const _isTablet = windowWidth > 0 && windowWidth >= 768 && windowWidth < 1024;
  const _isDesktop = windowWidth >= 1024;

  const tabItem = useMemo(
    () =>
      ([view, label, icon]: NavItem) => {
        const active = currentView === view;
        return (
          <button
            key={view}
            data-view={view}
            onClick={() => {
              setCurrentView(view);
              setMoreSheetOpen(false);
            }}
            aria-current={active ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-1 min-w-[68px] px-2 py-3 rounded-xl border transition-all cursor-pointer ${
              active
                ? "bg-[var(--color-accent)] text-black border-transparent shadow-[var(--shadow-glow)]"
                : "text-[var(--color-muted-foreground)] border-transparent hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-accent)]"
            }`}
            style={{ minHeight: "44px" }}
          >
            {icon}
            <span className="text-[9px] font-bold tracking-widest uppercase">
              {label}
            </span>
          </button>
        );
      },
    [currentView, setCurrentView],
  );

  const drawerItem = useMemo(
    () =>
      ([view, label, icon, _category]: NavItem) => {
        const active = currentView === view;
        return (
          <button
            key={view}
            data-view={view}
            onClick={() => {
              setCurrentView(view);
              setNavOpen(false);
              setMoreSheetOpen(false);
            }}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-left cursor-pointer border transition-all ${
              active
                ? "bg-[var(--color-accent)] text-black border-transparent font-bold"
                : "text-[var(--color-muted-foreground)] border-transparent hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-accent)]"
            }`}
            style={{ minHeight: "48px" }}
          >
            {icon}
            <span className="text-[12px] font-bold tracking-wider">
              {label}
            </span>
          </button>
        );
      },
    [currentView, setCurrentView],
  );

  const groupedRoutes = useMemo(() => {
    const groups: Record<string, NavItem[]> = {};
    ALL_ROUTES.forEach((item) => {
      const cat = item[3] || "tertiary";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });
    return groups;
  }, []);

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--color-background)] text-[var(--color-foreground)]">
      {/* ── MAIN STAGE ── */}
      <div className="flex-1 flex flex-col overflow-hidden relative min-w-0">
        {/* Mobile header: 52px fixed */}
        <header className="xl:hidden h-[52px] shrink-0 border-b border-[var(--color-border)] bg-[var(--color-background)]/80 backdrop-blur-md flex items-center justify-between px-3 z-[var(--z-sticky)]">
          <button
            onClick={() => setNavOpen(true)}
            className="icon-btn bg-[var(--color-accent)] text-black hover:bg-[var(--color-accent-hover)] shrink-0"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0 px-2 flex items-center justify-between">
            <span className="block text-sm font-bold tracking-widest text-[var(--color-foreground)] whitespace-nowrap overflow-hidden text-ellipsis uppercase">
              {title.toUpperCase()}
            </span>
            <div className="flex items-center gap-2 shrink-0 ml-2">
              {/* Compact active model badge */}
              {selectedModel && (
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] text-[10px] font-mono text-[var(--color-accent)]">
                  {selectedModel.name}
                </span>
              )}
              {/* Sentinel status */}
              {sentinelLevel && sentinelLabel && (
                <div
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-xl border shrink-0 text-[10px] font-bold ${
                    sentinelLevel === "green"
                      ? "bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]"
                      : sentinelLevel === "yellow"
                        ? "bg-[var(--color-warning-soft)] text-[var(--color-warning)] border-[var(--color-warning)]"
                        : "bg-[rgba(239,68,68,0.15)] text-red-400 border-[rgba(239,68,68,0.3)]"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      sentinelLevel === "green"
                        ? "bg-[var(--color-success)]"
                        : sentinelLevel === "yellow"
                          ? "bg-[var(--color-warning)]"
                          : "bg-red-500"
                    }`}
                  ></span>
                  {sentinelLabel}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <ThemeToggle compact />
          </div>
        </header>

        {/* Content — single scroller with bottom nav clearance */}
        <div className="flex-1 flex overflow-hidden relative">
          <section className="flex-1 overflow-y-auto min-w-0 pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
            {content}
          </section>
        </div>

        {/* ── MOBILE BOTTOM TAB BAR — 4 PRIMARY + MORE ── */}
        {!keyboardOpen && isMobile && (
          <nav
            className="xl:hidden shrink-0 border-t border-[var(--color-border)] bg-[var(--color-background)]/95 backdrop-blur-md z-50 pb-safe"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
          >
            <div
              className="flex items-stretch gap-0 px-2"
              style={{ minHeight: "64px" }}
            >
              {PRIMARY_TABS.map(tabItem)}
              {/* MORE button */}
              <button
                onClick={() => setMoreSheetOpen(true)}
                className={`flex flex-col items-center justify-center gap-1 min-w-[68px] px-2 py-3 rounded-xl border transition-all cursor-pointer ${"text-[var(--color-muted-foreground)] border-transparent hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-accent)]"}`}
                style={{ minHeight: "44px" }}
                aria-label="More options"
              >
                <Zap className="w-5 h-5" />
                <span className="text-[9px] font-bold tracking-widest uppercase">
                  MORE
                </span>
              </button>
            </div>
          </nav>
        )}

        {/* ── Keyboard spacer ── */}
        {keyboardOpen && isMobile && (
          <div
            className="xl:hidden shrink-0"
            style={{ height: "calc(72px + env(safe-area-inset-bottom))" }}
            aria-hidden="true"
          />
        )}

        {/* ── MORE SHEET ── */}
        {moreSheetOpen && (
          <div className="xl:hidden fixed inset-0 z-[98] flex flex-col">
            <div
              className="absolute inset-0 bg-[var(--color-background)]/60 backdrop-blur-md"
              onClick={() => setMoreSheetOpen(false)}
            />
            <div className="relative w-full max-w-[320px] h-full bg-[var(--color-background)] border-l border-[var(--color-border)] flex flex-col ml-auto">
              <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--color-border)] shrink-0">
                <span className="text-[10px] font-bold tracking-widest text-[var(--color-accent)]">
                  MORE
                </span>
                <button
                  onClick={() => setMoreSheetOpen(false)}
                  className="icon-btn"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-4">
                {Object.entries(groupedRoutes).map(([category, items]) => (
                  <div key={category}>
                    <h3 className="px-3 py-1 text-[9px] font-bold tracking-widest text-[var(--color-muted-foreground)] uppercase">
                      {CATEGORY_LABELS[
                        category as keyof typeof CATEGORY_LABELS
                      ] || category.toUpperCase()}
                    </h3>
                    <div className="space-y-1">{items.map(drawerItem)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── NAV DRAWER — mobile full-screen overlay ── */}
        {navOpen && (
          <div className="md:hidden fixed inset-0 z-[95] flex flex-col">
            <div
              className="absolute inset-0 bg-[var(--color-background)]/60 backdrop-blur-md"
              onClick={() => setNavOpen(false)}
            />
            <div className="relative w-full max-w-[90vw] h-full bg-[var(--color-background)] border-r border-[var(--color-border)] flex flex-col">
              <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--color-border)] shrink-0">
                <div className="flex items-center gap-2">
                  <Play className="w-5 h-5 text-[var(--color-accent)]" />
                  <span className="font-black tracking-widest text-[var(--color-accent)] text-[11px]">
                    VOLT v5
                  </span>
                </div>
                <button
                  onClick={() => setNavOpen(false)}
                  className="icon-btn hover:bg-[var(--color-accent-soft)]"
                  aria-label="Close navigation"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-4">
                {Object.entries(groupedRoutes).map(([category, items]) => (
                  <div key={category}>
                    <h3 className="px-3 py-1 text-[9px] font-bold tracking-widest text-[var(--color-muted-foreground)] uppercase">
                      {CATEGORY_LABELS[
                        category as keyof typeof CATEGORY_LABELS
                      ] || category.toUpperCase()}
                    </h3>
                    <div className="space-y-1">{items.map(drawerItem)}</div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-[var(--color-border)]">
                <ThemeToggle />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
