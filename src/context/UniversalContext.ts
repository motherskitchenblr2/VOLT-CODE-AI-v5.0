/**
 * UNIVERSAL CONTEXT PROTOCOL — The Shared Understanding Bridge
 *
 * This is the thin line between AI and Human — made thick, rich, and real.
 * Every piece of context flows through here. No copy-paste. No loss. Ever.
 */

import { EventEmitter } from "eventemitter3";
import {
  ContextPacket,
  Position,
  Range,
  Viewport,
  FileMap,
  GitState,
  TerminalBuffer,
  Diagnostic,
  ArchitectureGraph,
  PatternLibrary,
  DecisionLedger,
  ConventionGraph,
  AgentState,
  Task,
} from "../agents/AgentSwarm";

// ============================================================================
// CONTEXT PROVIDERS — Each provides a slice of the universal context
// ============================================================================

export interface ContextProvider {
  id: string;
  name: string;
  priority: number; // Higher = more critical
  updateContext(context: ContextPacket): void;
  subscribe?(callback: (update: Partial<ContextPacket>) => void): () => void;
}

// ============================================================================
// UNIVERSAL CONTEXT MANAGER — The Central Nervous System
// ============================================================================

export class UniversalContextManager extends EventEmitter {
  private providers: Map<string, ContextProvider> = new Map();
  private currentContext: ContextPacket = this.getInitialContext();
  private updateInterval: NodeJS.Timeout | null = null;
  private subscribers: Set<(context: ContextPacket) => void> = new Set();
  private updateThrottle: NodeJS.Timeout | null = null;
  private lastEmit: number = 0;
  private emitThrottleMs: number = 50; // Max 20 updates/sec

  constructor() {
    super();
    this.registerCoreProviders();
    this.startAutoUpdate();
  }

  getProviders(): Map<string, ContextProvider> {
    return this.providers;
  }

  private getInitialContext(): ContextPacket {
    return {
      human: {
        cursor: { line: 0, column: 0, file: "" },
        selection: [],
        viewport: {
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        },
        intent: "explore",
        focus: "module",
        expertise: "expert",
      },
      workspace: {
        files: {},
        git: {
          branch: "main",
          status: "clean",
          ahead: 0,
          behind: 0,
          remotes: ["origin"],
        },
        terminal: {
          lines: [],
          cursor: { line: 0, column: 0, file: "" },
          history: [],
        },
        diagnostics: [],
        architecture: { nodes: [], edges: [] },
        activeTab: "editor",
      },
      agents: [],
      org: { patterns: {}, decisions: {}, conventions: {} },
    };
  }

  private registerCoreProviders(): void {
    // Register all core context providers
    this.registerProvider(new HumanContextProvider());
    this.registerProvider(new WorkspaceContextProvider());
    this.registerProvider(new GitContextProvider());
    this.registerProvider(new TerminalContextProvider());
    this.registerProvider(new DiagnosticsContextProvider());
    this.registerProvider(new ArchitectureContextProvider());
    this.registerProvider(new AgentContextProvider());
    this.registerProvider(new OrgKnowledgeProvider());
  }

  registerProvider(provider: ContextProvider): void {
    this.providers.set(provider.id, provider);
    console.log(
      `[UniversalContext] Registered provider: ${provider.name} (priority: ${provider.priority})`,
    );

    // Subscribe to provider updates if available
    if (provider.subscribe) {
      const unsubscribe = provider.subscribe((update) => {
        this.mergeUpdate(update);
      });
      // Store unsubscribe for cleanup
      (provider as any)._unsubscribe = unsubscribe;
    }
  }

  unregisterProvider(id: string): void {
    const provider = this.providers.get(id);
    if (provider && (provider as any)._unsubscribe) {
      (provider as any)._unsubscribe();
    }
    this.providers.delete(id);
  }

  private mergeUpdate(update: Partial<ContextPacket>): void {
    this.currentContext = this.deepMerge(this.currentContext, update);
    this.throttledEmit();
  }

