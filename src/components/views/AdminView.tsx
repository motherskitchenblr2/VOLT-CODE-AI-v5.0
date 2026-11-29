import React, { useState } from "react";
import {
  Activity,
  Zap,
  Brain,
  Users,
  CheckCircle,
  XCircle,
  RefreshCw,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import { Panel } from "../ui/Panel";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";

interface AdminViewProps {
  tokensUsed: number;
  activeAgents: number;
  emergencyHalt: () => void;
  isSystemHalted: boolean;
  auditLogs: Array<{
    action: string;
    details: string;
    status: string;
    createdAt: string;
  }>;
  onRefreshLogs: () => void;
  _onMaintenanceToggle: (v: boolean) => void;
  isMaintenanceActive: boolean;
  checkpoints: Array<{
    checkpointId: string;
    filePath: string;
    createdAt: string;
  }>;
  onRestoreCheckpoint: (id: string) => void;
  enableSentinel: boolean;
  onToggleSentinel: () => void;
  _username: string;
}

export const AdminView: React.FC<AdminViewProps> = ({
  tokensUsed,
  activeAgents,
  emergencyHalt,
  isSystemHalted,
  auditLogs,
  onRefreshLogs,
  _onMaintenanceToggle,
  isMaintenanceActive,
  checkpoints,
  onRestoreCheckpoint,
  enableSentinel,
  onToggleSentinel,
  _username,
}) => {
  const [modelGatewayStatus] = useState([
    {
      name: "NVIDIA Nemotron 3 Ultra",
      provider: "NVIDIA NIM",
      status: "healthy",
      latency: 42,
      free: true,
    },
    {
      name: "Llama 3.3 70B",
      provider: "Groq",
      status: "healthy",
      latency: 18,
      free: true,
    },
    {
      name: "DeepSeek R1",
      provider: "OpenRouter",
      status: "degraded",
      latency: 156,
      free: true,
    },
    {
      name: "Qwen 2.5 Coder 32B",
      provider: "OpenRouter",
      status: "healthy",
      latency: 89,
      free: true,
    },
    {
      name: "Local Ollama (llama3.1)",
      provider: "Local Tunnel",
      status: "offline",
      latency: 0,
      free: true,
    },
  ]);

  const [agentConcurrency, setAgentConcurrency] = useState({
    maxParallel: 4,
    maxPerAgent: 2,
    queueDepth: 0,
  });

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
              Admin Center
            </h1>
            <p className="text-[11px] text-[var(--color-muted-foreground)] mt-1">
              System telemetry & swarm governance
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={onRefreshLogs}
              className="min-h-[40px]"
            >
              <RefreshCw className="w-3 h-3 mr-1" /> Refresh
            </Button>
            <Button
              variant={isSystemHalted ? "secondary" : "destructive"}
              size="sm"
              onClick={emergencyHalt}
              className="min-h-[40px]"
            >
              <AlertTriangle className="w-3 h-3 mr-1" />{" "}
              {isSystemHalted ? "Resume" : "EMERGENCY STOP"}
            </Button>
          </div>
        </div>

        {/* System Status Grid */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4 border-[var(--color-border)]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[var(--color-success)]/20 text-[var(--color-success)]">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                  System Status
                </p>
                <p className="text-lg font-bold text-[var(--color-success)]">
                  {isSystemHalted ? "HALTED" : "OPERATIONAL"}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-4 border-[var(--color-border)]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[var(--color-accent)]/20 text-[var(--color-accent)]">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                  Tokens Used
                </p>
                <p className="text-lg font-bold text-[var(--color-foreground)]">
                  {tokensUsed.toLocaleString()}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-4 border-[var(--color-border)]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[var(--color-info)]/20 text-[var(--color-info)]">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                  Active Agents
                </p>
                <p className="text-lg font-bold text-[var(--color-foreground)]">
                  {activeAgents}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-4 border-[var(--color-border)]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[var(--color-warning)]/20 text-[var(--color-warning)]">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                  Maintenance
                </p>
                <p className="text-lg font-bold text-[var(--color-foreground)]">
                  {isMaintenanceActive ? "ACTIVE" : "IDLE"}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Model Gateway Status */}
        <Card className="p-4 border-[var(--color-border)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
              MODEL GATEWAY STATUS
            </h3>
            <span className="text-[10px] text-[var(--color-muted-foreground)]">
              Last updated: Just now
            </span>
          </div>
          <div className="space-y-2">
            {modelGatewayStatus.map((model, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 bg-[var(--color-background)]/50 rounded-xl border border-[var(--color-border)]"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${model.status === "healthy" ? "bg-[var(--color-success)]" : model.status === "degraded" ? "bg-[var(--color-warning)]" : "bg-[var(--color-muted-foreground)]"}`}
                  />
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-foreground)]">
                      {model.name}
                    </p>
                    <p className="text-[10px] text-[var(--color-muted-foreground)]">
                      {model.provider} • {model.free ? "FREE" : "PAID"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span
                    className={`flex items-center gap-1 ${model.status === "healthy" ? "text-[var(--color-success)]" : model.status === "degraded" ? "text-[var(--color-warning)]" : "text-[var(--color-destructive)]"}`}
                  >
                    {model.status === "healthy" && (
                      <CheckCircle className="w-3 h-3" />
                    )}
                    {model.status === "degraded" && (
                      <AlertTriangle className="w-3 h-3" />
                    )}
                    {model.status === "offline" && (
                      <XCircle className="w-3 h-3" />
                    )}
                    {model.status.toUpperCase()}
                  </span>
                  {model.latency > 0 && (
                    <span className="text-[var(--color-muted-foreground)]">
                      {model.latency}ms
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Agent Concurrency Controls */}
        <Card className="p-4 border-[var(--color-border)]">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)] mb-4">
            AGENT CONCURRENCY
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[var(--color-foreground)]">
                  Max Parallel Agents
                </span>
                <span className="text-lg font-bold text-[var(--color-accent)]">
                  {agentConcurrency.maxParallel}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                value={agentConcurrency.maxParallel}
                onChange={(e) =>
                  setAgentConcurrency({
                    ...agentConcurrency,
                    maxParallel: parseInt(e.target.value),
                  })
                }
                className="w-full h-2 bg-[var(--color-border)] rounded-full appearance-none accent-[var(--color-accent)]"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[var(--color-foreground)]">
                  Max Per Agent
                </span>
                <span className="text-lg font-bold text-[var(--color-accent)]">
                  {agentConcurrency.maxPerAgent}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="4"
                value={agentConcurrency.maxPerAgent}
                onChange={(e) =>
                  setAgentConcurrency({
                    ...agentConcurrency,
                    maxPerAgent: parseInt(e.target.value),
                  })
                }
                className="w-full h-2 bg-[var(--color-border)] rounded-full appearance-none accent-[var(--color-accent)]"
              />
            </div>
            <div className="p-3 bg-[var(--color-background)]/50 rounded-xl border border-[var(--color-border)]">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[var(--color-foreground)]">
                  Queue Depth
                </span>
                <span className="text-lg font-bold text-[var(--color-info)]">
                  {agentConcurrency.queueDepth}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Sentinel Toggle */}
        <Card className="p-4 border-[var(--color-border)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[var(--color-foreground)]">
                Autonomous Sentinel
              </p>
              <p className="text-[10px] text-[var(--color-muted-foreground)]">
                Continuous security & runtime monitoring
              </p>
            </div>
            <button
              onClick={onToggleSentinel}
              className={`relative w-14 h-7 rounded-full transition-colors ${enableSentinel ? "bg-[var(--color-success)]" : "bg-[var(--color-muted)]"}`}
              role="switch"
              aria-checked={enableSentinel}
            >
              <div
                className={`absolute top-1 transition-transform ${enableSentinel ? "left-7" : "left-1"} w-5 h-5 bg-white rounded-full shadow-md`}
              />
            </button>
          </div>
        </Card>

        {/* Audit Log Feed */}
        <Card className="p-4 border-[var(--color-border)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
              AUDIT LOG
            </h3>
            <span className="text-[10px] text-[var(--color-muted-foreground)]">
              {auditLogs.length} entries
            </span>
          </div>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {auditLogs.length === 0 ? (
              <div className="text-center py-8 text-[var(--color-muted-foreground)]">
                No audit entries
              </div>
            ) : (
              auditLogs.slice(0, 10).map((log, i) => (
                <div
                  key={i}
                  className="p-3 bg-[var(--color-background)]/50 rounded-xl border border-[var(--color-border)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-mono text-[var(--color-accent)] text-[10px]">
                          {log.action}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${log.status === "SUCCESS" ? "bg-[var(--color-success)]/20 text-[var(--color-success)]" : "bg-[var(--color-destructive)]/20 text-[var(--color-destructive)]"}`}
                        >
                          {log.status}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--color-foreground)]">
                        {log.details}
                      </p>
                    </div>
                    <span className="text-[10px] text-[var(--color-muted-foreground)] shrink-0">
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Checkpoints */}
        <Card className="p-4 border-[var(--color-border)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
              CHECKPOINTS
            </h3>
            <span className="text-[10px] text-[var(--color-muted-foreground)]">
              {checkpoints.length} saved
            </span>
          </div>
          <div className="space-y-2">
            {checkpoints.length === 0 ? (
              <div className="text-center py-8 text-[var(--color-muted-foreground)]">
                No checkpoints
              </div>
            ) : (
              checkpoints.slice(0, 5).map((cp, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 bg-[var(--color-background)]/50 rounded-xl border border-[var(--color-border)]"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-mono text-[var(--color-foreground)] truncate">
                      {cp.filePath}
                    </p>
                    <p className="text-[10px] text-[var(--color-muted-foreground)]">
                      {cp.checkpointId} •{" "}
                      {new Date(cp.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onRestoreCheckpoint(cp.checkpointId)}
                    className="min-h-[40px] shrink-0"
                  >
                    <RotateCcw className="w-3 h-3 mr-1" /> Restore
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </Panel>
  );
};
