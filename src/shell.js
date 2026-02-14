import { spawnSync } from "node:child_process";

export function run(cmd, args = [], options = {}) {
  const result = spawnSync(cmd, args, {
    encoding: "utf8",
    ...options
  });

  return {
    ok: result.status === 0,
    code: result.status,
    stdout: (result.stdout || "").trim(),
    stderr: (result.stderr || "").trim(),
    error: result.error
  };
}
