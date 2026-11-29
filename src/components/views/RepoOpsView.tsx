import React, { useState } from "react";
import {
  Play,
  RefreshCw,
  CheckCircle,
  XCircle,
  Loader2,
  Terminal,
  Square,
  ArrowUpRight,
  Shield,
  Package,
  Globe,
  ChevronDown,
} from "lucide-react";
import { Panel } from "../ui/Panel";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";

interface Pipeline {
  id: string;
  name: string;
  status: "success" | "failed" | "running" | "pending" | "skipped";
  branch: string;
  commit: string;
  duration: string;
  steps: Array<{
    name: string;
    status: "success" | "failed" | "running" | "pending" | "skipped";
    duration: string;
  }>;
  deploymentUrl?: string;
}

const mockPipelines: Pipeline[] = [
  {
    id: "pipe_001",
    name: "CI/CD - Main Branch",
    status: "success",
    branch: "main",
    commit: "a1b2c3d",
    duration: "3m 42s",
    steps: [
      { name: "Lint & Typecheck", status: "success", duration: "45s" },
      { name: "Unit Tests", status: "success", duration: "1m 12s" },
      { name: "Build", status: "success", duration: "1m 03s" },
      { name: "Security Scan", status: "success", duration: "32s" },
      { name: "Deploy Preview", status: "success", duration: "10s" },
    ],
    deploymentUrl: "https://volt-code-ai-preview.vercel.app",
  },
  {
    id: "pipe_002",
    name: "Release - v5.1.0",
    status: "running",
    branch: "release/v5.1.0",
    commit: "f4e5d6c",
    duration: "2m 15s",
    steps: [
      { name: "Lint & Typecheck", status: "success", duration: "38s" },
      { name: "Unit Tests", status: "success", duration: "1m 05s" },
      { name: "Build", status: "running", duration: "32s" },
      { name: "Security Scan", status: "pending", duration: "--" },
      { name: "Deploy Staging", status: "pending", duration: "--" },
    ],
  },
  {
    id: "pipe_003",
    name: "PR #247 - Zero Trust Auth",
    status: "failed",
    branch: "feat/zero-trust-auth",
    commit: "b7a8c9d",
    duration: "1m 56s",
    steps: [
      { name: "Lint & Typecheck", status: "success", duration: "42s" },
      { name: "Unit Tests", status: "failed", duration: "56s" },
      { name: "Build", status: "skipped", duration: "--" },
      { name: "Security Scan", status: "skipped", duration: "--" },
    ],
  },
];

