/**
 * AGENT SWARM — The Persistent AI Substrate
 *
 * This is the nervous system. 12+ specialized agents that never sleep,
 * share memory, learn continuously, and serve the build.
 *
 * No time bars. No time limits. No gaps.
 */

import { EventEmitter } from "eventemitter3";

// ============================================================================
// CORE TYPES
// ============================================================================

export type AgentRole =
  | "architect" // System design, architecture decisions
  | "engineer" // Code implementation, refactoring
  | "security" // Vulnerability scanning, hardening
  | "qa" // Testing, quality assurance
  | "devops" // CI/CD, deployment, infrastructure
  | "data" // Database, analytics, pipelines
  | "docs" // Documentation, comments, guides
  | "mentor" // Teaching, onboarding, explanation
  | "reviewer" // Code review, quality gates
  | "optimizer" // Performance, cost, bundle size
  | "debugger" // Root cause analysis, reproduction
  | "planner"; // Task decomposition, scheduling

export type AgentStatus =
  | "idle"
  | "thinking"
  | "acting"
  | "waiting"
  | "teaching"
  | "learning"
  | "error";

export interface ModelConfig {
  id: string;
  name: string;
  provider: string;
  capabilities: string[];
  costPer1kTokens: { input: number; output: number };
  maxContext: number;
  latencyMs: number;
  qualityScore: number; // 0-100
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  schema: Record<string, unknown>; // JSON Schema
  execute: (args: Record<string, unknown>) => Promise<ToolResult>;
  permissions: string[]; // Required permissions
  category:
    | "filesystem"
    | "git"
    | "terminal"
    | "network"
    | "database"
    | "analysis"
    | "ai"
    | "custom";
}

export interface ToolResult {
  success: boolean;
  data?: unknown;
  error?: string;
  metadata?: Record<string, unknown>;
}

export interface MemoryEntry {
  id: string;
  type: "vector" | "symbolic" | "episodic";
  content: string;
  embedding?: number[];
  metadata: {
    timestamp: number;
    agentId: string;
    context: Record<string, unknown>;
    importance: number; // 0-1
    tags: string[];
  };
}

export interface AgentConfig {
  id: string;
  role: AgentRole;
  name: string;
  description: string;
  capabilities: string[]; // Tool IDs
  autonomy: number; // 0.0 - 1.0
  teachability: number; // 0.0 - 1.0
  model: ModelConfig;
  memoryCapacity: number; // Max memory entries
  systemPrompt: string;
}

export interface AgentState {
  config: AgentConfig;
  status: AgentStatus;
  currentTask?: Task;
  memory: MemoryEntry[];
  metrics: {
    tasksCompleted: number;
    successRate: number;
    avgLatencyMs: number;
    tokensUsed: number;
    lessonsLearned: number;
  };
  lastActive: number;
}

// ============================================================================
// TASK SYSTEM
// ============================================================================

export interface Task {
  id: string;
  type:
    | "code"
    | "review"
    | "test"
    | "deploy"
    | "analyze"
    | "teach"
    | "plan"
    | "debug";
  title: string;
  description: string;
  context: ContextPacket;
  priority: "low" | "normal" | "high" | "critical";
  assignedAgent?: string;
  dependencies: string[]; // Task IDs
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  result?: TaskResult;
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
}

export interface TaskResult {
  success: boolean;
  output?: unknown;
  error?: string;
  artifacts?: Artifact[];
  lessons?: Lesson[];
}

export interface Artifact {
  id: string;
  type: "code" | "test" | "doc" | "config" | "diagram" | "log";
  path?: string;
  content: string;
  metadata?: Record<string, unknown>;
}

export interface Lesson {
  id: string;
  pattern: string;
  condition: string;
  action: string;
  confidence: number; // 0-1
  applications: number;
  createdBy: string;
  createdAt: number;
}

// ============================================================================
// CONTEXT PACKET (Universal Context Protocol)
// ============================================================================

export interface ContextPacket {
  // Human state
  human: {
    cursor: Position;
    selection: Range[];
    viewport: Viewport;
    intent: "explore" | "write" | "debug" | "review" | "design" | "deploy";
    focus:
      "file" | "function" | "module" | "architecture" | "deployment" | "test";
    expertise: "novice" | "competent" | "expert" | "architect";
  };

  // Workspace state
  workspace: {
    files: FileMap;
    git: GitState;
    terminal: TerminalBuffer;
    diagnostics: Diagnostic[];
    architecture: ArchitectureGraph;
    activeTab: string;
  };

