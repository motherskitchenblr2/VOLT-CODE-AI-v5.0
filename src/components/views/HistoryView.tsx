import React, { useState, useMemo } from "react";
import {
  RotateCcw,
  Search,
  ChevronDown,
  Download,
  Clock,
  Brain,
  Terminal,
  CheckCircle,
  XCircle,
  Loader2,
  GitBranch,
} from "lucide-react";
import { Panel } from "../ui/Panel";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

interface Session {
  id: string;
  timestamp: string;
  prompt: string;
  model: string;
  tokens: number;
  latency: number;
  agents: string[];
  status: "completed" | "failed" | "running";
  summary: string;
}

const mockSessions: Session[] = [
  {
    id: "sess_001",
    timestamp: "2026-11-27 14:32",
    prompt: "Build a real-time collaborative code editor with WebSocket sync",
    model: "Nemotron 3 Ultra",
    tokens: 47231,
    latency: 3.2,
    agents: ["Frontend Lead", "Backend Engineer", "DevOps Engineer", "QA Lead"],
    status: "completed",
    summary:
      "Implemented CRDT-based collaborative editing with Yjs. Added presence, cursors, and conflict resolution. Deployed to staging.",
  },
  {
    id: "sess_002",
    timestamp: "2026-11-27 11:15",
    prompt: "Security audit of authentication middleware",
    model: "DeepSeek R1",
    tokens: 28945,
    latency: 2.8,
    agents: ["Security Agent", "Backend Engineer", "Principal Architect"],
    status: "completed",
    summary:
      "Found 3 critical vulnerabilities: JWT bypass, hardcoded secrets, missing rate limiting. Auto-patched 2/3 issues.",
  },
  {
    id: "sess_003",
    timestamp: "2026-11-26 22:40",
    prompt: "Optimize database connection pooling for 10k concurrent users",
    model: "Llama 3.3 70B",
    tokens: 15672,
    latency: 1.9,
    agents: ["Database Architect", "Backend Engineer", "DevOps Engineer"],
    status: "completed",
    summary:
      "Reduced pool exhaustion by 87%. Implemented health checks and connection reuse optimization. P99 latency improved from 245ms to 34ms.",
  },
  {
    id: "sess_004",
    timestamp: "2026-11-26 18:20",
    prompt: "Design system overhaul with Tailwind CSS v4",
    model: "GPT-4o",
    tokens: 52189,
    latency: 4.1,
    agents: ["Design Systems Specialist", "Frontend Lead", "UX Strategist"],
    status: "failed",
    summary:
      "CSS variable conflicts with existing theme. Rollback initiated. Need to migrate design tokens first.",
  },
  {
    id: "sess_005",
    timestamp: "2026-11-26 09:55",
    prompt: "Deploy microservices to edge with zero-downtime",
    model: "Nemotron 3 Ultra",
    tokens: 38456,
    latency: 3.7,
    agents: ["DevOps Engineer", "Platform Engineer", "SRE"],
    status: "completed",
    summary:
      "Blue-green deployment to 12 edge regions. Traffic shifted with 0 errors. Rollback capability verified.",
  },
];

