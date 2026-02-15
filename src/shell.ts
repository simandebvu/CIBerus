import { spawnSync, SpawnSyncOptions } from "node:child_process";

export interface ShellResult {
  ok: boolean;
  code: number | null;
  stdout: string;
  stderr: string;
  error?: Error;
}

export function run(
  cmd: string,
  args: string[] = [],
  options: SpawnSyncOptions = {}
): ShellResult {
  const result = spawnSync(cmd, args, {
    encoding: "utf8",
    ...options
  });

  const shellResult: ShellResult = {
    ok: result.status === 0,
    code: result.status,
    stdout: (result.stdout as string || "").trim(),
    stderr: (result.stderr as string || "").trim()
  };

  if (result.error) {
    shellResult.error = result.error;
  }

  return shellResult;
}
