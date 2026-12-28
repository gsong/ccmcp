import { describe, expect, it } from "vitest";
import {
  formatConfigDisplayName,
  formatErrorMessage,
  getPackageVersion,
  parsePackageVersion,
  pluralize,
} from "../utils.js";

describe("Utility Functions", () => {
  describe("parsePackageVersion", () => {
    it("should return the version string", () => {
      expect(parsePackageVersion({ version: "1.2.3" })).toBe("1.2.3");
    });

    it.each([
      ["missing version", {}],
      ["non-string version", { version: 123 }],
      ["empty version", { version: "" }],
      ["null", null],
      ["non-object", "1.2.3"],
    ])("should throw for %s", (_label, packageJson) => {
      expect(() => parsePackageVersion(packageJson)).toThrow(
        "Invalid package.json: missing or invalid version field",
      );
    });
  });

  describe("getPackageVersion", () => {
    it("should return the version from package.json", () => {
      expect(getPackageVersion()).toMatch(/^\d+\.\d+\.\d+/);
    });
  });

  describe("formatErrorMessage", () => {
    it("should return error message for Error instances", () => {
      const error = new Error("Test error message");
      const result = formatErrorMessage(error);
      expect(result).toBe("Test error message");
    });

    it("should return 'Unknown error' for non-Error values", () => {
      const result = formatErrorMessage("string error");
      expect(result).toBe("Unknown error");
    });

    it("should return 'Unknown error' for null", () => {
      const result = formatErrorMessage(null);
      expect(result).toBe("Unknown error");
    });

    it("should return 'Unknown error' for undefined", () => {
      const result = formatErrorMessage(undefined);
      expect(result).toBe("Unknown error");
    });

    it("should return 'Unknown error' for objects", () => {
      const result = formatErrorMessage({ message: "error" });
      expect(result).toBe("Unknown error");
    });
  });

  describe("pluralize", () => {
    it.each([
      [0, "file", "0 files"],
      [1, "file", "1 file"],
      [2, "file", "2 files"],
    ])("formats %i with the default plural", (count, word, expected) => {
      expect(pluralize(count, word)).toBe(expected);
    });

    it.each([
      [0, "0 stale cache entries"],
      [1, "1 stale cache entry"],
      [5, "5 stale cache entries"],
    ])("preserves custom multiword forms for %i", (count, expected) => {
      expect(pluralize(count, "stale cache entry", "stale cache entries")).toBe(
        expected,
      );
    });
  });

  describe("formatConfigDisplayName", () => {
    it("should return base filename when no servers exist", () => {
      const result = formatConfigDisplayName("my-config.json", []);
      expect(result).toBe("my-config");
    });

    it("should return only server name when single server matches filename", () => {
      const result = formatConfigDisplayName("my-config.json", ["my-config"]);
      expect(result).toBe("my-config");
    });

    it("should return filename → server-name for single server not matching filename", () => {
      const result = formatConfigDisplayName("postgres.json", [
        "postgres-local",
      ]);
      expect(result).toBe("postgres → postgres-local");
    });

    it("should return filename → server1, server2 for multiple servers", () => {
      const result = formatConfigDisplayName("development.json", [
        "filesystem",
        "github",
      ]);
      expect(result).toBe("development → filesystem, github");
    });

    it("should handle case-insensitive .json extension removal", () => {
      const result = formatConfigDisplayName("My-Config.JSON", ["my-config"]);
      expect(result).toBe("My-Config → my-config");
    });

    it("should handle filename without .json extension", () => {
      const result = formatConfigDisplayName("postgres", ["postgres-local"]);
      expect(result).toBe("postgres → postgres-local");
    });

    it("should handle multiple servers with same filename base", () => {
      const result = formatConfigDisplayName("servers.json", ["servers"]);
      expect(result).toBe("servers");
    });

    it("should handle many servers", () => {
      const result = formatConfigDisplayName("all.json", [
        "server1",
        "server2",
        "server3",
        "server4",
      ]);
      expect(result).toBe("all → server1, server2, server3, server4");
    });

    it("should handle empty string filename", () => {
      const result = formatConfigDisplayName("", ["server1"]);
      expect(result).toBe(" → server1");
    });

    it("should handle server names with spaces", () => {
      const result = formatConfigDisplayName("config.json", [
        "my server",
        "another server",
      ]);
      expect(result).toBe("config → my server, another server");
    });
  });
});