  private deepMerge(
    target: ContextPacket,
    source: Partial<ContextPacket>,
  ): ContextPacket {
    const result: ContextPacket = { ...target };
    for (const key of Object.keys(source) as Array<keyof ContextPacket>) {
      const sourceValue = source[key];
      if (sourceValue !== undefined) {
        const targetValue = target[key];
        if (
          typeof sourceValue === "object" &&
          sourceValue !== null &&
          !Array.isArray(sourceValue)
        ) {
          if (
            targetValue &&
            typeof targetValue === "object" &&
            !Array.isArray(targetValue)
          ) {
            (result as any)[key] = this.deepMerge(
              targetValue as unknown as ContextPacket,
              sourceValue as unknown as Partial<ContextPacket>,
            );
          } else {
            (result as any)[key] = sourceValue;
          }
        } else {
          (result as any)[key] = sourceValue;
        }
      }
    }
    return result;
  }

  private throttledEmit(): void {
    const now = Date.now();
    if (now - this.lastEmit < this.emitThrottleMs) {
      if (!this.updateThrottle) {
        this.updateThrottle = setTimeout(() => {
          this.updateThrottle = null;
          this.lastEmit = Date.now();
          this.emitContext();
        }, this.emitThrottleMs);
      }
    } else {
      this.lastEmit = now;
      this.emitContext();
    }
  }

  private emitContext(): void {
    this.emit("contextUpdate", this.currentContext);
    this.subscribers.forEach((cb) => cb(this.currentContext));
  }

  // ============================================================================
  // PUBLIC API
  // ============================================================================

  getContext(): ContextPacket {
    return this.currentContext;
  }

  subscribe(callback: (context: ContextPacket) => void): () => void {
    this.subscribers.add(callback);
    // Immediately call with current context
    callback(this.currentContext);
    return () => this.subscribers.delete(callback);
  }

  // Human intent updates (called from UI)
  updateHumanCursor(cursor: Position): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      human: { ...this.currentContext.human, cursor },
    });
    this.throttledEmit();
  }

  updateHumanSelection(selection: Range[]): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      human: { ...this.currentContext.human, selection },
    });
    this.throttledEmit();
  }

  updateHumanViewport(viewport: Viewport): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      human: { ...this.currentContext.human, viewport },
    });
    this.throttledEmit();
  }

  updateHumanIntent(intent: ContextPacket["human"]["intent"]): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      human: { ...this.currentContext.human, intent },
    });
    this.throttledEmit();
  }

  updateHumanFocus(focus: ContextPacket["human"]["focus"]): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      human: { ...this.currentContext.human, focus },
    });
    this.throttledEmit();
  }

  // Workspace updates
  updateFile(filePath: string, content: string, language?: string): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      workspace: {
        ...this.currentContext.workspace,
        files: {
          ...this.currentContext.workspace.files,
          [filePath]: {
            content,
            language: language || this.detectLanguage(filePath),
          },
        },
      },
    });
    this.throttledEmit();
  }

  removeFile(filePath: string): void {
    const files = { ...this.currentContext.workspace.files };
    delete files[filePath];
    this.currentContext = this.deepMerge(this.currentContext, {
      workspace: { ...this.currentContext.workspace, files },
    });
    this.throttledEmit();
  }

  updateActiveTab(tab: string): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      workspace: { ...this.currentContext.workspace, activeTab: tab },
    });
    this.throttledEmit();
  }

  // Git updates
  updateGitState(git: Partial<GitState>): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      workspace: {
        ...this.currentContext.workspace,
        git: { ...this.currentContext.workspace.git, ...git },
      },
    });
    this.throttledEmit();
  }

  // Terminal updates
  updateTerminal(buffer: Partial<TerminalBuffer>): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      workspace: {
        ...this.currentContext.workspace,
        terminal: { ...this.currentContext.workspace.terminal, ...buffer },
      },
    });
    this.throttledEmit();
  }

  // Diagnostics
  updateDiagnostics(diagnostics: Diagnostic[]): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      workspace: { ...this.currentContext.workspace, diagnostics },
    });
    this.throttledEmit();
  }

  // Architecture
  updateArchitecture(arch: ArchitectureGraph): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      workspace: { ...this.currentContext.workspace, architecture: arch },
    });
    this.throttledEmit();
  }

  // Agent updates
  updateAgents(agents: AgentState[]): void {
    this.currentContext = this.deepMerge(this.currentContext, { agents });
    this.throttledEmit();
  }

  // Organizational knowledge
  updatePatterns(patterns: PatternLibrary): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      org: { ...this.currentContext.org, patterns },
    });
    this.throttledEmit();
  }

  updateDecisions(decisions: DecisionLedger): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      org: { ...this.currentContext.org, decisions },
    });
    this.throttledEmit();
  }

  updateConventions(conventions: ConventionGraph): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      org: { ...this.currentContext.org, conventions },
    });
    this.throttledEmit();
  }

  // Task updates
  updateCurrentTask(task: Task | undefined): void {
    this.currentContext = this.deepMerge(this.currentContext, {
      currentTask: task,
    } as Partial<ContextPacket>);
    this.throttledEmit();
  }

  // Utility
  private detectLanguage(filePath: string): string {
    const ext = filePath.split(".").pop()?.toLowerCase();
    const map: Record<string, string> = {
      ts: "typescript",
      tsx: "typescript",
      js: "javascript",
      jsx: "javascript",
      py: "python",
      rs: "rust",
      go: "go",
      java: "java",
      kt: "kotlin",
      cs: "csharp",
      cpp: "cpp",
      cc: "cpp",
      c: "c",
      h: "c",
      hpp: "cpp",
      rb: "ruby",
      php: "php",
      swift: "swift",
      scala: "scala",
      clj: "clojure",
      dart: "dart",
      html: "html",
      css: "css",
      scss: "scss",
      sass: "sass",
      json: "json",
      yaml: "yaml",
      yml: "yaml",
      toml: "toml",
      ini: "ini",
      cfg: "ini",
      md: "markdown",
      txt: "text",
      sh: "bash",
      bash: "bash",
      zsh: "bash",
      sql: "sql",
      graphql: "graphql",
      dockerfile: "dockerfile",
      tf: "terraform",
    };
    return ext ? map[ext] || "text" : "text";
  }

  startAutoUpdate(): void {
    // Periodic full context rebuild from providers
    setInterval(async () => {
      await this.rebuildFromProviders();
    }, 5000); // Every 5 seconds
  }

  private rebuildFromProviders(): void {
    // Start with current context as base
    const newContext = { ...this.currentContext };

    // Sort providers by priority (highest first)
    const sortedProviders = Array.from(this.providers.values()).sort(
      (a, b) => b.priority - a.priority,
    );

    for (const provider of sortedProviders) {
      try {
        provider.updateContext(newContext);
      } catch (error) {
        console.error(
          `[UniversalContext] Provider ${provider.name} failed:`,
          error,
        );
      }
    }

    this.currentContext = newContext;
    this.emitContext();
  }
}

