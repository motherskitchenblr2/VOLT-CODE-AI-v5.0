/**
 * INFINITE SESSION PERSISTENCE — Never Lose State, Ever
 *
 * Local-first. CRDT-based. Survives crashes, reboots, years.
 * No time bars. No time limits. No gaps.
 */

import { EventEmitter } from "eventemitter3";

// ============================================================================
// TYPES
// ============================================================================

export interface SessionSnapshot {
  id: string;
  timestamp: number;
  version: number;
  data: SessionData;
  checksum: string;
}

export interface SessionData {
  // Editor state
  editor: {
    code: string;
    language: string;
    cursor: { line: number; column: number };
    selection: {
      start: { line: number; column: number };
      end: { line: number; column: number };
    } | null;
    scrollPosition: { top: number; left: number };
    openFiles: string[];
    activeFile: string;
    splitView: boolean;
    showAgentChat: boolean;
    showConfigSheet: boolean;
  };

  // Agent state
  agents: {
    activeSquad: string[];
    squadConfig: Record<string, any>;
    sharedMemory: any;
    agentStates: Record<string, any>;
  };

  // Terminal
  terminal: {
    logs: string[];
    history: string[];
    cursor: { line: number; column: number };
  };

  // Git
  git: {
    repoPath: string;
    branch: string;
    token: string;
    loadedFilePath: string;
    loadedFileSha: string;
  };

  // Sessions history
  sessions: Array<{
    id: string;
    timestamp: string;
    language: string;
    originalCode: string;
    fixedCode: string;
    issues: any[];
    summary: string;
    tokensUsed: number;
    modelUsed: string;
  }>;

  // Settings
  settings: {
    selectedModel: any;
    selectedPlugin: string;
    selectedSkill: string;
    agentMode: string;
    autoApplyFixes: boolean;
    enableSentinel: boolean;
    showTokenUsage: boolean;
    debounceDelay: number;
    theme: string;
  };

  // UI State
  ui: {
    activeTab: string;
    showDiff: boolean;
    showReport: boolean;
    showAgentChat: boolean;
    showConfigSheet: boolean;
    showTokenPanel: boolean;
    splitView: boolean;
    isFullscreen: boolean;
  };

  // Checkpoints
  checkpoints: Array<{
    checkpointId: string;
    filePath: string;
    createdAt: string;
  }>;

  // Vault
  vault: {
    stored: boolean;
    syncState: string;
  };

  // Sentinel
  sentinel: {
    enabled: boolean;
    issues: any[];
    riskScore: number;
  };
}

export interface PersistenceConfig {
  // Storage
  storageKey: string;
  maxSnapshots: number;
  snapshotIntervalMs: number;
  maxStorageMB: number;

  // CRDT
  enableCRDT: boolean;
  crdtSyncIntervalMs: number;

  // Compression
  enableCompression: boolean;
  compressionThreshold: number; // bytes

  // Persistence
  persistToLocalStorage: boolean;
  persistToIndexedDB: boolean;
  persistToFileSystem: boolean; // For Tauri/Electron

  // Recovery
  autoRecover: boolean;
  maxRecoveryAttempts: number;
}

// ============================================================================
// COMPRESSION UTILITIES
// ============================================================================

class Compression {
  static async compress(data: string): Promise<string> {
    if (typeof CompressionStream !== "undefined") {
      const stream = new CompressionStream("gzip");
      const writer = stream.writable.getWriter();
      const reader = stream.readable.getReader();

      writer.write(new TextEncoder().encode(data));
      writer.close();

      const chunks: Uint8Array[] = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) chunks.push(value);
      }

      const compressed = new Uint8Array(
        chunks.reduce((acc, chunk) => acc + chunk.length, 0),
      );
      let offset = 0;
      for (const chunk of chunks) {
        compressed.set(chunk, offset);
        offset += chunk.length;
      }