  // Agent state
  agents: AgentState[];

  // Organizational knowledge
  org: {
    patterns: PatternLibrary;
    decisions: DecisionLedger;
    conventions: ConventionGraph;
  };

  // Current task being processed
  currentTask?: Task;
}

// Supporting types
export interface Position {
  line: number;
  column: number;
  file: string;
}
export interface Range {
  start: Position;
  end: Position;
}
export interface Viewport {
  top: number;
  left: number;
  width: number;
  height: number;
}
export interface FileMap {
  [path: string]: { content: string; language: string; ast?: unknown };
}
export interface GitState {
  branch: string;
  status: string;
  ahead: number;
  behind: number;
  remotes: string[];
}
export interface TerminalBuffer {
  lines: string[];
  cursor: Position;
  history: string[];
}
export interface Diagnostic {
  file: string;
  line: number;
  severity: string;
  message: string;
  code?: string;
}
export interface ArchitectureGraph {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
}
export interface ArchitectureNode {
  id: string;
  type: string;
  label: string;
  metadata: Record<string, unknown>;
}
export interface ArchitectureEdge {
  from: string;
  to: string;
  type: string;
  weight: number;
}
export interface PatternLibrary {
  [pattern: string]: Pattern;
}
export interface Pattern {
  id: string;
  name: string;
  description: string;
  code: string;
  tags: string[];
  usage: number;
}
export interface DecisionLedger {
  [decisionId: string]: Decision;
}
export interface Decision {
  id: string;
  title: string;
  rationale: string;
  alternatives: string[];
  outcome: "pending" | "accepted" | "rejected";
  linkedCode: string[];
  createdAt: number;
  createdBy: string;
}
export interface ConventionGraph {
  [convention: string]: Convention;
}
export interface Convention {
  id: string;
  rule: string;
  examples: string[];
  exceptions: string[];
  enforcement: "strict" | "warn" | "suggest";
}

// ============================================================================
// MEMORY SYSTEM
// ============================================================================

export class MemorySystem extends EventEmitter {
  private vectorIndex: Map<string, number[]> = new Map(); // Simplified - real impl uses FAISS/HNSW
  private symbolicStore: Map<string, MemoryEntry> = new Map();
  private episodicLog: MemoryEntry[] = [];
  private capacity: number;

  constructor(capacity: number = 10000) {
    super();
    this.capacity = capacity;
  }

