import React, { useState } from "react";
import {
  Bot,
  Code2,
  GitPullRequest,
  History,
  Info,
  Menu,
  MessageSquare,
  PanelTop,
  Settings,
  Shield,
  Wrench,
  Server,
  X,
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

const groups = [
  {
    label: "WORKSPACE",
    items: [
      { view: "editor", label: "Code editor", icon: Code2 },
      { view: "ide", label: "IDE canvas", icon: PanelTop },
      { view: "swarm", label: "Agent swarm", icon: Bot },
      { view: "meeting", label: "Agent meetings", icon: MessageSquare },
    ],
  },
  {
    label: "DEVELOPMENT",
    items: [
      { view: "sentinel", label: "Sentinel", icon: Shield },
      { view: "pr-review", label: "PR review", icon: GitPullRequest },
      { view: "github", label: "GitHub", icon: GitPullRequest },
      { view: "repo-ops", label: "Repo operations", icon: Wrench },
      { view: "history", label: "History", icon: History },
    ],
  },
  {
    label: "PREFERENCES",
    items: [
      { view: "admin", label: "Admin", icon: Server },
      { view: "settings", label: "Settings", icon: Settings },
      { view: "about", label: "About", icon: Info },
    ],
  },
];

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  content,
  currentView,
  setCurrentView,
  selectedModel,
}) => {
  const [navOpen, setNavOpen] = useState(false);
  const current = groups
    .flatMap((group) => group.items)
    .find((item) => item.view === currentView);
  const navigate = (view: string) => {
    setCurrentView(view);
    setNavOpen(false);
  };

  const navigation = (
    <>
      <div className="workspace-brand">
        <span className="brand-mark">
          <Zap size={19} fill="currentColor" />
        </span>
        <span>
          <strong>
            volt<span className="brand-dot">.</span>
          </strong>
          <small>CODE AI</small>
        </span>
        <button
          className="workspace-nav-close"
          onClick={() => setNavOpen(false)}
          aria-label="Close navigation"
        >
          <X size={20} />
        </button>
      </div>
      <div className="workspace-nav-scroll">
        {groups.map((group) => (
          <div className="workspace-nav-group" key={group.label}>
            <p>{group.label}</p>
            {group.items.map(({ view, label, icon: Icon }) => (
              <button
                key={view}
                data-view={view}
                onClick={() => navigate(view)}
                aria-current={currentView === view ? "page" : undefined}
                className={`workspace-nav-item ${currentView === view ? "is-active" : ""}`}
              >
                <Icon size={18} strokeWidth={1.7} />
                <span>{label}</span>
                {currentView === view && <span className="nav-active-dot" />}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="workspace-sidebar-bottom">
        <div className="workspace-status">
          <span className="status-light" />
          <span>Workspace ready</span>
          <span className="status-version">v5.0</span>
        </div>
        <div className="sidebar-theme">
          <span>Appearance</span>
          <ThemeToggle compact />
        </div>
      </div>
    </>
  );

  return (
    <div className="workspace-shell">
      <aside className="workspace-sidebar" aria-label="Main navigation">
        {navigation}
      </aside>
      {navOpen && (
        <div
          className="workspace-drawer-backdrop"
          onClick={() => setNavOpen(false)}
        >
          <aside
            className="workspace-drawer"
            aria-label="Main navigation"
            onClick={(event) => event.stopPropagation()}
          >
            {navigation}
          </aside>
        </div>
      )}
      <div className="workspace-main">
        <header className="workspace-topbar">
          <button
            className="workspace-menu"
            onClick={() => setNavOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
          <div className="workspace-breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>{current?.label ?? "Code editor"}</strong>
          </div>
          <div className="workspace-top-actions">
            {selectedModel && (
              <span className="workspace-model">
                <span className="status-light" />
                {selectedModel.name}
              </span>
            )}
            <ThemeToggle compact />
          </div>
        </header>
        <section
          className={`workspace-content ${currentView === "editor" ? "workspace-content-editor" : ""}`}
          aria-label={current?.label ?? "Workspace"}
        >
          {content}
        </section>
        <nav className="workspace-mobile-nav" aria-label="Quick navigation">
          {groups[0].items.map(({ view, label, icon: Icon }) => (
            <button
              key={view}
              onClick={() => navigate(view)}
              aria-current={currentView === view ? "page" : undefined}
              className={currentView === view ? "is-active" : ""}
            >
              <Icon size={19} />
              <span>
                {label === "Agent meetings"
                  ? "Meetings"
                  : label === "Code editor"
                    ? "Editor"
                    : label === "Agent swarm"
                      ? "Swarm"
                      : "Canvas"}
              </span>
            </button>
          ))}
          <button onClick={() => setNavOpen(true)}>
            <Menu size={19} />
            <span>More</span>
          </button>
        </nav>
      </div>
    </div>
  );
};