      return btoa(String.fromCharCode(...compressed));
    }
    return data; // Fallback
  }

  static async decompress(data: string): Promise<string> {
    if (typeof DecompressionStream !== "undefined") {
      const binary = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
      const stream = new DecompressionStream("gzip");
      const writer = stream.writable.getWriter();
      const reader = stream.readable.getReader();

      writer.write(binary);
      writer.close();

      const chunks: Uint8Array[] = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) chunks.push(value);
      }

      const decompressed = new Uint8Array(
        chunks.reduce((acc, chunk) => acc + chunk.length, 0),
      );
      let offset = 0;
      for (const chunk of chunks) {
        decompressed.set(chunk, offset);
        offset += chunk.length;
      }

      return new TextDecoder().decode(decompressed);
    }
    return data; // Fallback
  }
}

// ============================================================================
// CRDT IMPLEMENTATION (Simplified - uses Yjs in production)
// ============================================================================

interface CRDTOperation {
  id: string;
  type: "insert" | "delete" | "update";
  path: string[];
  value?: any;
  timestamp: number;
  author: string;
  clock: number; // Lamport clock
}

class SimpleCRDT {
  private state: Map<string, any> = new Map();
  private clock: number = 0;
  private author: string;
  private history: CRDTOperation[] = [];
  private peers: Map<string, number> = new Map(); // peerId -> clock

  constructor(author: string) {
    this.author = author;
  }

  set(path: string[], value: any): CRDTOperation {
    this.clock++;
    const op: CRDTOperation = {
      id: `op_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      type: "update",
      path,
      value,
      timestamp: Date.now(),
      author: this.author,
      clock: this.clock,
    };
    this.applyOp(op);
    this.history.push(op);
    return op;
  }

  delete(path: string[]): CRDTOperation {
    this.clock++;
    const op: CRDTOperation = {
      id: `op_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      type: "delete",
      path,
      timestamp: Date.now(),
      author: this.author,
      clock: this.clock,
    };
    this.applyOp(op);
    this.history.push(op);
    return op;
  }

