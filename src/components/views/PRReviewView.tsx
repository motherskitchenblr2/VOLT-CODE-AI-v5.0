import React, { useState } from "react";
import {
  GitPullRequest,
  AlertTriangle,
  CheckCircle,
  XCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  Filter,
} from "lucide-react";
import { Panel } from "../ui/Panel";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

interface PRReviewViewProps {
  _sentinelLevel: "green" | "yellow" | "red";
  _sentinelLabel: string;
}

interface PullRequest {
  id: string;
  number: number;
  title: string;
  author: string;
  branch: string;
  status: "open" | "merged" | "closed";
  risk: "low" | "medium" | "high" | "critical";
  filesChanged: number;
  additions: number;
  deletions: number;
  updatedAt: string;
  aiReview: {
    summary: string;
    concerns: string[];
    suggestions: string[];
  };
}

const mockPRs: PullRequest[] = [
  {
    id: "1",
    number: 247,
    title: "Security: Implement zero-trust auth middleware",
    author: "security-agent",
    branch: "feat/zero-trust-auth",
    status: "open",
    risk: "critical",
    filesChanged: 12,
    additions: 487,
    deletions: 123,
    updatedAt: "2h ago",
    aiReview: {
      summary:
        "Critical authentication bypass detected in middleware chain. The JWT validation is skipped for internal service calls.",
      concerns: [
        "Missing token validation on /api/internal/* routes",
        "Hardcoded service-to-service secret in config",
        "No rate limiting on auth endpoints",
      ],
      suggestions: [
        "Add validateToken() middleware to all internal routes",
        "Rotate service secrets and use vault injection",
        "Implement Redis-backed rate limiter (100 req/min)",
      ],
    },
  },
  {
    id: "2",
    number: 245,
    title: "Feature: Real-time collaboration cursors",
    author: "frontend-lead",
    branch: "feat/collab-cursors",
    status: "open",
    risk: "medium",
    filesChanged: 8,
    additions: 312,
    deletions: 45,
    updatedAt: "5h ago",
    aiReview: {
      summary:
        "WebSocket connection leaks on component unmount. Memory grows ~2MB per session.",
      concerns: [
        "useEffect cleanup missing for WebSocket subscriptions",
        "Cursor positions not debounced (60fps broadcasts)",
        "No presence TTL - stale cursors persist indefinitely",
      ],
      suggestions: [
        "Add return () => ws.close() in useEffect",
        "Debounce cursor broadcasts to 50ms",
        "Implement 30s presence TTL with heartbeat",
      ],
    },
  },
  {
    id: "3",
    number: 242,
    title: "Refactor: Database connection pooling",
    author: "backend-engineer",
    branch: "refactor/db-pool",
    status: "open",
    risk: "low",
    filesChanged: 3,
    additions: 89,
    deletions: 156,
    updatedAt: "1d ago",
    aiReview: {
      summary:
        "Pool configuration optimized. Connection reuse improved 40%. No security concerns.",
      concerns: [],
      suggestions: [
        "Consider adding connection health checks",
        "Monitor pool exhaustion metrics",
      ],
    },
  },
];

const riskColors = {
  critical:
    "bg-[var(--color-destructive)]/20 text-[var(--color-destructive)] border-[var(--color-destructive)]/30",
  high: "bg-[var(--color-warning)]/20 text-[var(--color-warning)] border-[var(--color-warning)]/30",
  medium:
    "bg-[var(--color-info)]/20 text-[var(--color-info)] border-[var(--color-info)]/30",
  low: "bg-[var(--color-success)]/20 text-[var(--color-success)] border-[var(--color-success)]/30",
};