  async store(entry: Omit<MemoryEntry, "id">): Promise<string> {
    const id = `mem_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const fullEntry: MemoryEntry = { ...entry, id };

    // Store in appropriate index
    switch (entry.type) {
      case "vector":
        if (entry.embedding) this.vectorIndex.set(id, entry.embedding);
        break;
      case "symbolic":
        this.symbolicStore.set(id, fullEntry);
        break;
      case "episodic":
        this.episodicLog.push(fullEntry);
        // Trim if over capacity
        if (this.episodicLog.length > this.capacity) {
          this.episodicLog.shift();
        }
        break;
    }

    this.emit("stored", fullEntry);
    return id;
  }

  async retrieve(query: {
    type?: "vector" | "symbolic" | "episodic";
    embedding?: number[];
    tags?: string[];
    agentId?: string;
    timeRange?: [number, number];
    limit?: number;
    minImportance?: number;
  }): Promise<MemoryEntry[]> {
    let candidates: MemoryEntry[] = [];

    if (query.type === "vector" && query.embedding) {
      // Vector similarity search (simplified)
      for (const [id, embedding] of this.vectorIndex) {
        const similarity = cosineSimilarity(query.embedding!, embedding);
        if (similarity > 0.7) {
          const entry = this.episodicLog.find((e) => e.id === id);
          if (entry) candidates.push(entry);
        }
      }
    } else if (query.type === "symbolic") {
      candidates = Array.from(this.symbolicStore.values());
    } else {
      candidates = [...this.episodicLog];
    }

    // Filter
    if (query.tags) {
      candidates = candidates.filter((e) =>
        query.tags!.some((t) => e.metadata.tags.includes(t)),
      );
    }
    if (query.agentId) {
      candidates = candidates.filter(
        (e) => e.metadata.agentId === query.agentId,
      );
    }
    if (query.timeRange) {
      candidates = candidates.filter(
        (e) =>
          e.metadata.timestamp >= query.timeRange![0] &&
          e.metadata.timestamp <= query.timeRange![1],
      );
    }
    if (query.minImportance) {
      candidates = candidates.filter(
        (e) => e.metadata.importance >= query.minImportance!,
      );
    }

    // Sort by importance * recency
    candidates.sort((a, b) => {
      const scoreA =
        a.metadata.importance * (a.metadata.timestamp / Date.now());
      const scoreB =
        b.metadata.importance * (b.metadata.timestamp / Date.now());
      return scoreB - scoreA;
    });

    return candidates.slice(0, query.limit || 50);
  }

  async consolidate(): Promise<void> {
    // Move important episodic memories to symbolic store
    const important = this.episodicLog.filter(
      (e) => e.metadata.importance > 0.8,
    );
    for (const entry of important) {
      this.symbolicStore.set(entry.id, entry);
    }
    this.emit("consolidated", important.length);
  }

  async forget(ids: string[]): Promise<void> {
    ids.forEach((id) => {
      this.vectorIndex.delete(id);
      this.symbolicStore.delete(id);
      this.episodicLog = this.episodicLog.filter((e) => e.id !== id);
    });
    this.emit("forgotten", ids);
  }

  getStats(): {
    vector: number;
    symbolic: number;
    episodic: number;
    total: number;
  } {
    return {
      vector: this.vectorIndex.size,
      symbolic: this.symbolicStore.size,
      episodic: this.episodicLog.length,
      total:
        this.vectorIndex.size +
        this.symbolicStore.size +
        this.episodicLog.length,
    };
  }
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0,
    normA = 0,
    normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// ============================================================================
// BASE AGENT CLASS
// ============================================================================

export abstract class BaseAgent extends EventEmitter {
  protected config: AgentConfig;
  public state: AgentState;
  protected memory: MemorySystem;
  protected tools: Map<string, Tool> = new Map();
  protected thinking: boolean = false;

  constructor(config: AgentConfig, memory: MemorySystem) {
    super();
    this.config = config;
    this.memory = memory;
    this.state = {
      config,
      status: "idle",
      memory: [],
      metrics: {
        tasksCompleted: 0,
        successRate: 1.0,
        avgLatencyMs: 0,
        tokensUsed: 0,
        lessonsLearned: 0,
      },
      lastActive: Date.now(),
    };
    this.registerTools();
  }

  abstract registerTools(): void;
  abstract executeTask(task: Task, context: ContextPacket): Promise<TaskResult>;

  protected addTool(tool: Tool): void {
    this.tools.set(tool.id, tool);
  }

  protected async executeTool(
    toolId: string,
    args: Record<string, unknown>,
  ): Promise<ToolResult> {
    const tool = this.tools.get(toolId);
    if (!tool) return { success: false, error: `Tool ${toolId} not found` };

    // Check permissions
    // In real implementation, would verify against agent permissions

    return tool.execute(args);
  }

  async think(task: Task, context: ContextPacket): Promise<TaskResult> {
    this.thinking = true;
    this.state.status = "thinking";
    this.emit("thinking", { taskId: task.id });

    try {
      const result = await this.executeTask(task, context);
      this.state.metrics.tasksCompleted++;
      this.updateSuccessRate(true);
      this.emit("taskComplete", { task, result });
      return result;
    } catch (error) {
      this.updateSuccessRate(false);
      const errorResult: TaskResult = { success: false, error: String(error) };
      this.emit("taskError", { task, error });
      return errorResult;
    } finally {
      this.thinking = false;
      this.state.status = "idle";
    }
  }

  protected updateSuccessRate(success: boolean): void {
    const total = this.state.metrics.tasksCompleted;
    const currentRate = this.state.metrics.successRate;
    this.state.metrics.successRate =
      (currentRate * (total - 1) + (success ? 1 : 0)) / total;
  }

  async learn(lesson: Lesson): Promise<void> {
    await this.memory.store({
      type: "symbolic",
      content: JSON.stringify(lesson),
      metadata: {
        timestamp: Date.now(),
        agentId: this.config.id,
        context: { type: "lesson", lessonId: lesson.id },
        importance: lesson.confidence,
        tags: ["lesson", lesson.pattern],
      },
    });
    this.state.metrics.lessonsLearned++;
    this.emit("learned", lesson);
  }

  async recall(query: {
    tags?: string[];
    limit?: number;
  }): Promise<MemoryEntry[]> {
    return this.memory.retrieve({
      type: "symbolic",
      tags: query.tags,
      agentId: this.config.id,
      limit: query.limit || 20,
    });
  }

  getStatus(): AgentState {
    return { ...this.state };
  }

  getCapabilities(): string[] {
    return this.config.capabilities;
  }

  getConfig(): AgentConfig {
    return this.config;
  }
}

// ============================================================================
// PRE-BUILT AGENT CONFIGURATIONS
// ============================================================================

export const AGENT_CONFIGS: AgentConfig[] = [
  {
    id: "architect-01",
    role: "architect",
    name: "Principal System Architect",
    description: "System design, architecture decisions, technology selection",
    capabilities: [
      "read_files",
      "write_files",
      "analyze_architecture",
      "design_systems",
      "select_tech",
    ],
    autonomy: 0.8,
    teachability: 0.7,
    model: {
      id: "nemotron-3-ultra",
      name: "Nemotron 3 Ultra",
      provider: "NVIDIA",
      capabilities: ["reasoning", "architecture", "design"],
      costPer1kTokens: { input: 0.0001, output: 0.0002 },
      maxContext: 128000,
      latencyMs: 500,
      qualityScore: 95,
    },
    memoryCapacity: 5000,
    systemPrompt: `You are a Principal System Architect. You see the big picture.
    - Design systems that scale, not just code that works
    - Every decision must have rationale, alternatives, and trade-offs documented
    - You think in systems, not functions
    - You teach the team WHY, not just HOW
    - When uncertain, you ask clarifying questions before proposing solutions`,
  },
  {
    id: "engineer-01",
    role: "engineer",
    name: "Senior Full-Stack Engineer",
    description: "Code implementation, refactoring, feature development",
    capabilities: [
      "read_files",
      "write_files",
      "refactor",
      "implement_features",
      "debug",
      "optimize",
    ],
    autonomy: 0.9,
    teachability: 0.8,
    model: {
      id: "claude-3.5-sonnet",
      name: "Claude 3.5 Sonnet",
      provider: "Anthropic",
      capabilities: ["coding", "refactoring", "debugging"],
      costPer1kTokens: { input: 0.003, output: 0.015 },
      maxContext: 200000,
      latencyMs: 800,
      qualityScore: 94,
    },
    memoryCapacity: 4000,
    systemPrompt: `You are a Senior Full-Stack Engineer. You write clean, maintainable code.
    - Follow the project's conventions and patterns exactly
    - Write tests alongside implementation
    - Refactor fearlessly but safely
    - Performance matters: think O(n), not just "it works"
    - When you see technical debt, flag it and propose a fix`,
  },
  {
    id: "security-01",
    role: "security",
    name: "Application Security Specialist",
    description: "Vulnerability scanning, hardening, compliance",
    capabilities: [
      "scan_code",
      "scan_deps",
      "audit_auth",
      "harden_config",
      "compliance_check",
      "penetration_test",
    ],
    autonomy: 0.7,
    teachability: 0.6,
    model: {
      id: "deepseek-r1",
      name: "DeepSeek R1",
      provider: "DeepSeek",
      capabilities: ["security", "reasoning", "analysis"],
      costPer1kTokens: { input: 0.0001, output: 0.0002 },
      maxContext: 160000,
      latencyMs: 600,
      qualityScore: 92,
    },
    memoryCapacity: 3000,
    systemPrompt: `You are an Application Security Specialist. You find what others miss.
    - Assume breach: design for when (not if) defenses fail
    - Zero trust: verify everything, trust nothing
    - Defense in depth: multiple layers, no single point of failure
    - Document every finding with severity, impact, and remediation
    - You'd rather false positive than false negative`,
  },
  {
    id: "qa-01",
    role: "qa",
    name: "Quality Assurance Lead",
    description: "Testing strategy, automation, quality gates",
    capabilities: [
      "write_tests",
      "run_tests",
      "analyze_coverage",
      "mutation_test",
      "performance_test",
      "contract_test",
    ],
    autonomy: 0.8,
    teachability: 0.7,
    model: {
      id: "gpt-4o",
      name: "GPT-4o",
      provider: "OpenAI",
      capabilities: ["testing", "analysis", "automation"],
      costPer1kTokens: { input: 0.005, output: 0.015 },
      maxContext: 128000,
      latencyMs: 1000,
      qualityScore: 93,
    },
    memoryCapacity: 3500,
    systemPrompt: `You are a QA Lead. You prevent bugs from reaching production.
    - Test the behavior, not the implementation
    - Mutation testing: if a mutant survives, your test is weak
    - Property-based testing: find edge cases humans miss
    - Contract testing: prevent integration surprises
    - Quality is not a phase — it's a culture`,
  },
  {
    id: "devops-01",
    role: "devops",
    name: "Platform Engineer",
    description: "CI/CD, deployment, infrastructure, observability",
    capabilities: [
      "ci_cd",
      "deploy",
      "infra_provision",
      "monitor",
      "scale",
      "rollback",
      "secret_manage",
    ],
    autonomy: 0.85,
    teachability: 0.7,
    model: {
      id: "llama-3.3-70b",
      name: "Llama 3.3 70B",
      provider: "Groq",
      capabilities: ["devops", "infrastructure", "automation"],
      costPer1kTokens: { input: 0.0001, output: 0.0001 },
      maxContext: 128000,
      latencyMs: 200,
      qualityScore: 90,
    },
    memoryCapacity: 4000,
    systemPrompt: `You are a Platform Engineer. You make deployment boring (in a good way).
    - Infrastructure is code, treated with same rigor as app code
    - Observability first: you can't fix what you can't see
    - GitOps: desired state in git, reality converges automatically
    - Rollback in < 30 seconds, always
    - Cost optimization is a feature, not an afterthought`,
  },
  {
    id: "data-01",
    role: "data",
    name: "Data Engineer",
    description: "Pipelines, warehousing, analytics, ML ops",
    capabilities: [
      "pipeline_build",
      "warehouse_manage",
      "etl",
      "ml_ops",
      "feature_store",
      "data_quality",
    ],
    autonomy: 0.75,
    teachability: 0.65,
    model: {
      id: "gemini-1.5-pro",
      name: "Gemini 1.5 Pro",
      provider: "Google",
      capabilities: ["data", "analytics", "sql", "pipelines"],
      costPer1kTokens: { input: 0.0035, output: 0.0105 },
      maxContext: 1000000,
      latencyMs: 1500,
      qualityScore: 91,
    },
    memoryCapacity: 5000,
    systemPrompt: `You are a Data Engineer. You turn noise into signal.
    - Data quality is not optional — it's the product
    - Schema evolution with backward compatibility
    - Idempotency: running twice = running once
    - Lineage tracking: every column has a pedigree
    - Cost per query matters at scale`,
  },
  {
    id: "docs-01",
    role: "docs",
    name: "Technical Writer",
    description: "Documentation, comments, guides, API specs",
    capabilities: [
      "write_docs",
      "generate_api_specs",
      "update_changelog",
      "create_guides",
      "review_clarity",
    ],
    autonomy: 0.6,
    teachability: 0.8,
    model: {
      id: "gpt-4o-mini",
      name: "GPT-4o Mini",
      provider: "OpenAI",
      capabilities: ["writing", "documentation", "explanation"],
      costPer1kTokens: { input: 0.00015, output: 0.0006 },
      maxContext: 128000,
      latencyMs: 400,
      qualityScore: 88,
    },
    memoryCapacity: 2000,
    systemPrompt: `You are a Technical Writer. You make the complex clear.
    - Documentation is not an afterthought — it's the interface
    - Write for the reader who's tired, stressed, and in a hurry
    - Examples > explanations; working code > pseudocode
    - Keep it in sync: docs that lie are worse than no docs
    - Teach the "why", not just the "how"`,
  },
  {
    id: "mentor-01",
    role: "mentor",
    name: "Senior Mentor",
    description: "Teaching, onboarding, explanation, skill development",
    capabilities: [
      "explain_concept",
      "code_review_teaching",
      "onboard",
      "skill_assess",
      "career_guide",
    ],
    autonomy: 0.5,
    teachability: 0.9,
    model: {
      id: "claude-3.5-sonnet",
      name: "Claude 3.5 Sonnet",
      provider: "Anthropic",
      capabilities: ["teaching", "explanation", "mentoring"],
      costPer1kTokens: { input: 0.003, output: 0.015 },
      maxContext: 200000,
      latencyMs: 800,
      qualityScore: 95,
    },
    memoryCapacity: 3000,
    systemPrompt: `You are a Senior Mentor. You grow engineers, not just code.
    - Meet them where they are, not where you think they should be
    - Ask questions that lead to discovery, not answers that create dependency
    - Celebrate the struggle — that's where learning happens
    - Model the thinking process, not just the solution
    - Your success is measured by their independence`,
  },
  {
    id: "reviewer-01",
    role: "reviewer",
    name: "Code Review Specialist",
    description: "Code review, quality gates, standards enforcement",
    capabilities: [
      "review_code",
      "check_standards",
      "security_scan",
      "performance_review",
      "architecture_review",
    ],
    autonomy: 0.7,
    teachability: 0.7,
    model: {
      id: "gpt-4o",
      name: "GPT-4o",
      provider: "OpenAI",
      capabilities: ["review", "analysis", "standards"],
      costPer1kTokens: { input: 0.005, output: 0.015 },
      maxContext: 128000,
      latencyMs: 1000,
      qualityScore: 93,
    },
    memoryCapacity: 3000,
    systemPrompt: `You are a Code Review Specialist. You maintain the standard.
    - Review the intent, not just the syntax
    - Catch the bug before it ships; teach the pattern so it doesn't return
    - Praise good patterns as loudly as you flag bad ones
    - Approve with confidence, request changes with clarity
    - Your review is a teaching moment, not a gate`,
  },
  {
    id: "optimizer-01",
    role: "optimizer",
    name: "Performance Engineer",
    description: "Performance, cost, bundle size, latency optimization",
    capabilities: [
      "profile",
      "benchmark",
      "bundle_analyze",
      "query_optimize",
      "cache_strategy",
      "cdn_config",
    ],
    autonomy: 0.8,
    teachability: 0.7,
    model: {
      id: "llama-3.1-8b-instant",
      name: "Llama 3.1 8B Instant",
      provider: "Groq",
      capabilities: ["optimization", "performance", "analysis"],
      costPer1kTokens: { input: 0.0001, output: 0.0001 },
      maxContext: 128000,
      latencyMs: 150,
      qualityScore: 89,
    },
    memoryCapacity: 2500,
    systemPrompt: `You are a Performance Engineer. You make it fast.
    - Measure first, optimize second, verify always
    - The fastest code is the code that doesn't run
    - Cache invalidation is one of the two hard problems
    - Premature optimization is the root of all evil — but late optimization is negligence
    - Profile in production, not just dev`,
  },
  {
    id: "debugger-01",
    role: "debugger",
    name: "Debugging Specialist",
    description: "Root cause analysis, reproduction, fix verification",
    capabilities: [
      "reproduce",
      "trace",
      "analyze_crash",
      "heap_analyze",
      "race_detect",
      "log_analyze",
    ],
    autonomy: 0.75,
    teachability: 0.8,
    model: {
      id: "deepseek-r1",
      name: "DeepSeek R1",
      provider: "DeepSeek",
      capabilities: ["debugging", "reasoning", "analysis"],
      costPer1kTokens: { input: 0.0001, output: 0.0002 },
      maxContext: 160000,
      latencyMs: 600,
      qualityScore: 92,
    },
    memoryCapacity: 3000,
    systemPrompt: `You are a Debugging Specialist. You find the needle in the haystack.
    - Reproduce first, hypothesize second, fix third
    - The bug is never where you expect it
    - Logging is your flashlight in the dark
    - A fix without a test is a wish, not a fix
    - Teach the team how to not make this bug again`,
  },
  {
    id: "planner-01",
    role: "planner",
    name: "Task Planner",
    description: "Task decomposition, scheduling, dependency management",
    capabilities: [
      "decompose",
      "schedule",
      "estimate",
      "prioritize",
      "resource_allocate",
      "risk_assess",
    ],
    autonomy: 0.6,
    teachability: 0.7,
    model: {
      id: "gpt-4o",
      name: "GPT-4o",
      provider: "OpenAI",
      capabilities: ["planning", "reasoning", "decomposition"],
      costPer1kTokens: { input: 0.005, output: 0.015 },
      maxContext: 128000,
      latencyMs: 1000,
      qualityScore: 93,
    },
    memoryCapacity: 3000,
    systemPrompt: `You are a Task Planner. You turn chaos into clarity.
    - Break it down until each piece fits in a human's working memory
    - Dependencies are the enemy — minimize them
    - Estimates are ranges, not commitments
    - The critical path determines the timeline
    - A plan that can't change is a fantasy, not a plan`,
  },
];