  insert(path: string[], index: number, value: any): CRDTOperation {
    this.clock++;
    const op: CRDTOperation = {
      id: `op_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      type: "insert",
      path,
      value: { index, value },
      timestamp: Date.now(),
      author: this.author,
      clock: this.clock,
    };
    this.applyOp(op);
    this.history.push(op);
    return op;
  }

  private applyOp(op: CRDTOperation): void {
    const path = op.path.join(".");
    switch (op.type) {
      case "update":
        this.state.set(path, op.value);
        break;
      case "delete":
        this.state.delete(path);
        break;
      case "insert":
        // Handle array insertion
        const arr = this.state.get(path) || [];
        if (op.value && typeof op.value === "object" && "index" in op.value) {
          arr.splice((op.value as any).index, 0, (op.value as any).value);
          this.state.set(path, arr);
        }
        break;
    }
  }

  merge(otherOps: CRDTOperation[]): void {
    for (const op of otherOps) {
      // Update peer clock
      const peerClock = this.peers.get(op.author) || 0;
      if (op.clock > peerClock) {
        this.peers.set(op.author, op.clock);
        this.applyOp(op);
        this.history.push(op);
      }
    }
    // Sort history by timestamp
    this.history.sort((a, b) => a.timestamp - b.timestamp);
  }

  getState(): Map<string, any> {
    return new Map(this.state);
  }

  getOperationsSince(clock: number): CRDTOperation[] {
    return this.history.filter((op) => op.clock > clock);
  }

  toJSON(): string {
    return JSON.stringify({
      state: Object.fromEntries(this.state),
      clock: this.clock,
      author: this.author,
      history: this.history.slice(-1000), // Keep last 1000 ops
    });
  }

  static fromJSON(json: string, author: string): SimpleCRDT {
    const data = JSON.parse(json);
    const crdt = new SimpleCRDT(author);
    crdt.state = new Map(Object.entries(data.state));
    crdt.clock = data.clock;
    crdt.history = data.history || [];
    return crdt;
  }
}

// ============================================================================
// INFINITE SESSION MANAGER
// ============================================================================

export class InfiniteSessionManager extends EventEmitter {
  private config: PersistenceConfig;
  private crdt: SimpleCRDT;
  private currentSnapshot: SessionSnapshot | null = null;
  private snapshotHistory: SessionSnapshot[] = [];
  private autoSaveInterval: NodeJS.Timeout | null = null;
  private crdtSyncInterval: NodeJS.Timeout | null = null;
  private recoveryAttempts: number = 0;
  public isInitialized: boolean = false;
  private pendingWrites: Map<string, Promise<void>> = new Map();

  constructor(config: Partial<PersistenceConfig> = {}) {
    super();
    this.config = {
      storageKey: "volt_infinite_session",
      maxSnapshots: 100,
      snapshotIntervalMs: 30000, // 30 seconds
      maxStorageMB: 100,
      enableCRDT: true,
      crdtSyncIntervalMs: 5000,
      enableCompression: true,
      compressionThreshold: 10240, // 10KB
      persistToLocalStorage: true,
      persistToIndexedDB: true,
      persistToFileSystem: false,
      autoRecover: true,
      maxRecoveryAttempts: 3,
      ...config,
    };

    this.crdt = new SimpleCRDT("session-manager");
  }

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  async initialize(initialData?: Partial<SessionData>): Promise<void> {
    if (this.isInitialized) return;

    console.log("[InfiniteSession] Initializing...");

    // Try to recover
    if (this.config.autoRecover) {
      await this.recover();
    }

    // Initialize with provided data or defaults
    if (initialData) {
      this.applyData(initialData);
    } else if (!this.currentSnapshot) {
      this.applyData(this.getDefaultData());
    }

    // Start auto-save
    this.startAutoSave();

    // Start CRDT sync
    if (this.config.enableCRDT) {
      this.startCRDTSync();
    }

    this.isInitialized = true;
    this.emit("initialized", this.getCurrentData());
    console.log("[InfiniteSession] Initialized successfully");
  }

  private applyData(data: Partial<SessionData>): void {
    const fullData = { ...this.getDefaultData(), ...data };
    this.createSnapshot(fullData);
  }

  private getDefaultData(): SessionData {
    return {
      editor: {
        code: "",
        language: "javascript",
        cursor: { line: 1, column: 0 },
        selection: null,
        scrollPosition: { top: 0, left: 0 },
        openFiles: [],
        activeFile: "",
        splitView: false,
        showAgentChat: false,
        showConfigSheet: false,
      },
      agents: {
        activeSquad: [],
        squadConfig: {},
        sharedMemory: {},
        agentStates: {},
      },
      terminal: {
        logs: ["[SYSTEM] Infinite Session initialized"],
        history: [],
        cursor: { line: 0, column: 0 },
      },
      git: {
        repoPath: "motherskitchenblr2/VOLT-CODE-AI-v5.0",
        branch: "main",
        token: "",
        loadedFilePath: "",
        loadedFileSha: "",
      },
      sessions: [],
      settings: {
        selectedModel: null,
        selectedPlugin: "Test Runner",
        selectedSkill: "Syntax Repair",
        agentMode: "manual",
        autoApplyFixes: false,
        enableSentinel: false,
        showTokenUsage: true,
        debounceDelay: 2500,
        theme: "dark",
      },
      ui: {
        activeTab: "editor",
        showDiff: false,
        showReport: false,
        showAgentChat: false,
        showConfigSheet: false,
        showTokenPanel: false,
        splitView: false,
        isFullscreen: false,
      },
      checkpoints: [],
      vault: { stored: false, syncState: "idle" },
      sentinel: { enabled: false, issues: [], riskScore: 0 },
    };
  }

  // ============================================================================
  // SNAPSHOT MANAGEMENT
  // ============================================================================

  private createSnapshot(data: SessionData): SessionSnapshot {
    data = { ...data, git: { ...data.git, token: "" } };
    const json = JSON.stringify(data);
    const checksum = this.calculateChecksum(json);

    const snapshot: SessionSnapshot = {
      id: `snap_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      timestamp: Date.now(),
      version: (this.currentSnapshot?.version || 0) + 1,
      data,
      checksum,
    };

    this.currentSnapshot = snapshot;
    this.snapshotHistory.push(snapshot);

    // Trim history
    if (this.snapshotHistory.length > this.config.maxSnapshots) {
      this.snapshotHistory = this.snapshotHistory.slice(
        -this.config.maxSnapshots,
      );
    }

    // Persist
    this.persistSnapshot(snapshot);

    return snapshot;
  }

