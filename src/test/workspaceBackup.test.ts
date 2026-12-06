import { beforeEach, describe, expect, it } from "vitest";
import {
  collectWorkspaceBackup,
  parseWorkspaceBackup,
} from "../lib/workspaceBackup";

describe("workspace backup", () => {
  beforeEach(() => localStorage.clear());

  it("exports only explicitly supported workspace entries", () => {
    localStorage.setItem("volt_github_token", "private-token");
    localStorage.setItem("volt_groq_key", "private-key");
    localStorage.setItem(
      "volt_infinite_session_snap_1",
      "legacy snapshot containing token",
    );
    localStorage.setItem("codeSessions", "[]");
    localStorage.setItem("backup_ck_a_1", '{"content":"draft"}');
    expect(collectWorkspaceBackup(localStorage)).toEqual({
      codeSessions: "[]",
      backup_ck_a_1: '{"content":"draft"}',
    });
  });

  it("ignores credentials from legacy imports and rejects unrelated files", () => {
    expect(
      parseWorkspaceBackup(
        JSON.stringify({
          source: "volt-workspace-backup",
          data: { volt_github_token: "secret", "volt-theme": "day" },
        }),
      ),
    ).toEqual({ "volt-theme": "day" });
    expect(() => parseWorkspaceBackup('{"data":{}}')).toThrow();
  });
});