export const HistoryView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "completed" | "failed" | "running"
  >("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredSessions = useMemo(() => {
    return mockSessions.filter((s) => {
      const matchesSearch =
        s.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.summary.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [searchQuery, statusFilter]);

  const sessionCards = filteredSessions.map((session) => (
    <Card
      key={session.id}
      className="border-[var(--color-border)] overflow-hidden"
    >
      <button
        onClick={() =>
          setExpandedId(expandedId === session.id ? null : session.id)
        }
        className="w-full p-4 flex items-start justify-between gap-4"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap mb-2">
            <span className="font-mono text-[var(--color-accent)] text-sm">
              {session.id}
            </span>
            <span className="text-[11px] text-[var(--color-muted-foreground)]">
              {session.timestamp}
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[9px] font-bold ${session.status === "completed" ? "bg-[var(--color-success)]/20 text-[var(--color-success)]" : session.status === "failed" ? "bg-[var(--color-destructive)]/20 text-[var(--color-destructive)]" : "bg-[var(--color-info)]/20 text-[var(--color-info)]"}`}
            >
              {session.status.toUpperCase()}
            </span>
            <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-[var(--color-accent)]/20 text-[var(--color-accent)]">
              {session.model}
            </span>
          </div>
          <p className="text-sm font-semibold text-[var(--color-foreground)] truncate mb-2">
            {session.prompt}
          </p>
          <div className="flex items-center gap-3 text-[10px] text-[var(--color-muted-foreground)] flex-wrap">
            <span>{session.tokens.toLocaleString()} tokens</span>
            <span>•</span>
            <span>{session.latency}s</span>
            <span>•</span>
            <span>{session.agents.length} agents</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {session.status === "completed" && (
            <CheckCircle className="w-5 h-5 text-[var(--color-success)]" />
          )}
          {session.status === "failed" && (
            <XCircle className="w-5 h-5 text-[var(--color-destructive)]" />
          )}
          {session.status === "running" && (
            <Loader2 className="w-5 h-5 text-[var(--color-accent)] animate-spin" />
          )}
          <ChevronDown
            className={`w-4 h-4 text-[var(--color-muted-foreground)] ${expandedId === session.id ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {expandedId === session.id && (
        <div className="bg-[var(--color-background)]/50 border-t border-[var(--color-border)] p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-[var(--color-card)] rounded-xl">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                AGENTS
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                {session.agents.map((a, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 bg-[var(--color-accent)]/10 text-[var(--color-accent)] text-[10px] rounded-full"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
            <div className="p-3 bg-[var(--color-card)] rounded-xl">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                METRICS
              </p>
              <div className="flex gap-4 mt-2 text-[11px]">
                <span>
                  <Brain className="w-3 h-3 inline mr-1" />{" "}
                  {session.tokens.toLocaleString()}
                </span>
                <span>
                  <Clock className="w-3 h-3 inline mr-1" /> {session.latency}s
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-[var(--color-card)] rounded-xl">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)] mb-2">
              SUMMARY
            </p>
            <p className="text-sm text-[var(--color-foreground)]">
              {session.summary}
            </p>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              variant="secondary"
              size="sm"
              className="min-h-[40px] flex-1"
            >
              <RotateCcw className="w-3 h-3 mr-1" /> Re-run
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="min-h-[40px] flex-1"
            >
              <GitBranch className="w-3 h-3 mr-1" /> Fork to Editor
            </Button>
            <Button variant="primary" size="sm" className="min-h-[40px] flex-1">
              <Terminal className="w-3 h-3 mr-1" /> View Logs
            </Button>
          </div>
        </div>
      )}
    </Card>
  ));

  return (
    <Panel
      padded={true}
      className="p-4 min-h-[100dvh] overflow-y-auto pb-[calc(5.5rem+env(safe-area-inset-bottom))]"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[var(--color-foreground)]">
              Session History
            </h1>
            <p className="text-[11px] text-[var(--color-muted-foreground)] mt-1">
              {filteredSessions.length} sessions • {mockSessions.length} total
            </p>
          </div>
          <Button variant="secondary" size="sm" className="min-h-[40px]">
            <Download className="w-4 h-3 mr-1" /> Export
          </Button>
        </div>

        <Card className="p-4 border-[var(--color-border)]">
          <div className="flex gap-3 mb-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-muted-foreground)]" />
              <Input
                placeholder="Search prompts, models, summaries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 min-h-[44px]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as "all" | "completed" | "failed" | "running",
                )
              }
              className="min-h-[44px] px-3 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl text-sm font-mono text-[var(--color-foreground)] cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="running">Running</option>
            </select>
          </div>
        </Card>

        {filteredSessions.length === 0 ? (
          <Card className="p-8 text-center border-[var(--color-border)]">
            <Search className="w-12 h-12 mx-auto text-[var(--color-muted-foreground)]/50 mb-3" />
            <p className="text-[var(--color-muted-foreground)]">
              No sessions match your filters
            </p>
          </Card>
        ) : (
          <div className="space-y-3">{sessionCards}</div>
        )}
      </div>
    </Panel>
  );
};