// ============================================================================
// CORE PROVIDERS
// ============================================================================

class HumanContextProvider implements ContextProvider {
  id = "human";
  name = "Human Context";
  priority = 100; // Highest - human intent is paramount

  private cursor: Position = { line: 0, column: 0, file: "" };
  private selection: Range[] = [];
  private viewport: Viewport = { top: 0, left: 0, width: 0, height: 0 };
  private intent: ContextPacket["human"]["intent"] = "explore";
  private focus: ContextPacket["human"]["focus"] = "module";
  private expertise: ContextPacket["human"]["expertise"] = "expert";

  // Public setters (called from UI event handlers)
  setCursor(cursor: Position): void {
    this.cursor = cursor;
  }
  setSelection(selection: Range[]): void {
    this.selection = selection;
  }
  setViewport(viewport: Viewport): void {
    this.viewport = viewport;
  }
  setIntent(intent: ContextPacket["human"]["intent"]): void {
    this.intent = intent;
  }
  setFocus(focus: ContextPacket["human"]["focus"]): void {
    this.focus = focus;
  }
  setExpertise(expertise: ContextPacket["human"]["expertise"]): void {
    this.expertise = expertise;
  }

  subscribe(callback: (update: Partial<ContextPacket>) => void): () => void {
    // Poll for changes (in real impl, would use events)
    const interval = setInterval(() => {
      callback(this.getUpdate());
    }, 100); // 10Hz
    return () => clearInterval(interval);
  }

  getUpdate(): Partial<ContextPacket> {
    return {
      human: {
        cursor: this.cursor,
        selection: this.selection,
        viewport: this.viewport,
        intent: this.intent,
        focus: this.focus,
        expertise: this.expertise,
      },
    };
  }

  updateContext(context: ContextPacket): void {
    context.human = {
      cursor: this.cursor,
      selection: this.selection,
      viewport: this.viewport,
      intent: this.intent,
      focus: this.focus,
      expertise: this.expertise,
    };
  }
}

class WorkspaceContextProvider implements ContextProvider {
  id = "workspace";
  name = "Workspace Files";
  priority = 90;

  private files: FileMap = {};
  private activeTab: string = "editor";

