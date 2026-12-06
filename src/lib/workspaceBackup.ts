const BACKUP_KEYS = new Set([
  "volt-theme",
  "volt_github_repo",
  "volt_github_branch",
  "volt_admin_max_threads",
  "volt_consensus_weights",
  "volt_onboarded",
  "codeSessions",
]);

export function isBackupKey(key: string): boolean {
  return BACKUP_KEYS.has(key) || /^backup_ck_[a-z0-9_]+$/i.test(key);
}

export function collectWorkspaceBackup(
  storage: Storage,
): Record<string, string> {
  const data: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key || !isBackupKey(key)) continue;
    const value = storage.getItem(key);
    if (value !== null) data[key] = value;
  }
  return data;
}

export function parseWorkspaceBackup(raw: string): Record<string, string> {
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    throw new Error("Invalid backup");
  const wrapper = parsed as { source?: unknown; data?: unknown };
  if (
    wrapper.source !== "volt-workspace-backup" &&
    wrapper.source !== "volt-crash-recovery"
  )
    throw new Error("Unrecognized backup");
  if (
    !wrapper.data ||
    typeof wrapper.data !== "object" ||
    Array.isArray(wrapper.data)
  )
    throw new Error("Invalid backup data");
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(wrapper.data)) {
    if (isBackupKey(key) && typeof value === "string") result[key] = value;
  }
  return result;
}