  private async persistSnapshot(snapshot: SessionSnapshot): Promise<void> {
    const writePromises: Promise<void>[] = [];

    if (this.config.persistToLocalStorage) {
      writePromises.push(this.persistToLocalStorage(snapshot));
    }
    if (this.config.persistToIndexedDB) {
      writePromises.push(this.persistToIndexedDB(snapshot));
    }
    if (this.config.persistToFileSystem) {
      writePromises.push(this.persistToFileSystem(snapshot));
    }

    await Promise.allSettled(writePromises);
  }

  private async persistToLocalStorage(
    snapshot: SessionSnapshot,
  ): Promise<void> {
    try {
      const key = `${this.config.storageKey}_${snapshot.id}`;
      let data = JSON.stringify(snapshot);

      if (
        this.config.enableCompression &&
        data.length > this.config.compressionThreshold
      ) {
        data = await Compression.compress(data);
        data = `COMPRESSED:${data}`;
      }

      localStorage.setItem(key, data);

      // Update index
      const index = this.getSnapshotIndex();
      index.push({
        id: snapshot.id,
        timestamp: snapshot.timestamp,
        version: snapshot.version,
      });
      if (index.length > this.config.maxSnapshots) {
        index.shift();
      }
      localStorage.setItem(
        `${this.config.storageKey}_index`,
        JSON.stringify(index),
      );
    } catch (error) {
      console.error("[InfiniteSession] LocalStorage persist failed:", error);
    }
  }