  setFiles(files: FileMap): void {
    this.files = files;
  }
  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }
  updateFile(path: string, content: string, language: string): void {
    this.files[path] = { content, language };
  }
  removeFile(path: string): void {
    delete this.files[path];
  }

  updateContext(context: ContextPacket): void {
    context.workspace.files = this.files;
    context.workspace.activeTab = this.activeTab;
  }
}

class GitContextProvider implements ContextProvider {
  id = "git";
  name = "Git State";
  priority = 80;

  private gitState: GitState = {
    branch: "main",
    status: "clean",
    ahead: 0,
    behind: 0,
    remotes: ["origin"],
  };

  updateGitState(state: Partial<GitState>): void {
    this.gitState = { ...this.gitState, ...state };
  }

  updateContext(context: ContextPacket): void {
    context.workspace.git = this.gitState;
  }
}

class TerminalContextProvider implements ContextProvider {
  id = "terminal";
  name = "Terminal";
  priority = 70;

  private buffer: TerminalBuffer = {
    lines: [],
    cursor: { line: 0, column: 0, file: "" },
    history: [],
  };

  appendLine(line: string): void {
    this.buffer.lines.push(line);
    if (this.buffer.lines.length > 10000) {
      this.buffer.lines = this.buffer.lines.slice(-5000);
    }
  }

  setCursor(cursor: Position): void {
    this.buffer.cursor = cursor;
  }

  updateContext(context: ContextPacket): void {
    context.workspace.terminal = this.buffer;
  }
}

class DiagnosticsContextProvider implements ContextProvider {
  id = "diagnostics";
  name = "Diagnostics";
  priority = 60;

  private diagnostics: Diagnostic[] = [];

  setDiagnostics(diagnostics: Diagnostic[]): void {
    this.diagnostics = diagnostics;
  }

  addDiagnostic(diagnostic: Diagnostic): void {
    this.diagnostics.push(diagnostic);
  }

  clearDiagnostics(file?: string): void {
    if (file) {
      this.diagnostics = this.diagnostics.filter((d) => d.file !== file);
    } else {
      this.diagnostics = [];
    }
  }

  updateContext(context: ContextPacket): void {
    context.workspace.diagnostics = this.diagnostics;
  }
}

class ArchitectureContextProvider implements ContextProvider {
  id = "architecture";
  name = "Architecture Graph";
  priority = 50;

  private architecture: ArchitectureGraph = { nodes: [], edges: [] };

  setArchitecture(arch: ArchitectureGraph): void {
    this.architecture = arch;
  }

  updateContext(context: ContextPacket): void {
    context.workspace.architecture = this.architecture;
  }
}

class AgentContextProvider implements ContextProvider {
  id = "agents";
  name = "Agent States";
  priority = 40;

  private agents: AgentState[] = [];

  setAgents(agents: AgentState[]): void {
    this.agents = agents;
  }

  updateContext(context: ContextPacket): void {
    context.agents = this.agents;
  }
}

class OrgKnowledgeProvider implements ContextProvider {
  id = "org-knowledge";
  name = "Organizational Knowledge";
  priority = 30;

  private patterns: PatternLibrary = {};
  private decisions: DecisionLedger = {};
  private conventions: ConventionGraph = {};

  setPatterns(patterns: PatternLibrary): void {
    this.patterns = patterns;
  }
  setDecisions(decisions: DecisionLedger): void {
    this.decisions = decisions;
  }
  setConventions(conventions: ConventionGraph): void {
    this.conventions = conventions;
  }

  updateContext(context: ContextPacket): void {
    context.org = {
      patterns: this.patterns,
      decisions: this.decisions,
      conventions: this.conventions,
    };
  }
}

// ============================================================================
// REACT HOOK FOR COMPONENTS
// ============================================================================

import { useEffect, useState, useCallback, useRef } from "react";