export const PRReviewView: React.FC<PRReviewViewProps> = ({
  _sentinelLevel,
  _sentinelLabel,
}) => {
  const [selectedPR, setSelectedPR] = useState<PullRequest | null>(mockPRs[0]);
  const [expandedFiles, setExpandedFiles] = useState<string[]>([]);

  return (
    <Panel
      padded={true}
      className="p-4 min-h-[100dvh] overflow-y-auto pb-[calc(5.5rem+env(safe-area-inset-bottom))]"
    >
      <div className="space-y-4">
        {/* PR Selector */}
        <Card className="p-4 border-[var(--color-border)]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
              PULL REQUESTS
            </h3>
            <div className="flex items-center gap-2">
              <Input placeholder="Search PRs..." className="w-48" />
              <Button variant="ghost" size="sm">
                <Filter className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            {mockPRs.map((pr) => (
              <button
                key={pr.id}
                onClick={() => setSelectedPR(pr)}
                className={`w-full p-3 rounded-xl border transition-all text-left ${
                  selectedPR?.id === pr.id
                    ? "bg-[var(--color-accent)]/10 border-[var(--color-accent)]"
                    : "bg-[var(--color-background)]/50 border-[var(--color-border)] hover:border-[var(--color-accent)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[var(--color-accent)]">
                        #{pr.number}
                      </span>
                      <span className="text-sm font-semibold text-[var(--color-foreground)] truncate">
                        {pr.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[9px] font-bold ${riskColors[pr.risk]}`}
                      >
                        {pr.risk.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[11px] text-[var(--color-muted-foreground)]">
                      <span>{pr.author}</span>
                      <span>•</span>
                      <span>{pr.branch}</span>
                      <span>•</span>
                      <span>
                        {pr.filesChanged} files • +{pr.additions} -
                        {pr.deletions}
                      </span>
                      <span>•</span>
                      <span>{pr.updatedAt}</span>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[var(--color-muted-foreground)] ${selectedPR?.id === pr.id ? "rotate-180" : ""}`}
                  />
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* Selected PR Detail */}
        {selectedPR && (
          <Card className="p-4 border-[var(--color-border)]">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className="font-mono text-[var(--color-accent)]">
                    #{selectedPR.number}
                  </span>
                  <h4 className="text-lg font-bold text-[var(--color-foreground)] truncate">
                    {selectedPR.title}
                  </h4>
                  <span
                    className={`px-2 py-0.5 rounded text-[9px] font-bold ${riskColors[selectedPR.risk]}`}
                  >
                    {selectedPR.risk.toUpperCase()} RISK
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[9px] font-bold ${selectedPR.status === "open" ? "bg-[var(--color-info)]/20 text-[var(--color-info)]" : "bg-[var(--color-muted)]/50 text-[var(--color-muted-foreground)]"}`}
                  >
                    {selectedPR.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-[var(--color-muted-foreground)] flex-wrap">
                  <span>
                    <FileText className="w-3 h-3 inline mr-1" />{" "}
                    {selectedPR.filesChanged} files
                  </span>
                  <span>
                    <span className="text-[var(--color-success)]">
                      +{selectedPR.additions}
                    </span>
                  </span>
                  <span>
                    <span className="text-[var(--color-destructive)]">
                      -{selectedPR.deletions}
                    </span>
                  </span>
                  <span>{selectedPR.updatedAt}</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="secondary" size="sm" className="min-h-[40px]">
                  <XCircle className="w-3 h-3 mr-1" /> Request Changes
                </Button>
                <Button variant="secondary" size="sm" className="min-h-[40px]">
                  <AlertTriangle className="w-3 h-3 mr-1" /> Auto-Fix
                </Button>
                <Button variant="primary" size="sm" className="min-h-[40px]">
                  <CheckCircle className="w-3 h-3 mr-1" /> Approve
                </Button>
              </div>
            </div>

            {/* AI Review */}
            <div className="space-y-4">
              <div className="p-3 bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <GitPullRequest className="w-4 h-4 text-[var(--color-accent)]" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)]">
                    AI REVIEW SUMMARY
                  </span>
                </div>
                <p className="text-sm text-[var(--color-foreground)]">
                  {selectedPR.aiReview.summary}
                </p>
              </div>

              {selectedPR.aiReview.concerns.length > 0 && (
                <div>
                  <h5 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)] mb-2">
                    CONCERNS
                  </h5>
                  <div className="space-y-2">
                    {selectedPR.aiReview.concerns.map((concern, i) => (
                      <div
                        key={i}
                        className="p-3 bg-[var(--color-destructive)]/10 border border-[var(--color-destructive)]/20 rounded-xl flex items-start gap-2"
                      >
                        <AlertTriangle className="w-4 h-4 text-[var(--color-destructive)] flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-[var(--color-foreground)]">
                          {concern}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedPR.aiReview.suggestions.length > 0 && (
                <div>
                  <h5 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)] mb-2">
                    SUGGESTIONS
                  </h5>
                  <div className="space-y-2">
                    {selectedPR.aiReview.suggestions.map((suggestion, i) => (
                      <div
                        key={i}
                        className="p-3 bg-[var(--color-success)]/10 border border-[var(--color-success)]/20 rounded-xl flex items-start gap-2"
                      >
                        <CheckCircle className="w-4 h-4 text-[var(--color-success)] flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-[var(--color-foreground)]">
                          {suggestion}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Diff Hunks (collapsible) */}
              <div>
                <h5 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)] mb-2">
                  DIFF HUNKS
                </h5>
                <div className="space-y-2">
                  {[
                    {
                      file: "src/middleware/auth.ts",
                      status: "modified",
                      risk: "critical",
                    },
                    {
                      file: "src/config/secrets.ts",
                      status: "modified",
                      risk: "high",
                    },
                    {
                      file: "src/utils/rate-limiter.ts",
                      status: "added",
                      risk: "medium",
                    },
                    {
                      file: "src/types/auth.ts",
                      status: "modified",
                      risk: "low",
                    },
                  ].map((hunk, i) => (
                    <div
                      key={i}
                      className="border border-[var(--color-border)] rounded-xl overflow-hidden"
                    >
                      <button
                        onClick={() =>
                          setExpandedFiles((prev) =>
                            prev.includes(hunk.file)
                              ? prev.filter((f) => f !== hunk.file)
                              : [...prev, hunk.file],
                          )
                        }
                        className="w-full p-3 flex items-center justify-between bg-[var(--color-background)]/50 hover:bg-[var(--color-background)]"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-4 h-4 text-[var(--color-muted-foreground)]" />
                          <div>
                            <p className="text-sm font-mono text-[var(--color-foreground)]">
                              {hunk.file}
                            </p>
                            <p className="text-[10px] text-[var(--color-muted-foreground)]">
                              {hunk.status}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-bold ${riskColors[hunk.risk as keyof typeof riskColors]}`}
                          >
                            {hunk.risk.toUpperCase()}
                          </span>
                        </div>
                        {expandedFiles.includes(hunk.file) ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                      {expandedFiles.includes(hunk.file) && (
                        <div className="p-3 bg-[var(--color-background)] border-t border-[var(--color-border)] font-mono text-[11px] text-[var(--color-muted-foreground)]">
                          <div className="text-[var(--color-destructive)]">
                            {"- const validateToken = (req) => false;"}
                          </div>
                          <div className="text-[var(--color-success)]">
                            {
                              "+ const validateToken = async (req) => { /* validation logic */ };"
                            }
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </Panel>
  );
};
