import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  FileText,
  Terminal,
  Zap,
  Bot,
  GitBranch,
  Shield,
  History,
  Settings,
  Server,
  Info,
  Wrench,
  Play,
  Sparkles,
  Users,
  GitPullRequest,
  FolderOpen,
  Code,
  Bug,
  BookOpen,
  Key,
  Globe,
  Download,
  Upload,
  RefreshCw,
  ChevronRight,
  Keyboard,
  Command as CommandIcon,
  Activity,
  Database,
  Layers,
  Network,
  Eye,
  Edit,
  Copy,
  Trash2,
  RotateCcw,
  Maximize2,
  Minimize2,
  Menu,
  X,
} from "lucide-react";
import { Panel } from "./ui/Panel";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Card } from "./ui/Card";
import { useVolt } from "../context/VoltContext";

interface CommandItem {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  category: string;
  shortcut?: string;
  action: () => void;
  keywords: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onCommand: (cmd: CommandItem) => void;
}

const CATEGORIES = {
  navigation: {
    label: "NAVIGATION",
    icon: Zap,
    color: "text-[var(--color-accent)]",
  },
  agent: { label: "AGENTS", icon: Bot, color: "text-[#A855F7]" },
  build: { label: "BUILD & DEPLOY", icon: Play, color: "text-[#22C55E]" },
  git: { label: "GIT & GITHUB", icon: GitBranch, color: "text-[#F97316]" },
  system: { label: "SYSTEM", icon: Server, color: "text-[#0EA5E9]" },
  workspace: { label: "WORKSPACE", icon: FolderOpen, color: "text-[#F59E0B]" },
  help: { label: "HELP & DOCS", icon: BookOpen, color: "text-[#64748B]" },
} as const;

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onCommand,
}) => {
  const { activeTab, setActiveTab, selectedModel } = useVolt();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const commands = useMemo((): CommandItem[] => {
    const baseCommands: CommandItem[] = [
      // Navigation
      {
        id: "nav.editor",
        label: "Editor",
        description: "Main code editor with AI assistance",
        icon: <Code className="w-4 h-4" />,
        category: "navigation",
        shortcut: "⌘1",
        action: () => setActiveTab("editor"),
        keywords: ["editor", "code", "write", "edit"],
      },
      {
        id: "nav.ide",
        label: "IDE Canvas",
        description: "Live preview, DOM inspector, device preview",
        icon: <Sparkles className="w-4 h-4" />,
        category: "navigation",
        shortcut: "⌘2",
        action: () => setActiveTab("ide"),
        keywords: ["ide", "canvas", "preview", "live"],
      },
      {
        id: "nav.swarm",
        label: "Agent Swarm",
        description: "Visual agent gallery, squad management",
        icon: <Bot className="w-4 h-4" />,
        category: "navigation",
        shortcut: "⌘3",
        action: () => setActiveTab("swarm"),
        keywords: ["swarm", "agents", "gallery", "squad"],
      },
      {
        id: "nav.meeting",
        label: "Agents",
        description: "Active squad, orchestration, task queue",
        icon: <Users className="w-4 h-4" />,
        category: "navigation",
        shortcut: "⌘4",
        action: () => setActiveTab("meeting"),
        keywords: ["meeting", "agents", "orchestration", "tasks"],
      },
      {
        id: "nav.sentinel",
        label: "Sentinel",
        description: "Security health, CVE scanner, auto-patch",
        icon: <Shield className="w-4 h-4" />,
        category: "navigation",
        shortcut: "⌘5",
        action: () => setActiveTab("sentinel"),
        keywords: ["sentinel", "security", "cve", "vulnerability"],
      },
      {
        id: "nav.pr",
        label: "PR Review",
        description: "AI-powered PR analysis, diff hunks",
        icon: <GitPullRequest className="w-4 h-4" />,
        category: "navigation",
        shortcut: "⌘6",
        action: () => setActiveTab("pr-review"),
        keywords: ["pr", "review", "pull request", "diff"],
      },
      {
        id: "nav.github",
        label: "GitHub",
        description: "Repository sync, issues, commits",
        icon: <GitBranch className="w-4 h-4" />,
        category: "navigation",
        shortcut: "⌘7",
        action: () => setActiveTab("github"),
        keywords: ["github", "git", "repo", "issues"],
      },
      {
        id: "nav.repoops",
        label: "Repo Ops",
        description: "CI/CD pipelines, deployments, logs",
        icon: <Wrench className="w-4 h-4" />,
        category: "navigation",
        shortcut: "⌘8",
        action: () => setActiveTab("repo-ops"),
        keywords: ["repo ops", "ci", "cd", "pipeline", "deploy"],
      },
      {
        id: "nav.history",
        label: "History",
        description: "Session history, search, restore",
        icon: <History className="w-4 h-4" />,
        category: "navigation",
        shortcut: "⌘9",
        action: () => setActiveTab("history"),
        keywords: ["history", "sessions", "past", "runs"],
      },
      {
        id: "nav.admin",
        label: "Admin",
        description: "System telemetry, model gateway, concurrency",
        icon: <Server className="w-4 h-4" />,
        category: "navigation",
        action: () => setActiveTab("admin"),
        keywords: ["admin", "telemetry", "gateway", "concurrency"],
      },
      {
        id: "nav.settings",
        label: "Settings",
        description: "API keys, models, theme, preferences",
        icon: <Settings className="w-4 h-4" />,
        category: "navigation",
        action: () => setActiveTab("settings"),
        keywords: ["settings", "config", "preferences", "keys"],
      },
      {
        id: "nav.about",
        label: "About",
        description: "Specs, changelog, comparison matrix",
        icon: <Info className="w-4 h-4" />,
        category: "navigation",
        action: () => setActiveTab("about"),
        keywords: ["about", "specs", "docs", "changelog"],
      },

      // Agent Commands
      {
        id: "agent.spawn",
        label: "Spawn New Agent",
        description: "Create specialized agent for task",
        icon: <Bot className="w-4 h-4" />,
        category: "agent",
        shortcut: "⌘⇧A",
        action: () => {
          /* spawn agent */
        },
        keywords: ["spawn", "create", "new", "agent"],
      },
      {
        id: "agent.squad",
        label: "Manage Squad",
        description: "Add, remove, mute agents in active squad",
        icon: <Users className="w-4 h-4" />,
        category: "agent",
        action: () => setActiveTab("meeting"),
        keywords: ["squad", "team", "manage", "mute"],
      },
      {
        id: "agent.orchestrate",
        label: "Start Orchestration",
        description: "Run multi-agent workflow on current code",
        icon: <Zap className="w-4 h-4" />,
        category: "agent",
        shortcut: "⌘⇧O",
        action: () => {
          /* trigger orchestration */
        },
        keywords: ["orchestrate", "workflow", "run", "multi-agent"],
      },
      {
        id: "agent.memory",
        label: "View Agent Memory",
        description: "Inspect shared memory graph",
        icon: <Bot className="w-4 h-4" />,
        category: "agent",
        action: () => {
          /* view memory */
        },
        keywords: ["memory", "graph", "shared", "context"],
      },
      {
        id: "agent.teach",
        label: "Teach Agent",
        description: "Train agent with custom patterns",
        icon: <BookOpen className="w-4 h-4" />,
        category: "agent",
        action: () => {
          /* teach mode */
        },
        keywords: ["teach", "train", "learn", "pattern"],
      },

      // Build & Deploy
      {
        id: "build.run",
        label: "Run Analysis",
        description: "Trigger AI analysis on current code",
        icon: <Play className="w-4 h-4" />,
        category: "build",
        shortcut: "⌘Enter",
        action: () => {
          /* run analysis */
        },
        keywords: ["run", "analyze", "scan", "check"],
      },
      {
        id: "build.preview",
        label: "Live Preview",
        description: "Open responsive device preview",
        icon: <Globe className="w-4 h-4" />,
        category: "build",
        shortcut: "⌘⇧P",
        action: () => setActiveTab("ide"),
        keywords: ["preview", "live", "device", "responsive"],
      },
      {
        id: "build.deploy",
        label: "Deploy to Edge",
        description: "Deploy current build to edge network",
        icon: <Upload className="w-4 h-4" />,
        category: "build",
        shortcut: "⌘⇧D",
        action: () => {
          /* deploy */
        },
        keywords: ["deploy", "edge", "publish", "release"],
      },
      {
        id: "build.sandbox",
        label: "Open Sandbox",
        description: "Launch isolated runtime environment",
        icon: <Terminal className="w-4 h-4" />,
        category: "build",
        shortcut: "⌘⇧S",
        action: () => {
          /* open sandbox */
        },
        keywords: ["sandbox", "runtime", "isolated", "environment"],
      },

      // Git Commands
      {
        id: "git.commit",
        label: "Commit Changes",
        description: "Stage and commit current changes",
        icon: <GitBranch className="w-4 h-4" />,
        category: "git",
        shortcut: "⌘⇧C",
        action: () => {
          /* commit */
        },
        keywords: ["commit", "stage", "save", "git"],
      },
      {
        id: "git.push",
        label: "Push to Remote",
        description: "Push committed changes to GitHub",
        icon: <Upload className="w-4 h-4" />,
        category: "git",
        shortcut: "⌘⇧U",
        action: () => {
          /* push */
        },
        keywords: ["push", "remote", "github", "sync"],
      },
      {
        id: "git.branch",
        label: "Switch Branch",
        description: "Create or switch git branch",
        icon: <GitBranch className="w-4 h-4" />,
        category: "git",
        shortcut: "⌘⇧B",
        action: () => {
          /* switch branch */
        },
        keywords: ["branch", "switch", "checkout", "git"],
      },
      {
        id: "git.pr",
        label: "Create PR",
        description: "Open pull request from current branch",
        icon: <GitPullRequest className="w-4 h-4" />,
        category: "git",
        action: () => {
          /* create PR */
        },
        keywords: ["pr", "pull request", "create", "review"],
      },
      {
        id: "git.history",
        label: "Git History",
        description: "View commit history and diffs",
        icon: <History className="w-4 h-4" />,
        category: "git",
        action: () => setActiveTab("history"),
        keywords: ["history", "commits", "log", "git"],
      },

      // System
      {
        id: "sys.health",
        label: "System Health",
        description: "View system status and telemetry",
        icon: <Activity className="w-4 h-4" />,
        category: "system",
        action: () => setActiveTab("admin"),
        keywords: ["health", "status", "telemetry", "system"],
      },
      {
        id: "sys.gateway",
        label: "Model Gateway",
        description: "View model status and routing",
        icon: <Server className="w-4 h-4" />,
        category: "system",
        action: () => setActiveTab("admin"),
        keywords: ["gateway", "model", "routing", "llm"],
      },
      {
        id: "sys.sentinel",
        label: "Sentinel Status",
        description: "Security watchdog status",
        icon: <Shield className="w-4 h-4" />,
        category: "system",
        action: () => setActiveTab("sentinel"),
        keywords: ["sentinel", "watchdog", "security"],
      },
      {
        id: "sys.concurrency",
        label: "Agent Concurrency",
        description: "Configure agent parallelism",
        icon: <Settings className="w-4 h-4" />,
        category: "system",
        action: () => setActiveTab("admin"),
        keywords: ["concurrency", "parallel", "agents", "limit"],
      },
      {
        id: "sys.maintenance",
        label: "Maintenance Mode",
        description: "Toggle system maintenance",
        icon: <Wrench className="w-4 h-4" />,
        category: "system",
        action: () => {
          /* toggle maintenance */
        },
        keywords: ["maintenance", "downtime", "pause", "system"],
      },

      // Workspace
      {
        id: "ws.checkpoint",
        label: "Create Checkpoint",
        description: "Snapshot current workspace state",
        icon: <Download className="w-4 h-4" />,
        category: "workspace",
        shortcut: "⌘⇧K",
        action: () => {
          /* create checkpoint */
        },
        keywords: ["checkpoint", "snapshot", "save", "backup"],
      },
      {
        id: "ws.restore",
        label: "Restore Checkpoint",
        description: "Rollback to previous checkpoint",
        icon: <Upload className="w-4 h-4" />,
        category: "workspace",
        action: () => {
          /* restore */
        },
        keywords: ["restore", "rollback", "recover", "checkpoint"],
      },
      {
        id: "ws.export",
        label: "Export Workspace",
        description: "Export sessions, todos, config as JSON",
        icon: <Download className="w-4 h-4" />,
        category: "workspace",
        action: () => {
          /* export */
        },
        keywords: ["export", "backup", "json", "workspace"],
      },
      {
        id: "ws.import",
        label: "Import Workspace",
        description: "Import workspace from JSON file",
        icon: <Upload className="w-4 h-4" />,
        category: "workspace",
        action: () => {
          /* import */
        },
        keywords: ["import", "restore", "json", "workspace"],
      },
      {
        id: "ws.clear",
        label: "Clear All Sessions",
        description: "Remove all session history",
        icon: <Trash2 className="w-4 h-4" />,
        category: "workspace",
        action: () => {
          /* clear */
        },
        keywords: ["clear", "reset", "sessions", "history"],
      },

      // Help
      {
        id: "help.shortcuts",
        label: "Keyboard Shortcuts",
        description: "View all keyboard shortcuts",
        icon: <Keyboard className="w-4 h-4" />,
        category: "help",
        shortcut: "⌘?",
        action: () => {
          /* show shortcuts */
        },
        keywords: ["shortcuts", "keys", "hotkeys", "help"],
      },
      {
        id: "help.specs",
        label: "Technical Specs",
        description: "Read technical specifications",
        icon: <BookOpen className="w-4 h-4" />,
        category: "help",
        action: () => setActiveTab("about"),
        keywords: ["specs", "specification", "technical", "docs"],
      },
      {
        id: "help.changelog",
        label: "Changelog",
        description: "View version history and updates",
        icon: <History className="w-4 h-4" />,
        category: "help",
        action: () => setActiveTab("about"),
        keywords: ["changelog", "updates", "versions", "releases"],
      },
      {
        id: "help.comparison",
        label: "Comparison Matrix",
        description: "Feature comparison with alternatives",
        icon: <GitPullRequest className="w-4 h-4" />,
        category: "help",
        action: () => setActiveTab("about"),
        keywords: ["comparison", "vs", "alternatives", "matrix"],
      },
    ];

    // Add dynamic commands based on state
    if (selectedModel) {
      baseCommands.push({
        id: `model.current`,
        label: `Current Model: ${selectedModel.name}`,
        description: `Provider: ${selectedModel.provider} · Context: ${selectedModel.ctx}`,
        icon: <Zap className="w-4 h-4" />,
        category: "system",
        action: () => {
          /* show model details */
        },
        keywords: ["model", "current", "provider", "context"],
      });
    }

    return baseCommands;
  }, [activeTab, setActiveTab, selectedModel]);

  // Filter commands based on query
  const filteredCommands = useMemo(() => {
    if (!query.trim()) return commands;

    const lowerQuery = query.toLowerCase();
    return commands
      .map((cmd) => {
        const matchScore = calculateMatchScore(cmd, lowerQuery);
        return { ...cmd, matchScore };
      })
      .filter((cmd) => cmd.matchScore > 0)
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [commands, query]);

  // Group by category
  const groupedCommands = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};
    filteredCommands.forEach((cmd) => {
      if (!groups[cmd.category]) groups[cmd.category] = [];
      groups[cmd.category].push(cmd);
    });
    return groups;
  }, [filteredCommands]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((prev) =>
            Math.min(prev + 1, getTotalCommands() - 1),
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - 1, 0));
          break;
        case "Enter":
          e.preventDefault();
          executeSelectedCommand();
          break;
        case "Escape":
          onClose();
          break;
        case "Tab":
          e.preventDefault();
          setSelectedIndex((prev) =>
            Math.min(prev + 1, getTotalCommands() - 1),
          );
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
    setSelectedIndex(0);
  }, [isOpen]);

  useEffect(() => {
    // Scroll selected item into view
    const item = listRef.current?.querySelector(
      `[data-index="${selectedIndex}"]`,
    );
    item?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  const getTotalCommands = () => {
    return Object.values(groupedCommands).flat().length;
  };

  const executeSelectedCommand = () => {
    let index = 0;
    for (const category of Object.keys(groupedCommands)) {
      const cmds = groupedCommands[category];
      if (selectedIndex < index + cmds.length) {
        const cmd = cmds[selectedIndex - index];
        onCommand(cmd);
        onClose();
        return;
      }
      index += cmds.length;
    }
  };

  const CategoryIcon = ({ category }: { category: string }) => {
    const cat = CATEGORIES[category as keyof typeof CATEGORIES];
    if (!cat) return null;
    const Icon = cat.icon;
    return <Icon className="w-4 h-4" style={{ color: cat.color }} />;
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-start justify-center pt-16 px-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="w-full max-w-3xl bg-[var(--color-card)] border border-[var(--color-border)] rounded-2xl shadow-[var(--shadow-xl)] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center gap-3 p-4 border-b border-[var(--color-border)]">
            <div className="flex items-center gap-2 bg-[var(--color-accent)]/10 text-[var(--color-accent)] px-3 py-1.5 rounded-lg">
              <CommandIcon className="w-4 h-4" />
              <span className="text-[10px] font-bold tracking-widest uppercase">
                COMMAND PALETTE
              </span>
            </div>
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-muted-foreground)]" />
              <Input
                ref={inputRef}
                placeholder="Type a command... (⌘K to open, ⌘? for shortcuts)"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                className="pl-10 min-h-[44px] bg-[var(--color-surface)] border-[var(--color-border)]"
              />
            </div>
            <div className="flex items-center gap-2 text-[var(--color-muted-foreground)]">
              <Keyboard className="w-4 h-4" />
              <span className="text-[10px] font-bold px-2 py-1 bg-[var(--color-muted)] rounded">
                ⌘K
              </span>
              <span className="text-[10px]">Open</span>
              <span className="w-px h-4 bg-[var(--color-border)] mx-1" />
              <span className="text-[10px] font-bold px-2 py-1 bg-[var(--color-muted)] rounded">
                ⌘?
              </span>
              <span className="text-[10px]">Shortcuts</span>
              <span className="w-px h-4 bg-[var(--color-border)] mx-1" />
              <span className="text-[10px] font-bold px-2 py-1 bg-[var(--color-muted)] rounded">
                Esc
              </span>
              <span className="text-[10px]">Close</span>
            </div>
          </div>

          {/* Results */}
          <AnimatePresence mode="popLayout">
            {filteredCommands.length > 0 ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="max-h-[60vh] overflow-y-auto"
                ref={listRef}
              >
                {Object.entries(groupedCommands).map(([category, cmds]) => (
                  <div
                    key={category}
                    className="border-t border-[var(--color-border)]"
                  >
                    <div className="flex items-center gap-2 px-4 py-2 bg-[var(--color-background)]/50">
                      <CategoryIcon category={category} />
                      <span
                        className={`text-[9px] font-bold tracking-widest uppercase ${CATEGORIES[category as keyof typeof CATEGORIES]?.color || "text-[var(--color-muted-foreground)]"}`}
                      >
                        {CATEGORIES[category as keyof typeof CATEGORIES]
                          ?.label || category.toUpperCase()}
                      </span>
                      <span className="text-[10px] text-[var(--color-muted-foreground)] ml-auto">
                        {cmds.length}
                      </span>
                    </div>
                    {cmds.map((cmd, i) => {
                      const globalIndex = getGlobalIndex(category, i);
                      const isSelected = globalIndex === selectedIndex;
                      return (
                        <motion.button
                          key={cmd.id}
                          data-index={globalIndex}
                          onClick={() => {
                            onCommand(cmd);
                            onClose();
                          }}
                          className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-all ${
                            isSelected
                              ? "bg-[var(--color-accent)]/10 border-l-2 border-[var(--color-accent)]"
                              : "hover:bg-[var(--color-background)]/50"
                          }`}
                          style={{ outline: "none" }}
                        >
                          <div
                            className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                              isSelected
                                ? "bg-[var(--color-accent)] text-black"
                                : "bg-[var(--color-muted)]/50 text-[var(--color-muted-foreground)]"
                            }`}
                          >
                            {cmd.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className={`font-semibold text-sm ${isSelected ? "text-[var(--color-accent)]" : "text-[var(--color-foreground)]"}`}
                              >
                                {cmd.label}
                              </span>
                              {cmd.shortcut && (
                                <span className="text-[9px] font-mono px-2 py-0.5 bg-[var(--color-muted)]/50 rounded text-[var(--color-muted-foreground)]">
                                  {cmd.shortcut}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[var(--color-muted-foreground)] truncate mt-0.5">
                              {cmd.description}
                            </p>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 text-[var(--color-muted-foreground)] ${isSelected ? "text-[var(--color-accent)]" : ""}`}
                          />
                        </motion.button>
                      );
                    })}
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-12 text-center"
              >
                <Search className="w-12 h-12 mx-auto text-[var(--color-muted-foreground)]/50 mb-3" />
                <p className="text-[var(--color-muted-foreground)]">
                  No commands match "{query}"
                </p>
                <p className="text-[11px] text-[var(--color-muted-foreground)]/60 mt-1">
                  Try different keywords or check spelling
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer Hint */}
          <div className="px-4 py-3 border-t border-[var(--color-border)] bg-[var(--color-background)]/50">
            <div className="flex items-center justify-between text-[10px] text-[var(--color-muted-foreground)]">
              <span>
                {filteredCommands.length} command
                {filteredCommands.length !== 1 ? "s" : ""} found
              </span>
              <span>↑↓ Navigate • ⏎ Execute • Esc Close</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

function calculateMatchScore(
  cmd: {
    label: string;
    description: string;
    keywords: string[];
    category: string;
  },
  query: string,
): number {
  const label = cmd.label.toLowerCase();
  const desc = cmd.description.toLowerCase();
  const keywords = cmd.keywords.join(" ").toLowerCase();
  const cat = cmd.category.toLowerCase();

  let score = 0;

  // Exact prefix match on label (highest priority)
  if (label.startsWith(query)) score += 100;
  // Label contains query
  else if (label.includes(query)) score += 50;
  // Description contains query
  else if (desc.includes(query)) score += 20;
  // Keywords match
  else if (keywords.includes(query)) score += 30;
  // Category match
  else if (cat.includes(query)) score += 10;
  // Fuzzy match (character sequence)
  else if (fuzzyMatch(label, query)) score += 5;

  return score;
}

function fuzzyMatch(str: string, query: string): boolean {
  let strIdx = 0;
  for (const char of query) {
    const idx = str.indexOf(char, strIdx);
    if (idx === -1) return false;
    strIdx = idx + 1;
  }
  return true;
}

function getGlobalIndex(category: string, localIndex: number): number {
  // This is a simplified version - in real implementation would need access to groupedCommands
  return localIndex; // Placeholder - actual implementation would calculate properly
}