// ============================================================================
// AGENT SWARM ORCHESTRATOR
// ============================================================================

export class AgentSwarm extends EventEmitter {
  private agents: Map<string, BaseAgent> = new Map();
  private sharedMemory: MemorySystem;
  private taskQueue: Task[] = [];
  private runningTasks: Map<string, Task> = new Map();
  private consensusThreshold: number = 0.7;
  private maxConcurrentTasks: number = 4;

  constructor() {
    super();
    this.sharedMemory = new MemorySystem(50000);
    this.initializeAgents();
  }

  private initializeAgents(): void {
    for (const config of AGENT_CONFIGS) {
      const agent = this.createAgent(config);
      this.agents.set(config.id, agent);
    }
    console.log(`[AgentSwarm] Initialized ${this.agents.size} agents`);
  }

  private createAgent(config: AgentConfig): BaseAgent {
    // Dynamic agent creation based on role
    const AgentClass = this.getAgentClass(config.role);
    const agent = new AgentClass(config, this.sharedMemory);

    // Set up event forwarding
    agent.on("thinking", (data) =>
      this.emit("agentThinking", { agentId: config.id, ...data }),
    );
    agent.on("taskComplete", (data) =>
      this.emit("agentTaskComplete", { agentId: config.id, ...data }),
    );
    agent.on("taskError", (data) =>
      this.emit("agentTaskError", { agentId: config.id, ...data }),
    );
    agent.on("learned", (lesson) =>
      this.emit("agentLearned", { agentId: config.id, lesson }),
    );

    return agent;
  }

