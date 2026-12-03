#!/usr/bin/env node

import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, "..");

/**
 * Get git commits since the last tag
 */
function getCommitsSinceLastTag() {
  try {
    // Get the last tag
    const lastTag = execSync(
      'git describe --tags --abbrev=0 2>/dev/null || echo ""',
      {
        encoding: "utf8",
        cwd: projectRoot,
      },
    ).trim();

    // Get commits since last tag (or all commits if no tags exist)
    const range = lastTag ? `${lastTag}..HEAD` : "HEAD";
    const commits = execSync(`git log ${range} --oneline --no-merges`, {
      encoding: "utf8",
      cwd: projectRoot,
    }).trim();

    return { lastTag, commits };
  } catch (error) {
    console.error("Error getting git commits:", error.message);
    return { lastTag: "", commits: "" };
  }
}

/**
 * Parse conventional commits into categories
 */
function parseCommits(commitString) {
  if (!commitString) return {};

  const commits = commitString.split("\n").filter((line) => line.trim());
  const categories = {
    features: [],
    fixes: [],
    breaking: [],
    improvements: [],
    other: [],
  };

  commits.forEach((commit) => {
    const match = commit.match(/^[a-f0-9]+\s+(.+)$/);
    if (!match) return;

    const message = match[1];

    if (
      message.includes("BREAKING CHANGE") ||
      message.startsWith("feat!") ||
      message.startsWith("fix!")
    ) {
      categories.breaking.push(message);
    } else if (message.startsWith("feat:") || message.startsWith("feat(")) {
      categories.features.push(message);
    } else if (message.startsWith("fix:") || message.startsWith("fix(")) {
      categories.fixes.push(message);
    } else if (
      message.startsWith("perf:") ||
      message.startsWith("refactor:") ||
      message.startsWith("style:")
    ) {
      categories.improvements.push(message);
    } else {
      categories.other.push(message);
    }
  });

  return categories;
}

/**
 * Generate release notes using Claude CLI
 */
async function generateReleaseNotes(categories, _lastTag, newVersion) {
  const commitSummary = Object.entries(categories)
    .filter(([_, commits]) => commits.length > 0)
    .map(
      ([category, commits]) =>
        `${category.toUpperCase()}:\n${commits.map((c) => `- ${c.replace(/^[a-f0-9]+\s+/, "")}`).join("\n")}`,
    )
    .join("\n\n");

  if (!commitSummary) {
    return `## [${newVersion}] - ${new Date().toISOString().split("T")[0]}\n\nNo significant changes in this release.`;
  }

  const prompt = `Generate concise release notes for version ${newVersion} based on these conventional commits:

${commitSummary}

Requirements:
- Use markdown format with ## [${newVersion}] - ${new Date().toISOString().split("T")[0]} as header
- Group changes into sections: Features, Bug Fixes, Improvements, Breaking Changes
- Write brief, direct descriptions (one line per change)
- Use bullet points without bold formatting
- No marketing language or detailed explanations
- Focus on what changed, not implementation details

Example format:
## [1.2.0] - 2024-03-15

### Features
- Add new authentication system
- Support for configuration files

### Bug Fixes
- Fix memory leak in parser
- Resolve timeout issues

### Improvements
- Improve startup performance
- Update dependencies`;

  try {
    // Write prompt to temporary file
    const tempFile = join(projectRoot, ".tmp-release-prompt.txt");
    writeFileSync(tempFile, prompt);

    // Call Claude CLI in print mode, so it answers once and exits
    const claudeOutput = execSync(`claude -p < "${tempFile}"`, {
      encoding: "utf8",
      cwd: projectRoot,
    });

    // Clean up temp file
    execSync(`rm -f "${tempFile}"`, { cwd: projectRoot });

    const notes = extractReleaseNotes(claudeOutput);
    if (!notes) {
      console.warn("Claude output had no release header; using basic notes.");
      return generateBasicReleaseNotes(categories, newVersion);
    }
    return notes;
  } catch (error) {
    console.error("Error calling Claude CLI:", error.message);

    // Fallback to basic formatting
    return generateBasicReleaseNotes(categories, newVersion);
  }
}

/**
 * Keep only the release notes from Claude's reply: drop any commentary before
 * the "## [version]" header and any code fences wrapped around the notes.
 * Returns null when the reply has no header.
 */