  private openSnapshotDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      // Version 1 could have been created by recovery without any stores.
      const request = indexedDB.open("VoltInfiniteSession", 2);
      let blocked = false;
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("snapshots")) {
          db.createObjectStore("snapshots", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("index")) {
          db.createObjectStore("index", { keyPath: "id" });
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        if (blocked) {
          db.close();
          return;
        }
        db.onversionchange = () => db.close();
        resolve(db);
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () => {
        blocked = true;
        reject(new Error("IndexedDB upgrade is blocked by another open tab"));
      };
    });
  }

  private async persistToIndexedDB(snapshot: SessionSnapshot): Promise<void> {
    if (typeof indexedDB === "undefined") return;
    const db = await this.openSnapshotDatabase();
    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction("snapshots", "readwrite");
        transaction.objectStore("snapshots").put(snapshot);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () =>
          reject(transaction.error ?? new Error("IndexedDB write aborted"));
      });
    } finally {
      db.close();
    }
  }

  private async persistToFileSystem(snapshot: SessionSnapshot): Promise<void> {
    // For Tauri/Electron - would use FS API
    // Placeholder for desktop app integration
  }

  private getSnapshotIndex(): Array<{
    id: string;
    timestamp: number;
    version: number;
  }> {
    try {
      const index = localStorage.getItem(`${this.config.storageKey}_index`);
      return index ? JSON.parse(index) : [];
    } catch {
      return [];
    }
  }

  // ============================================================================
  // PUBLIC API
  // ============================================================================

  getCurrentData(): SessionData {
    return this.currentSnapshot?.data || this.getDefaultData();
  }

  getCurrentSnapshot(): SessionSnapshot | null {
    return this.currentSnapshot;
  }

  getHistory(): SessionSnapshot[] {
    return [...this.snapshotHistory];
  }

  // Update methods - called from UI
  updateEditor(editor: Partial<SessionData["editor"]>): void {
    this.update((data) => {
      data.editor = { ...data.editor, ...editor };
    });
  }

  updateAgents(agents: Partial<SessionData["agents"]>): void {
    this.update((data) => {
      data.agents = { ...data.agents, ...agents };
    });
  }

  updateTerminal(terminal: Partial<SessionData["terminal"]>): void {
    this.update((data) => {
      data.terminal = { ...data.terminal, ...terminal };
    });
  }

  updateGit(git: Partial<SessionData["git"]>): void {
    this.update((data) => {
      data.git = { ...data.git, ...git };
    });
  }

  addSession(session: SessionData["sessions"][0]): void {
    this.update((data) => {
      data.sessions.unshift(session);
      if (data.sessions.length > 1000)
        data.sessions = data.sessions.slice(0, 1000);
    });
  }

  updateSettings(settings: Partial<SessionData["settings"]>): void {
    this.update((data) => {
      data.settings = { ...data.settings, ...settings };
    });
  }

  updateUI(ui: Partial<SessionData["ui"]>): void {
    this.update((data) => {
      data.ui = { ...data.ui, ...ui };
    });
  }

  addCheckpoint(checkpoint: SessionData["checkpoints"][0]): void {
    this.update((data) => {
      data.checkpoints.unshift(checkpoint);
      if (data.checkpoints.length > 100)
        data.checkpoints = data.checkpoints.slice(0, 100);
    });
  }

  updateVault(vault: Partial<SessionData["vault"]>): void {
    this.update((data) => {
      data.vault = { ...data.vault, ...vault };
    });
  }

  updateSentinel(sentinel: Partial<SessionData["sentinel"]>): void {
    this.update((data) => {
      data.sentinel = { ...data.sentinel, ...sentinel };
    });
  }

  private update(mutator: (data: SessionData) => void): void {
    if (!this.currentSnapshot) return;

    const newData = JSON.parse(JSON.stringify(this.currentSnapshot.data));
    mutator(newData);
    this.createSnapshot(newData);
    this.emit("updated", newData);
  }

  // ============================================================================
  // RECOVERY
  // ============================================================================

  async recover(): Promise<boolean> {
    console.log("[InfiniteSession] Attempting recovery...");

    const strategies = [
      () => this.recoverFromLocalStorage(),
      () => this.recoverFromIndexedDB(),
      () => this.recoverFromFileSystem(),
    ];

    for (
      let attempt = 0;
      attempt < this.config.maxRecoveryAttempts;
      attempt++
    ) {
      for (const strategy of strategies) {
        try {
          const snapshot = await strategy();
          if (snapshot) {
            const data = {
              ...snapshot.data,
              git: { ...snapshot.data.git, token: "" },
            };
            const sanitized = {
              ...snapshot,
              data,
              checksum: this.calculateChecksum(JSON.stringify(data)),
            };
            this.currentSnapshot = sanitized;
            this.snapshotHistory = [sanitized];
            this.emit("recovered", {
              source: strategy.name,
              snapshot: sanitized,
            });
            console.log(`[InfiniteSession] Recovered from ${strategy.name}`);
            return true;
          }
        } catch (error) {
          console.warn(
            `[InfiniteSession] Recovery strategy ${strategy.name} failed:`,
            error,
          );
        }
      }
    }

    this.recoveryAttempts++;
    if (this.recoveryAttempts >= this.config.maxRecoveryAttempts) {
      console.error("[InfiniteSession] All recovery attempts failed");
      this.emit("recoveryFailed");
      return false;
    }

    return false;
  }

  private async recoverFromLocalStorage(): Promise<SessionSnapshot | null> {
    const index = this.getSnapshotIndex();
    if (index.length === 0) return null;

    // Get latest snapshot
    const latest = index[index.length - 1];
    const key = `${this.config.storageKey}_${latest.id}`;
    const data = localStorage.getItem(key);

    if (!data) return null;

    let parsed: SessionSnapshot;
    if (data.startsWith("COMPRESSED:")) {
      const compressed = data.slice(11);
      const decompressed = await Compression.decompress(compressed);
      parsed = JSON.parse(decompressed);
    } else {
      parsed = JSON.parse(data);
    }

    // Verify checksum
    const json = JSON.stringify(parsed.data);
    if (this.calculateChecksum(json) !== parsed.checksum) {
      throw new Error("Checksum mismatch");
    }

    return parsed;
  }

  private async recoverFromIndexedDB(): Promise<SessionSnapshot | null> {
    if (typeof indexedDB === "undefined") return null;
    const db = await this.openSnapshotDatabase();
    try {
      return await new Promise<SessionSnapshot | null>((resolve, reject) => {
        const transaction = db.transaction("snapshots", "readonly");
        const request = transaction.objectStore("snapshots").getAll();
        request.onsuccess = () => {
          const snapshots = request.result as SessionSnapshot[];
          const valid = snapshots.filter(
            (snapshot) =>
              snapshot?.data &&
              this.calculateChecksum(JSON.stringify(snapshot.data)) ===
                snapshot.checksum,
          );
          resolve(valid.sort((a, b) => b.timestamp - a.timestamp)[0] ?? null);
        };
        request.onerror = () => reject(request.error);
        transaction.onabort = () =>
          reject(transaction.error ?? new Error("IndexedDB read aborted"));
      });
    } finally {
      db.close();
    }
  }

  private async recoverFromFileSystem(): Promise<SessionSnapshot | null> {
    // For Tauri/Electron
    return null;
  }

  // ============================================================================
  // AUTO-SAVE & CRDT SYNC
  // ============================================================================

  private startAutoSave(): void {
    this.autoSaveInterval = setInterval(() => {
      if (this.currentSnapshot) {
        this.createSnapshot(this.currentSnapshot.data);
      }
    }, this.config.snapshotIntervalMs);
  }

  private startCRDTSync(): void {
    this.crdtSyncInterval = setInterval(() => {
      this.syncCRDT();
    }, this.config.crdtSyncIntervalMs);
  }

  private syncCRDT(): void {
    // In real implementation, would sync with peers
    // For now, just emit sync event
    this.emit("crdtSync", { clock: this.crdt.getState().size });
  }

  mergeCRDTOperations(operations: CRDTOperation[]): void {
    this.crdt.merge(operations);
    this.emit("crdtMerged", { count: operations.length });
  }

  getCRDTOperationsSince(clock: number): CRDTOperation[] {
    return this.crdt.getOperationsSince(clock);
  }

  // ============================================================================
  // EXPORT / IMPORT
  // ============================================================================

  async exportSession(): Promise<string> {
    const data = {
      snapshot: this.currentSnapshot,
      history: this.snapshotHistory,
      crdt: this.crdt.toJSON(),
      exportedAt: Date.now(),
      version: "1.0",
    };
    return JSON.stringify(data);
  }

  async importSession(json: string): Promise<void> {
    const data = JSON.parse(json);

    const sanitizeSnapshot = (snapshot: SessionSnapshot): SessionSnapshot => {
      if (!snapshot?.data?.git) throw new Error("Invalid session snapshot");
      const sanitizedData = {
        ...snapshot.data,
        git: { ...snapshot.data.git, token: "" },
      };
      return {
        ...snapshot,
        data: sanitizedData,
        checksum: this.calculateChecksum(JSON.stringify(sanitizedData)),
      };
    };
    if (!data.snapshot) throw new Error("Session snapshot is required");
    this.currentSnapshot = sanitizeSnapshot(data.snapshot);
    this.snapshotHistory = Array.isArray(data.history)
      ? data.history.map(sanitizeSnapshot)
      : [this.currentSnapshot];
    if (data.crdt) {
      this.crdt = SimpleCRDT.fromJSON(data.crdt, "imported");
    }

    this.emit("imported", { snapshotCount: this.snapshotHistory.length });
    await this.persistSnapshot(this.currentSnapshot!);
  }

  // ============================================================================
  // UTILITIES
  // ============================================================================

  private calculateChecksum(data: string): string {
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return hash.toString(16);
  }

  getStorageStats(): {
    snapshots: number;
    localStorageBytes: number;
    indexedDBCount: number;
    crdtOps: number;
    oldestSnapshot: number;
    newestSnapshot: number;
  } {
    let localStorageBytes = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(this.config.storageKey)) {
        localStorageBytes += localStorage.getItem(key)?.length || 0;
      }
    }

    return {
      snapshots: this.snapshotHistory.length,
      localStorageBytes,
      indexedDBCount: 0, // Would need async check
      crdtOps: this.crdt.getOperationsSince(0).length,
      oldestSnapshot: this.snapshotHistory[0]?.timestamp || 0,
      newestSnapshot:
        this.snapshotHistory[this.snapshotHistory.length - 1]?.timestamp || 0,
    };
  }

  clearAll(): void {
    // Clear localStorage
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith(this.config.storageKey)) {
        localStorage.removeItem(key);
      }
    }

    // Clear IndexedDB
    if (typeof indexedDB !== "undefined") {
      indexedDB.deleteDatabase("VoltInfiniteSession");
    }

    // Reset state
    this.currentSnapshot = null;
    this.snapshotHistory = [];
    this.crdt = new SimpleCRDT("session-manager");
    this.recoveryAttempts = 0;

    this.emit("cleared");
  }

  destroy(): void {
    if (this.autoSaveInterval) clearInterval(this.autoSaveInterval);
    if (this.crdtSyncInterval) clearInterval(this.crdtSyncInterval);
    this.removeAllListeners();
  }
}

