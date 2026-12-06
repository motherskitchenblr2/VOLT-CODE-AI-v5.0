import { afterEach, describe, expect, it, vi } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { InfiniteSessionManager } from "../persistence/InfiniteSession";

const open = (version: number) =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("VoltInfiniteSession", version);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

describe("IndexedDB session recovery", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("initializes the schema on first recovery", async () => {
    vi.stubGlobal("indexedDB", new IDBFactory());
    const manager = new InfiniteSessionManager({
      persistToLocalStorage: false,
      enableCRDT: false,
    });
    await manager.initialize();
    const db = await open(2);
    expect(db.objectStoreNames.contains("snapshots")).toBe(true);
    db.close();
    manager.destroy();
  });

  it("does not persist a GitHub token in new snapshots", async () => {
    const manager = new InfiniteSessionManager({
      autoRecover: false,
      persistToLocalStorage: false,
      persistToIndexedDB: false,
      enableCRDT: false,
    });
    await manager.initialize();
    manager.updateGit({ token: "private-token", branch: "feature" });
    expect(manager.getCurrentData().git.token).toBe("");
    expect(await manager.exportSession()).not.toContain("private-token");
    expect(manager.getCurrentData().git.branch).toBe("feature");
    manager.destroy();
  });

  it("repairs a version 1 database created without stores", async () => {
    vi.stubGlobal("indexedDB", new IDBFactory());
    const oldDb = await open(1);
    oldDb.close();
    const manager = new InfiniteSessionManager({
      persistToLocalStorage: false,
      enableCRDT: false,
    });
    await manager.initialize();
    const db = await open(2);
    expect(db.objectStoreNames.contains("snapshots")).toBe(true);
    db.close();
    manager.destroy();
  });
});