export const RepoOpsView: React.FC<{
  addLog: (msg: string, level?: "info" | "success" | "error" | "warn") => void;
}> = ({ addLog }) => {
  const [expandedPipe, setExpandedPipe] = useState<string | null>(null);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="w-4 h-4 text-[var(--color-success)]" />;
      case "failed":
        return <XCircle className="w-4 h-4 text-[var(--color-destructive)]" />;
      case "running":
        return (
          <Loader2 className="w-4 h-4 text-[var(--color-accent)] animate-spin" />
        );
      case "pending":
        return (
          <Square className="w-4 h-4 text-[var(--color-muted-foreground)]" />
        );
      default:
        return (
          <Square className="w-4 h-4 text-[var(--color-muted-foreground)]" />
        );
    }
  };

  return (
    <Panel
      padded={true}
      className="p-4 min-h-[100dvh] overflow-y-auto pb-[calc(5.5rem+env(safe-area-inset-bottom))]"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[var(--color-foreground)]">
              CI/CD Pipelines
            </h1>
            <p className="text-[11px] text-[var(--color-muted-foreground)] mt-1">
              Automated ops & deployments
            </p>
          </div>
          <Button variant="secondary" size="sm" className="min-h-[40px]">
            <RefreshCw className="w-3 h-3 mr-1" /> Refresh
          </Button>
        </div>

        {/* Pipelines List */}
        <div className="space-y-3">
          {mockPipelines.map((pipe) => (
            <Card
              key={pipe.id}
              className="border-[var(--color-border)] overflow-hidden"
            >
              <button
                onClick={() =>
                  setExpandedPipe(expandedPipe === pipe.id ? null : pipe.id)
                }
                className="w-full p-4 flex items-start justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap mb-2">
                    <span className="font-mono text-[var(--color-accent)] text-sm">
                      {pipe.name}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-bold ${pipe.status === "success" ? "bg-[var(--color-success)]/20 text-[var(--color-success)]" : pipe.status === "failed" ? "bg-[var(--color-destructive)]/20 text-[var(--color-destructive)]" : pipe.status === "running" ? "bg-[var(--color-accent)]/20 text-[var(--color-accent)]" : "bg-[var(--color-muted)]/50 text-[var(--color-muted-foreground)]"}`}
                    >
                      {pipe.status.toUpperCase()}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-[var(--color-muted)]/50 text-[var(--color-muted-foreground)]">
                      {pipe.branch}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--color-muted-foreground)]">
                      {pipe.commit}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-[11px] text-[var(--color-muted-foreground)]">
                    <span>{pipe.duration}</span>
                    <span>•</span>
                    <span>
                      {pipe.steps.filter((s) => s.status === "success").length}/
                      {pipe.steps.length} steps
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {getStatusIcon(pipe.status)}
                  <ChevronDown
                    className={`w-4 h-4 text-[var(--color-muted-foreground)] ${expandedPipe === pipe.id ? "rotate-180" : ""}`}
                  />
                </div>
              </button>

              {expandedPipe === pipe.id && (
                <div className="bg-[var(--color-background)]/50 border-t border-[var(--color-border)] p-4 space-y-4">
                  {/* Steps */}
                  <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)] mb-3">
                      PIPELINE STEPS
                    </h4>
                    <div className="space-y-2">
                      {pipe.steps.map((step, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between p-3 bg-[var(--color-card)] rounded-xl border border-[var(--color-border)]"
                        >
                          <div className="flex items-center gap-3">
                            {getStatusIcon(step.status)}
                            <div>
                              <p className="text-sm font-semibold text-[var(--color-foreground)]">
                                {step.name}
                              </p>
                              <p className="text-[10px] text-[var(--color-muted-foreground)]">
                                {step.duration}
                              </p>
                            </div>
                          </div>
                          {step.status === "running" && (
                            <span className="text-[10px] text-[var(--color-accent)] animate-pulse">
                              Running...
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2 border-t border-[var(--color-border)]">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="min-h-[40px] flex-1"
                    >
                      <RefreshCw className="w-3 h-3 mr-1" /> Re-run
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="min-h-[40px] flex-1"
                    >
                      <Terminal className="w-3 h-3 mr-1" /> View Logs
                    </Button>
                    {pipe.deploymentUrl && (
                      <a
                        href={pipe.deploymentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button
                          variant="primary"
                          size="sm"
                          className="min-h-[40px] flex-1"
                        >
                          <ArrowUpRight className="w-3 h-3 mr-1" /> Open Preview
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card className="p-4 border-[var(--color-border)]">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)] mb-3">
            QUICK ACTIONS
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="primary"
              className="min-h-[44px] justify-start gap-2"
              onClick={() => addLog("Triggered full CI/CD pipeline", "info")}
            >
              <Play className="w-4 h-4" /> Run Full Pipeline
            </Button>
            <Button
              variant="secondary"
              className="min-h-[44px] justify-start gap-2"
              onClick={() => addLog("Triggered security scan", "info")}
            >
              <Shield className="w-4 h-4" /> Security Scan
            </Button>
            <Button
              variant="secondary"
              className="min-h-[44px] justify-start gap-2"
              onClick={() => addLog("Triggered dependency update", "info")}
            >
              <Package className="w-4 h-4" /> Update Deps
            </Button>
            <Button
              variant="secondary"
              className="min-h-[44px] justify-start gap-2"
              onClick={() => addLog("Triggered edge deployment", "info")}
            >
              <Globe className="w-4 h-4" /> Deploy Edge
            </Button>
          </div>
        </Card>
      </div>
    </Panel>
  );
};