// ============================================================================
// REACT HOOK
// ============================================================================

import { useEffect, useState, useCallback, useRef } from "react";

export function useInfiniteSession(): [
  SessionData,
  InfiniteSessionManager,
  {
    updateEditor: (editor: Partial<SessionData["editor"]>) => void;
    updateAgents: (agents: Partial<SessionData["agents"]>) => void;
    updateTerminal: (terminal: Partial<SessionData["terminal"]>) => void;
    updateGit: (git: Partial<SessionData["git"]>) => void;
    addSession: (session: SessionData["sessions"][0]) => void;
    updateSettings: (settings: Partial<SessionData["settings"]>) => void;
    updateUI: (ui: Partial<SessionData["ui"]>) => void;
    addCheckpoint: (checkpoint: SessionData["checkpoints"][0]) => void;
    updateVault: (vault: Partial<SessionData["vault"]>) => void;
    updateSentinel: (sentinel: Partial<SessionData["sentinel"]>) => void;
    exportSession: () => Promise<string>;
    importSession: (json: string) => Promise<void>;
    clearAll: () => void;
    getStorageStats: () => ReturnType<
      InfiniteSessionManager["getStorageStats"]
    >;
  },
] {
  const [data, setData] = useState<SessionData>(() =>
    infiniteSessionManager.getCurrentData(),
  );
  const managerRef = useRef(infiniteSessionManager);

  useEffect(() => {
    const handler = (newData: SessionData) => {
      setData(newData);
    };
    infiniteSessionManager.on("updated", handler);
    return () => {
      infiniteSessionManager.off("updated", handler);
    };
  }, []);

  // Initialize on mount
  useEffect((): void => {
    if (!infiniteSessionManager.isInitialized) {
      void infiniteSessionManager.initialize().catch(console.error);
    }
  }, []);

  const updateEditor = useCallback((editor: Partial<SessionData["editor"]>) => {
    infiniteSessionManager.updateEditor(editor);
  }, []);

  const updateAgents = useCallback((agents: Partial<SessionData["agents"]>) => {
    infiniteSessionManager.updateAgents(agents);
  }, []);

  const updateTerminal = useCallback(
    (terminal: Partial<SessionData["terminal"]>) => {
      infiniteSessionManager.updateTerminal(terminal);
    },
    [],
  );

  const updateGit = useCallback((git: Partial<SessionData["git"]>) => {
    infiniteSessionManager.updateGit(git);
  }, []);

  const addSession = useCallback((session: SessionData["sessions"][0]) => {
    infiniteSessionManager.addSession(session);
  }, []);

  const updateSettings = useCallback(
    (settings: Partial<SessionData["settings"]>) => {
      infiniteSessionManager.updateSettings(settings);
    },
    [],
  );

  const updateUI = useCallback((ui: Partial<SessionData["ui"]>) => {
    infiniteSessionManager.updateUI(ui);
  }, []);

  const addCheckpoint = useCallback(
    (checkpoint: SessionData["checkpoints"][0]) => {
      infiniteSessionManager.addCheckpoint(checkpoint);
    },
    [],
  );

  const updateVault = useCallback((vault: Partial<SessionData["vault"]>) => {
    infiniteSessionManager.updateVault(vault);
  }, []);

  const updateSentinel = useCallback(
    (sentinel: Partial<SessionData["sentinel"]>) => {
      infiniteSessionManager.updateSentinel(sentinel);
    },
    [],
  );

  const exportSession = useCallback(async () => {
    return infiniteSessionManager.exportSession();
  }, []);

  const importSession = useCallback(async (json: string) => {
    await infiniteSessionManager.importSession(json);
  }, []);

  const clearAll = useCallback(() => {
    infiniteSessionManager.clearAll();
  }, []);

  const getStorageStats = useCallback(() => {
    return infiniteSessionManager.getStorageStats();
  }, []);

  return [
    data,
    infiniteSessionManager,
    {
      updateEditor,
      updateAgents,
      updateTerminal,
      updateGit,
      addSession,
      updateSettings,
      updateUI,
      addCheckpoint,
      updateVault,
      updateSentinel,
      exportSession,
      importSession,
      clearAll,
      getStorageStats,
    },
  ];
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

export const infiniteSessionManager = new InfiniteSessionManager({
  storageKey: "volt_infinite_session",
  maxSnapshots: 200,
  snapshotIntervalMs: 15000, // 15 seconds
  maxStorageMB: 200,
  enableCRDT: true,
  crdtSyncIntervalMs: 3000,
  enableCompression: true,
  compressionThreshold: 5120, // 5KB
  persistToLocalStorage: true,
  persistToIndexedDB: true,
  persistToFileSystem: false,
  autoRecover: true,
  maxRecoveryAttempts: 5,
});

// Auto-save to localStorage for critical fields
setInterval(() => {
  try {
    const data = infiniteSessionManager.getCurrentData();
    const critical = {
      editor: data.editor,
      agents: data.agents,
      terminal: data.terminal,
      git: data.git,
      settings: data.settings,
      ui: data.ui,
      checkpoints: data.checkpoints,
      vault: data.vault,
      sentinel: data.sentinel,
    };
    localStorage.setItem(
      "volt_infinite_session_critical",
      JSON.stringify(critical),
    );
  } catch (error) {
    console.error("[InfiniteSession] Critical save failed:", error);
  }
}, 5000); // Every 5 seconds for critical data

export default infiniteSessionManager;