function extractReleaseNotes(output) {
  const lines = output.split("\n");
  const start = lines.findIndex((line) => line.startsWith("## ["));
  if (start === -1) return null;

  return lines
    .slice(start)
    .filter((line) => !line.trim().startsWith("```"))
    .join("\n")
    .trim();
}

/**
 * Fallback basic release notes generator
 */
function generateBasicReleaseNotes(categories, newVersion) {
  const date = new Date().toISOString().split("T")[0];
  let notes = `## [${newVersion}] - ${date}\n\n`;

  if (categories.breaking.length > 0) {
    notes += `### Breaking Changes\n${categories.breaking.map((c) => `- ${c.replace(/^[^:]+:\s*/, "")}`).join("\n")}\n\n`;
  }

  if (categories.features.length > 0) {
    notes += `### Features\n${categories.features.map((c) => `- ${c.replace(/^feat[^:]*:\s*/, "")}`).join("\n")}\n\n`;
  }

  if (categories.fixes.length > 0) {
    notes += `### Bug Fixes\n${categories.fixes.map((c) => `- ${c.replace(/^fix[^:]*:\s*/, "")}`).join("\n")}\n\n`;
  }

  if (categories.improvements.length > 0) {
    notes += `### Improvements\n${categories.improvements.map((c) => `- ${c.replace(/^[^:]+:\s*/, "")}`).join("\n")}\n\n`;
  }

  if (categories.other.length > 0) {
    notes += `### Other Changes\n${categories.other.map((c) => `- ${c.replace(/^[^:]+:\s*/, "")}`).join("\n")}\n\n`;
  }

  return notes.trim();
}

/**
 * Update CHANGELOG.md
 */
function updateChangelog(releaseNotes) {
  const changelogPath = join(projectRoot, "CHANGELOG.md");
  let changelog = "";

  if (existsSync(changelogPath)) {
    changelog = readFileSync(changelogPath, "utf8");
  } else {
    changelog =
      "# Changelog\n\nAll notable changes to this project will be documented in this file.\n\n";
  }

  // Insert new release notes in the correct location
  const lines = changelog.split("\n");

  // Find the first existing version header (## [version])
  const firstVersionIndex = lines.findIndex(
    (line) => line.trim().startsWith("## [") && line.includes("]"),
  );

  if (firstVersionIndex > 0) {
    // Insert before the first existing version
    lines.splice(firstVersionIndex, 0, releaseNotes, "");
  } else {
    // No existing versions - find where to insert after header/description
    let insertIndex = lines.length;

    // Look for the description line and insert after it
    const descriptionIndex = lines.findIndex(
      (line) =>
        line.trim() && !line.startsWith("#") && !line.trim().match(/^## \[/),
    );

    if (descriptionIndex > 0) {
      // Insert after description, ensuring there's proper spacing
      insertIndex = descriptionIndex + 1;
      // Add spacing if the next line isn't empty
      if (lines[insertIndex]?.trim()) {
        lines.splice(insertIndex, 0, "", releaseNotes, "");
      } else {
        lines.splice(insertIndex, 0, releaseNotes, "");
      }
    } else {
      // Fallback: append to end
      lines.push("", releaseNotes);
    }
  }

  writeFileSync(changelogPath, lines.join("\n"));

  // Format the changelog with prettier
  try {
    execSync(`npx prettier --write "${changelogPath}"`, {
      cwd: projectRoot,
      stdio: "inherit",
    });
  } catch (error) {
    console.warn(
      "Warning: Failed to format CHANGELOG.md with prettier:",
      error.message,
    );
  }
}

/**
 * Main function
 */
async function main() {
  const newVersion = process.argv[2];
  if (!newVersion) {
    console.error("Usage: node generate-release-notes.js <version>");
    process.exit(1);
  }

  const { lastTag, commits } = getCommitsSinceLastTag();
  const categories = parseCommits(commits);
  const releaseNotes = await generateReleaseNotes(
    categories,
    lastTag,
    newVersion,
  );

  updateChangelog(releaseNotes);

  // Save release notes to temp file for git tag
  const tagNotesPath = join(projectRoot, ".tmp-tag-notes.txt");
  writeFileSync(tagNotesPath, releaseNotes);
}

main().catch(console.error);
