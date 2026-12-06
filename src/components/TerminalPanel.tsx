import React from "react";
import { Terminal as TerminalIcon, Trash2 } from "lucide-react";

interface TerminalPanelProps {
  logs: string[];
  setLogs: React.Dispatch<React.SetStateAction<string[]>>;
  code: string;
  runAnalysis: () => void;
  applyFixes: () => void;
}

export const TerminalPanel: React.FC<TerminalPanelProps> = ({
  logs,
  setLogs,
}) => (
  <section
    aria-label="Diagnostic logs"
    className="w-full h-full flex flex-col vol-surface vol-t1 border-t vol-ring font-mono text-xs overflow-hidden"
  >
    <div className="min-h-10 vol-elev border-b vol-ring px-4 flex justify-between items-center gap-3 shrink-0">
      <div className="flex items-center gap-2 vol-accent font-black">
        <TerminalIcon className="w-4 h-4" /> DIAGNOSTIC LOG
      </div>
      <button
        onClick={() => setLogs([])}
        className="icon-btn vol-t2"
        aria-label="Clear diagnostic logs"
        title="Clear diagnostic logs"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
    <p className="px-4 py-3 vol-t2">
      Shell execution is unavailable. An isolated runtime is required to run
      commands.
    </p>
    <div
      role="log"
      aria-label="Workspace diagnostic output"
      className="flex-1 p-4 overflow-y-auto select-text"
    >
      {logs.length ? (
        logs.map((log, index) => (
          <div key={index} className="whitespace-pre-wrap break-words">
            {log}
          </div>
        ))
      ) : (
        <p className="vol-t2">No diagnostic logs.</p>
      )}
    </div>
  </section>
);