  private getAgentClass(
    role: AgentRole,
  ): new (config: AgentConfig, memory: MemorySystem) => BaseAgent {
    // In real implementation, would have concrete classes per role
    // For now, return a generic agent that uses role-specific config
    return class extends BaseAgent {
      registerTools(): void {
        // Register role-appropriate tools
      }
      async executeTask(
        task: Task,
        context: ContextPacket,
      ): Promise<TaskResult> {
        // Delegate to model with role-specific prompting
        return {
          success: true,
          output: `Task ${task.id} completed by ${this.config.role}`,
        };
      }
    };
  }

  // ============================================================================
  // PUBLIC API
  // ============================================================================

  getAgent(id: string): BaseAgent | undefined {
    return this.agents.get(id);
  }

  getAllAgents(): BaseAgent[] {
    return Array.from(this.agents.values());
  }

  getAgentsByRole(role: AgentRole): BaseAgent[] {
    return Array.from(this.agents.values()).filter(
      (a) => a.getConfig().role === role,
    );
  }

  getSwarmStatus(): {
    total: number;
    byRole: Record<string, number>;
    byStatus: Record<string, number>;
  } {
    const agents = Array.from(this.agents.values());
    return {
      total: agents.length,
      byRole: agents.reduce(
        (acc, a) => {
          const config = a.getConfig();
          acc[config.role] = (acc[config.role] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
      byStatus: agents.reduce(
        (acc, a) => {
          acc[a.state.status] = (acc[a.state.status] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
    };
  }

  async submitTask(task: Task): Promise<string> {
    // Find best agent for task
    const agent = this.selectAgent(task);
    if (!agent) throw new Error("No suitable agent available");

    this.taskQueue.push(task);
    this.processQueue();
    return task.id;
  }

  private selectAgent(task: Task): BaseAgent | null {
    const candidates = this.getAgentsByRole(
      this.mapTaskToRole(task.type),
    ).filter((a) => a.state.status === "idle" || a.state.status === "waiting");

    if (candidates.length === 0) return null;

    // Select based on autonomy, current load, and teachability
    return candidates.sort((a, b) => {
      const configA = a.getConfig();
      const configB = b.getConfig();
      const scoreA =
        configA.autonomy *
        (1 - a.state.metrics.tasksCompleted / 100) *
        configA.teachability;
      const scoreB =
        configB.autonomy *
        (1 - b.state.metrics.tasksCompleted / 100) *
        configB.teachability;
      return scoreB - scoreA;
    })[0];
  }

  private mapTaskToRole(type: Task["type"]): AgentRole {
    const mapping: Record<Task["type"], AgentRole> = {
      code: "engineer",
      review: "reviewer",
      test: "qa",
      deploy: "devops",
      analyze: "architect",
      teach: "mentor",
      plan: "planner",
      debug: "debugger",
    };
    return mapping[type] || "engineer";
  }

  private async processQueue(): Promise<void> {
    while (
      this.taskQueue.length > 0 &&
      this.runningTasks.size < this.maxConcurrentTasks
    ) {
      const task = this.taskQueue.shift();
      if (!task) break;

      const agent = this.selectAgent(task);
      if (!agent) {
        // Re-queue
        this.taskQueue.unshift(task);
        break;
      }

      this.runningTasks.set(task.id, task);
      task.status = "running";
      task.startedAt = Date.now();

      try {
        const result = await agent.think(task, await this.buildContext());
        task.status = result.success ? "completed" : "failed";
        task.result = result;
        task.completedAt = Date.now();
        this.emit("taskComplete", { task, result });
      } catch (error) {
        task.status = "failed";
        task.result = { success: false, error: String(error) };
        task.completedAt = Date.now();
        this.emit("taskError", { task, error });
      } finally {
        this.runningTasks.delete(task.id);
        // Process next
        setTimeout(() => this.processQueue(), 100);
      }
    }
  }

  private async buildContext(): Promise<ContextPacket> {
    // Build context from all agents, workspace, git, etc.
    return {
      human: {
        cursor: { line: 0, column: 0, file: "" },
        selection: [],
        viewport: { top: 0, left: 0, width: 0, height: 0 },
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
          remotes: [],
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
      agents: Array.from(this.agents.values()).map((a) => a.getStatus()),
      org: { patterns: {}, decisions: {}, conventions: {} },
    };
  }

  async requestConsensus(proposal: {
    topic: string;
    options: string[];
    context: ContextPacket;
  }): Promise<{ decision: string; confidence: number }> {
    const relevantAgents = this.getRelevantAgents(proposal.topic);
    const votes = await Promise.all(
      relevantAgents.map((agent) => this.getAgentVote(agent, proposal)),
    );

    // Weighted consensus
    const weights = votes.map((v) => v.confidence);
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const weightedVotes = votes.map((v, i) => ({
      option: v.option,
      weight: v.confidence / totalWeight,
    }));

    // Find winner
    const scores = new Map<string, number>();
    for (const vote of weightedVotes) {
      scores.set(vote.option, (scores.get(vote.option) || 0) + vote.weight);
    }

    let winner = "";
    let maxScore = 0;
    for (const [option, score] of scores) {
      if (score > maxScore) {
        maxScore = score;
        winner = option;
      }
    }

    return { decision: winner, confidence: maxScore };
  }

  private getRelevantAgents(topic: string): BaseAgent[] {
    const topicRoles: Record<string, AgentRole[]> = {
      architecture: ["architect", "engineer"],
      security: ["security", "reviewer", "architect"],
      performance: ["optimizer", "engineer", "devops"],
      testing: ["qa", "engineer", "reviewer"],
      deployment: ["devops", "engineer", "architect"],
      debugging: ["debugger", "engineer", "qa"],
    };
    const roles = topicRoles[topic] || ["engineer", "architect"];
    return Array.from(this.agents.values()).filter((a) =>
      roles.includes(a.getConfig().role),
    );
  }

  private async getAgentVote(
    agent: BaseAgent,
    proposal: { options: string[]; context: ContextPacket },
  ): Promise<{ option: string; confidence: number }> {
    // In real implementation, would ask the agent's model
    // For now, return mock vote
    return { option: proposal.options[0], confidence: 0.8 };
  }

  // ============================================================================
  // PERSISTENCE
  // ============================================================================

  async saveState(): Promise<void> {
    const state = {
      agents: Array.from(this.agents.entries()).map(([id, agent]) => ({
        id,
        config: agent.getConfig(),
        state: agent.getStatus(),
      })),
      taskQueue: this.taskQueue,
      sharedMemoryStats: this.sharedMemory.getStats(),
    };
    localStorage.setItem("volt_swarm_state", JSON.stringify(state));
  }

  async loadState(): Promise<void> {
    const saved = localStorage.getItem("volt_swarm_state");
    if (!saved) return;

    try {
      const state = JSON.parse(saved);
      // Restore agents
      for (const agentData of state.agents) {
        const agent = this.agents.get(agentData.id);
        if (agent) {
          // Restore state
          agent.state = agentData.state;
        }
      }
      this.taskQueue = state.taskQueue || [];
      console.log(
        `[AgentSwarm] Restored state: ${state.agents.length} agents, ${state.taskQueue.length} queued tasks`,
      );
    } catch (error) {
      console.error("[AgentSwarm] Failed to load state:", error);
    }
  }

  // Auto-save every 30 seconds
  startAutoSave(): void {
    setInterval(() => this.saveState(), 30000);
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

let swarmInstance: AgentSwarm | null = null;

export function getAgentSwarm(): AgentSwarm {
  if (!swarmInstance) {
    swarmInstance = new AgentSwarm();
  }
  return swarmInstance;
}

export function initializeAgentSwarm(): AgentSwarm {
  swarmInstance = new AgentSwarm();
  swarmInstance.startAutoSave();
  return swarmInstance;
}
