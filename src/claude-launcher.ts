import { execFileSync, spawn } from "node:child_process";
import { accessSync, constants } from "node:fs";
import { quote } from "shell-quote";
import type { McpConfig } from "./mcp-scanner.js";
import { formatErrorMessage } from "./utils.js";

export interface LaunchOptions {
  selectedConfigs: McpConfig[];
  passthroughArgs: string[];
}

export async function launchClaudeCode(
  { selectedConfigs, passthroughArgs }: LaunchOptions,
  execFile: typeof execFileSync = execFileSync,
  execve: typeof process.execve = process.execve,
): Promise<number> {
  const args: string[] = [];

  // Add MCP config flags for each selected config
  for (const config of selectedConfigs) {
    args.push("--mcp-config", config.path);
  }

  // Add any passthrough arguments
  args.push(...passthroughArgs);

  // Replace the current process with Claude Code using exec syscall
  try {
    // Find the claude executable path
    const claudePath = execFile("which", ["claude"], {
      encoding: "utf8",
      stdio: "pipe",
    }).trim();

    console.log(`Executing: ${claudePath} ${args.join(" ")}`);

    // Flush stdio to ensure clean handover
    process.stdout.write("");
    process.stderr.write("");

    // Replace this process with claude, so claude is the terminal's own
    // program. A terminal that restarts programs, such as Rex, won't trust
    // claude's restart command while a wrapper process sits above it.
    // execve never returns: on failure Node aborts the process instead of
    // throwing. Check the path first, so a bad path reaches the catch below.
    if (execve) {
      accessSync(claudePath, constants.X_OK);
      return execve(claudePath, [claudePath, ...args], process.env);
    }

    // Node before 22.15 has no execve: run claude as a child and mirror its
    // exit. Build command with proper shell escaping using shell-quote
    const command = `exec ${quote([claudePath, ...args])}`;

    // Unlike Bun's spawn, Node's spawn with inherited stdio keeps keyboard
    // input reliable in claude
    const proc = spawn("sh", ["-c", command], {
      stdio: "inherit",
    });

    // Exit with the same code as Claude Code
    // NOTE: process.exit() is intentionally used here because we're in the context
    // of process replacement. These event handlers must terminate the parent process
    // after the spawned Claude Code process completes or fails.
    proc.on("exit", (code, signal) => {
      if (signal) {
        process.kill(process.pid, signal);
      } else {
        process.exit(code ?? 0);
      }
    });

    // Handle errors
    proc.on("error", (error) => {
      console.error(`Error: Failed to exec Claude Code: ${error.message}`);
      process.exit(1);
    });

    /**
     * Returns a Promise that never resolves because claude now owns the
     * terminal. The process exits via the 'exit' or 'error' handlers above,
     * not by resolving this Promise.
     *
     * The return type Promise<number> is maintained for API compatibility, but
     * in practice this function terminates the process before returning.
     */
    return new Promise<number>(() => {
      // Intentionally never resolves - process exits via event handlers
    });
  } catch (error: unknown) {
    const errorWithStatus = error as { status?: number; message?: string };
    const isCommandNotFound =
      errorWithStatus.status === 1 ||
      errorWithStatus.message?.includes("command not found");

    if (isCommandNotFound) {
      console.error(
        "Error: 'claude' command not found. Please ensure Claude Code is installed and in your PATH.",
      );
    } else {
      const errorMessage = formatErrorMessage(error);
      console.error(`Error: Failed to exec Claude Code: ${errorMessage}`);
    }
    return Promise.resolve(1);
  }
}