export function useUniversalContext(): [
  ContextPacket,
  UniversalContextManager,
] {
  const [context, setContext] = useState<ContextPacket>(() =>
    universalContextManager.getContext(),
  );
  const managerRef = useRef(universalContextManager);

  useEffect(() => {
    const unsubscribe = universalContextManager.subscribe(setContext);
    return unsubscribe;
  }, []);

  const updateHumanCursor = useCallback((cursor: Position) => {
    universalContextManager.updateHumanCursor(cursor);
  }, []);

  const updateHumanSelection = useCallback((selection: Range[]) => {
    universalContextManager.updateHumanSelection(selection);
  }, []);

  const updateHumanViewport = useCallback((viewport: Viewport) => {
    universalContextManager.updateHumanViewport(viewport);
  }, []);

  const updateHumanIntent = useCallback(
    (intent: ContextPacket["human"]["intent"]) => {
      universalContextManager.updateHumanIntent(intent);
    },
    [],
  );

  const updateHumanFocus = useCallback(
    (focus: ContextPacket["human"]["focus"]) => {
      universalContextManager.updateHumanFocus(focus);
    },
    [],
  );

  const updateFile = useCallback(
    (filePath: string, content: string, language?: string) => {
      universalContextManager.updateFile(filePath, content, language);
    },
    [],
  );

  const removeFile = useCallback((filePath: string) => {
    universalContextManager.removeFile(filePath);
  }, []);

  const updateActiveTab = useCallback((tab: string) => {
    universalContextManager.updateActiveTab(tab);
  }, []);

  const updateGitState = useCallback((state: Partial<GitState>) => {
    universalContextManager.updateGitState(state);
  }, []);

  const appendTerminalLine = useCallback((line: string) => {
    const provider = universalContextManager
      .getProviders()
      .get("terminal") as TerminalContextProvider;
    provider.appendLine(line);
  }, []);

  const setTerminalCursor = useCallback((cursor: Position) => {
    const provider = universalContextManager
      .getProviders()
      .get("terminal") as TerminalContextProvider;
    provider.setCursor(cursor);
  }, []);

  const setDiagnostics = useCallback((diagnostics: Diagnostic[]) => {
    const provider = universalContextManager
      .getProviders()
      .get("diagnostics") as DiagnosticsContextProvider;
    provider.setDiagnostics(diagnostics);
  }, []);

  const addDiagnostic = useCallback((diagnostic: Diagnostic) => {
    const provider = universalContextManager
      .getProviders()
      .get("diagnostics") as DiagnosticsContextProvider;
    provider.addDiagnostic(diagnostic);
  }, []);

  const clearDiagnostics = useCallback((file?: string) => {
    const provider = universalContextManager
      .getProviders()
      .get("diagnostics") as DiagnosticsContextProvider;
    provider.clearDiagnostics(file);
  }, []);

  const setArchitecture = useCallback((arch: ArchitectureGraph) => {
    const provider = universalContextManager
      .getProviders()
      .get("architecture") as ArchitectureContextProvider;
    provider.setArchitecture(arch);
  }, []);

  const setAgents = useCallback((agents: AgentState[]) => {
    const provider = universalContextManager
      .getProviders()
      .get("agents") as AgentContextProvider;
    provider.setAgents(agents);
  }, []);

  const setPatterns = useCallback((patterns: PatternLibrary) => {
    const provider = universalContextManager
      .getProviders()
      .get("org-knowledge") as OrgKnowledgeProvider;
    provider.setPatterns(patterns);
  }, []);

  const setDecisions = useCallback((decisions: DecisionLedger) => {
    const provider = universalContextManager
      .getProviders()
      .get("org-knowledge") as OrgKnowledgeProvider;
    provider.setDecisions(decisions);
  }, []);

  const setConventions = useCallback((conventions: ConventionGraph) => {
    const provider = universalContextManager
      .getProviders()
      .get("org-knowledge") as OrgKnowledgeProvider;
    provider.setConventions(conventions);
  }, []);

  return [universalContextManager.getContext(), universalContextManager];
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

export const universalContextManager = new UniversalContextManager();

// Auto-save context to localStorage for persistence
setInterval(() => {
  try {
    const context = universalContextManager.getContext();
    // Save only serializable parts
    const serializable = {
      human: context.human,
      workspace: {
        files: context.workspace.files,
        activeTab: context.workspace.activeTab,
        git: context.workspace.git,
        terminal: context.workspace.terminal,
      },
      org: context.org,
    };
    localStorage.setItem(
      "volt_universal_context",
      JSON.stringify(serializable),
    );
  } catch (error) {
    console.error("[UniversalContext] Failed to save:", error);
  }
}, 10000); // Every 10 seconds

// Load on init
try {
  const saved = localStorage.getItem("volt_universal_context");
  if (saved) {
    const parsed = JSON.parse(saved);
    // Merge saved state into current context
    // Note: In real implementation, would need proper merge
  }
} catch (error) {
  console.error("[UniversalContext] Failed to load:", error);
}

export default universalContextManager;
