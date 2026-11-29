import React from "react";
import { Shield, CheckCircle, RefreshCw, Key, Search, Zap } from "lucide-react";
import { Panel } from "../ui/Panel";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";

interface SentinelViewProps {
  sentinelLevel: "green" | "yellow" | "red";
  sentinelLabel: string;
  sentinelIssues: Array<{
    id: number;
    type: string;
    severity: string;
    description: string;
  }>;
}

const severityColors = {
  Critical:
    "bg-[var(--color-destructive)]/20 text-[var(--color-destructive)] border-[var(--color-destructive)]/30",
  High: "bg-[var(--color-warning)]/20 text-[var(--color-warning)] border-[var(--color-warning)]/30",
  Medium:
    "bg-[var(--color-info)]/20 text-[var(--color-info)] border-[var(--color-info)]/30",
  Low: "bg-[var(--color-success)]/20 text-[var(--color-success)] border-[var(--color-success)]/30",
};

export const SentinelView: React.FC<SentinelViewProps> = ({
  sentinelLevel,
  sentinelLabel,
  sentinelIssues,
}) => {
  const healthScore =
    sentinelLevel === "green" ? 94 : sentinelLevel === "yellow" ? 67 : 23;
  const totalIssues = sentinelIssues.length;
  const criticalCount = sentinelIssues.filter(
    (i) => i.severity === "Critical",
  ).length;
  const highCount = sentinelIssues.filter((i) => i.severity === "High").length;

  return (
    <Panel
      padded={true}
      className="p-4 min-h-[100dvh] overflow-y-auto pb-[calc(5.5rem+env(safe-area-inset-bottom))]"
    >
      <div className="space-y-4">
        {/* Health Score Gauge */}
        <Card className="p-6 bg-gradient-to-br from-[var(--color-card)] to-[var(--color-muted)] border-[var(--color-border)]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-bold text-[var(--color-foreground)]">
                Security Health
              </h1>
              <p className="text-[11px] text-[var(--color-muted-foreground)] mt-1">
                Autonomous runtime guard
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-black text-[var(--color-accent)]">
                {healthScore}
              </div>
              <div className="text-[10px] text-[var(--color-muted-foreground)]">
                / 100
              </div>
            </div>
          </div>

          {/* Circular Progress */}
          <div className="flex items-center justify-center gap-8">
            <div className="relative w-28 h-28">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="56"
                  cy="56"
                  r="48"
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth="6"
                />
                <circle
                  cx="56"
                  cy="56"
                  r="48"
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={301.6}
                  strokeDashoffset={301.6 - (healthScore / 100) * 301.6}
                  style={{ transition: "stroke-dashoffset 1s ease-out" }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-black text-[var(--color-foreground)]">
                  {healthScore}%
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-3 bg-[var(--color-background)]/50 rounded-xl">
                <div className="text-2xl font-bold text-[var(--color-destructive)]">
                  {criticalCount}
                </div>
                <div className="text-[10px] text-[var(--color-muted-foreground)]">
                  Critical
                </div>
              </div>
              <div className="p-3 bg-[var(--color-background)]/50 rounded-xl">
                <div className="text-2xl font-bold text-[var(--color-warning)]">
                  {highCount}
                </div>
                <div className="text-[10px] text-[var(--color-muted-foreground)]">
                  High
                </div>
              </div>
              <div className="p-3 bg-[var(--color-background)]/50 rounded-xl">
                <div className="text-2xl font-bold text-[var(--color-info)]">
                  {totalIssues - criticalCount - highCount}
                </div>
                <div className="text-[10px] text-[var(--color-muted-foreground)]">
                  Other
                </div>
              </div>
              <div className="p-3 bg-[var(--color-background)]/50 rounded-xl">
                <div className="text-2xl font-bold text-[var(--color-success)]">
                  {sentinelLevel === "green" ? "✓" : "⚠"}
                </div>
                <div className="text-[10px] text-[var(--color-muted-foreground)]">
                  Status
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card className="p-4 border-[var(--color-border)]">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)] mb-3">
            QUICK ACTIONS
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="primary"
              className="min-h-[44px] justify-start gap-2"
              onClick={() => {}}
            >
              <Shield className="w-4 h-4" /> Auto-Patch with Swarm
            </Button>
            <Button
              variant="secondary"
              className="min-h-[44px] justify-start gap-2"
              onClick={() => {}}
            >
              <RefreshCw className="w-4 h-4" /> Re-scan Dependencies
            </Button>
            <Button
              variant="secondary"
              className="min-h-[44px] justify-start gap-2"
              onClick={() => {}}
            >
              <Key className="w-4 h-4" /> Secret Leak Scan
            </Button>
            <Button
              variant="secondary"
              className="min-h-[44px] justify-start gap-2"
              onClick={() => {}}
            >
              <Search className="w-4 h-4" /> CVE Audit
            </Button>
          </div>
        </Card>

        {/* Live Issues */}
        <Card className="p-4 border-[var(--color-border)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
              LIVE ISSUES
            </h3>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${sentinelLevel === "green" ? "bg-[var(--color-success)]/20 text-[var(--color-success)]" : "bg-[var(--color-warning)]/20 text-[var(--color-warning)]"}`}
            >
              {sentinelLabel}
            </span>
          </div>

          {sentinelIssues.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 mx-auto text-[var(--color-success)] mb-3" />
              <p className="text-[var(--color-muted-foreground)]">
                No security issues detected
              </p>
              <p className="text-[11px] text-[var(--color-muted-foreground)]/60 mt-1">
                Last scan: Just now
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {sentinelIssues.map((issue) => (
                <div
                  key={issue.id}
                  className="p-3 bg-[var(--color-background)]/50 rounded-xl border border-[var(--color-border)]"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex-shrink-0 px-2 py-0.5 rounded text-[9px] font-bold ${severityColors[issue.severity as keyof typeof severityColors] || severityColors.Low}`}
                    >
                      {issue.severity}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[var(--color-foreground)]">
                        {issue.type}
                      </p>
                      <p className="text-[11px] text-[var(--color-muted-foreground)] mt-1">
                        {issue.description}
                      </p>
                    </div>
                    <Zap className="w-4 h-4 text-[var(--color-accent)]/60 flex-shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* System Status Grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            {
              label: "Dependency Graph",
              status: "CLEAN",
              icon: Zap,
              color: "text-[var(--color-success)]",
            },
            {
              label: "Secret Scanner",
              status: "ACTIVE",
              icon: Key,
              color: "text-[var(--color-accent)]",
            },
            {
              label: "CVE Database",
              status: "SYNCED",
              icon: RefreshCw,
              color: "text-[var(--color-info)]",
            },
            {
              label: "Runtime Guard",
              status: sentinelLevel === "green" ? "PROTECTED" : "ALERT",
              icon: Shield,
              color:
                sentinelLevel === "green"
                  ? "text-[var(--color-success)]"
                  : "text-[var(--color-destructive)]",
            },
          ].map((item, i) => (
            <Card key={i} className="p-4 border-[var(--color-border)]">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-xl bg-[var(--color-background)]/50 ${item.color}`}
                >
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                    {item.label}
                  </p>
                  <p className="text-sm font-semibold text-[var(--color-foreground)]">
                    {item.status}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </Panel>
  );
};
