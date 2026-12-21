# Changelog

All notable changes to this project will be documented in this file.

## [v1.4.4] - 2026-12-21

### Bug Fixes

- Print startup errors as one line instead of a stack trace
- Shell-quote the Executing message so it can be copied and pasted

### Improvements

- Validate the version field when reading package.json
- Update JavaScript dependencies
- Update transitive cross-spawn dependency to 7.1.2
- Update jdx/mise-action to v5.6.1
- Document agent skills configuration for the issue tracker, triage labels, and domain docs

## [v1.4.3] - 2026-12-15

### Bug Fixes

- Replace the ccmcp process with claude instead of running claude as a child process
- Check that claude is executable before launching it, so a missing binary no longer crashes ccmcp

### Improvements

- Stop shipping type declarations with the CLI build
- Update dependencies
- Update GitHub Actions

## [v1.4.2] - 2026-12-03

### Bug Fixes

- Upgrade ink to v8, react to 19.3, and other dependencies
- Remove leaked commentary from the v1.4.1 changelog entry

### Improvements

- Update transitive vite and source-map-js dependencies to patched versions
- Keep model commentary and lost headings out of generated release notes
- Update GitHub Actions dependencies, including jdx/mise-action to v5

## [v1.4.1] - 2026-09-04

### Bug Fixes

- Bump transitive postcss and nanoid to patched versions
- Bump transitive vite and esbuild to patched versions

### Improvements

- Use an optional chain in ConfigPreview
- Read the bumped version from `pnpm version --json`
- Migrate the build from tsup to tsdown
- Upgrade pnpm to 12 and refresh dependencies
- Repin GitHub Actions to current releases
- Ignore local mise overrides
- Correct the @types/node override rationale
- Routine repository maintenance

## [v1.4.0] - 2026-06-14

### Bug Fixes

- Read bumped version from package.json in release script

### Improvements

- Decouple cache and config file extensions
- Extract shared constants
- Install zizmor via prebuilt binary instead of cargo
- Migrate pnpm config to pnpm-workspace.yaml
- Group renovate dependency updates by type
- Upgrade Node to 22 LTS, pnpm to 11, and all dependencies
- Update tsup target to node20
- Use .node-version file for Node.js version management
- Update GitHub Actions to latest versions
- Require 7-day minimum release age for dependencies

## [v1.3.0] - 2025-12-07

### Features

- Add actionlint for GitHub Actions workflow linting
- Update minimum Node.js version to 20 and add Node.js 24 support

### Improvements

- Reorganize npm scripts for clarity
- Upgrade all dependencies
- Pin GitHub Actions to commit SHAs with actions-up
- Prioritize major updates over minor and patch in Renovate

## [v1.2.2] - 2025-11-13

### Improvements

- Update all dependencies to latest versions
- Migrate from Vitest 3.2.4 to Vitest 4.0.3
- Update specifications to reflect current implementation

## [v1.2.1] - 2025-10-26

### Features

- Add zizmor security auditing for GitHub Actions workflows
- Add CI/CD pipeline for automated npm publishing

### Bug Fixes

- Replace import.meta.main with Node.js 18+ compatible detection

### Improvements

- Run CI workflow on all pull requests
- Remove manual npm publish scripts

## [v1.2.0] - 2025-10-15

### Bug Fixes

- Resolve CLI flag collisions with Claude Code passthrough

### Improvements

- Document git worktree support, TUI shortcuts, and cleanup behaviors

## [v1.1.0] - 2025-10-14

### Features

- Add git worktree support for shared selections

### Bug Fixes

- Isolate cache directories in parallel test execution
- Prefix unused cmd parameter with underscore in tests

## [v1.0.0] - 2025-10-13

### Features

- Add cleanup command to remove stale configurations

### Bug Fixes

- Move temp file cleanup after GitHub release creation

### Improvements

- Reorganize npm scripts with public/private separation

## [v0.6.0] - 2025-10-12

### Features

- Display version number in TUI header
- Add GitHub release creation to release script

### Bug Fixes

- Replace manual shell escaping with shell-quote library for safer command execution

### Improvements

- Apply minor code quality improvements
- Add TypeScript erasableSyntaxOnly and verbatimModuleSyntax flags
- Add dependency injection for better testability
- Centralize process.exit() handling for better testability
- Extract package version reading to shared utility
- Optimize bundle size with tsup

## [v0.5.0] - 2025-10-12

### Features

- Remember user's last MCP config selections per project
- Display config labels at full width by default
- Add reusable test helper infrastructure
- Add project specifications

### Bug Fixes

- Handle missing config directory per specification
- Restore vi.resetModules() call in config selection UI tests
- Replace non-null assertions with proper type narrowing in tests

### Improvements

- Remove 24 biome-ignore suppressions by improving test helper types
- Migrate claude-launcher tests to Vitest with improved mocking
- Adopt test helpers across multiple test files
- Remove unused replaceProcess option from claude-launcher
- Expand test coverage for ConfigSelector, mcp-scanner, and Claude Code launch behavior

## [v0.4.0] - 2025-09-24

### Features

- Improve UI display for MCP configurations
- Add support for optional type field in MCP server configuration
- Implement comprehensive MCP configuration schema validation
- Add demo GIF to README
- Add concurrency control to CI workflow to cancel previous runs

### Bug Fixes

- Remove duplicate filename display in config preview header
- Resolve React key warning in ConfigPreview
- Improve test command to handle multiple test files
- Correct changelog generation and structure

### Improvements

- Remove StatusIndicator component completely
- Enable stricter TypeScript settings
- Extract shared formatErrorMessage utility
- Add comprehensive tests for formatErrorMessage utility
- Add test step to GitHub Actions workflow

## [v0.3.1] - 2025-09-23

### Features

- Add prettier formatting to CHANGELOG.md generation

### Bug Fixes

- Fix CLI arguments not being properly passed through to Claude

### Improvements

- Improve CHANGELOG formatting with consistent spacing
- Update documentation for v0.3.0 TUI features

## [v0.3.0] - 2025-09-23

### Features

- Add Ink TUI for interactive config selection
- Hide invalid configs option when no invalid configs exist
- Add collapsible error details in TUI invalid configs view
- Improve TUI color scheme and visual clarity
- Support configurable MCP config directory location

### Bug Fixes

- Use unique cache keys per Node.js version in CI workflow

### Improvements

- Improve src/ code quality and error handling
- Simplify release notes generation output

## [v0.2.0] - 2025-09-22

### Features

- Add automated release script and notes generation system
- Read CLI version dynamically from package.json
- Add git tagging and npm publish scripts
- Add github-issue-creator agent configuration
- Add WebSearch permission and agent configurations

### Bug Fixes

- Use pnpm for publishing and add public access flag

### Improvements

- Improve build system with separate compile and check scripts
- Update dependencies and build scripts
- Add project documentation and configuration

## [v0.1.0] - 2025-09-22

Initial release
