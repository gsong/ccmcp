import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CONFIG_FILE_EXTENSION } from "./constants.js";

export function parsePackageVersion(packageJson: unknown): string {
  if (
    typeof packageJson !== "object" ||
    packageJson === null ||
    !("version" in packageJson) ||
    typeof packageJson.version !== "string" ||
    packageJson.version.length === 0
  ) {
    throw new Error("Invalid package.json: missing or invalid version field");
  }
  return packageJson.version;
}

export function getPackageVersion(): string {
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const packageJson: unknown = JSON.parse(
    readFileSync(join(__dirname, "../package.json"), "utf8"),
  );
  return parsePackageVersion(packageJson);
}

export function formatErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

/** Format a count with the corresponding singular or plural label. */
export function pluralize(
  count: number,
  singular: string,
  plural = `${singular}s`,
): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function formatConfigDisplayName(
  filename: string,
  serverNames: string[],
): string {
  // Remove config extension from filename for display
  const baseFilename = filename.toLowerCase().endsWith(CONFIG_FILE_EXTENSION)
    ? filename.slice(0, -CONFIG_FILE_EXTENSION.length)
    : filename;

  if (serverNames.length === 0) {
    return baseFilename;
  }

  if (serverNames.length === 1 && serverNames[0] === baseFilename) {
    // Single server matching filename - show only server name
    return serverNames[0];
  }

  if (serverNames.length === 1) {
    // Single server not matching filename - show filename → server-name
    return `${baseFilename} → ${serverNames[0]}`;
  }

  // Multiple servers - show filename → server1, server2, ...
  return `${baseFilename} → ${serverNames.join(", ")}`;
}
