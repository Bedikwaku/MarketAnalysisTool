import { describe, it, expect } from "vitest";
import {
  validateProjectName,
  validateStrategyName,
  validateSeed,
  validateDatasetVersion,
  extractErrorMessage,
} from "../../src/utils/validation";

describe("Validation Utilities", () => {
  describe("validateProjectName", () => {
    it("should reject empty names", () => {
      expect(validateProjectName("")).not.toBeNull();
      expect(validateProjectName("   ")).not.toBeNull();
    });

    it("should accept valid names", () => {
      expect(validateProjectName("My Project")).toBeNull();
      expect(validateProjectName("P1")).toBeNull();
    });

    it("should reject names exceeding 128 characters", () => {
      const longName = "a".repeat(129);
      expect(validateProjectName(longName)).not.toBeNull();
    });

    it("should accept names at 128 character limit", () => {
      const maxName = "a".repeat(128);
      expect(validateProjectName(maxName)).toBeNull();
    });
  });

  describe("validateStrategyName", () => {
    it("should reject empty names", () => {
      expect(validateStrategyName("")).not.toBeNull();
      expect(validateStrategyName("   ")).not.toBeNull();
    });

    it("should accept valid names", () => {
      expect(validateStrategyName("Mean Reversion")).toBeNull();
      expect(validateStrategyName("S1")).toBeNull();
    });

    it("should reject names exceeding 128 characters", () => {
      const longName = "b".repeat(129);
      expect(validateStrategyName(longName)).not.toBeNull();
    });

    it("should accept names at 128 character limit", () => {
      const maxName = "b".repeat(128);
      expect(validateStrategyName(maxName)).toBeNull();
    });
  });

  describe("validateSeed", () => {
    it("should accept valid integer seeds", () => {
      expect(validateSeed("42")).toBeNull();
      expect(validateSeed("0")).toBeNull();
      expect(validateSeed("-1")).toBeNull();
    });

    it("should reject non-integer seeds", () => {
      expect(validateSeed("abc")).not.toBeNull();
      expect(validateSeed("42.5")).not.toBeNull();
      expect(validateSeed("")).not.toBeNull();
    });
  });

  describe("validateDatasetVersion", () => {
    it("should accept non-empty versions", () => {
      expect(validateDatasetVersion("v1")).toBeNull();
      expect(validateDatasetVersion("v-ui-default")).toBeNull();
    });

    it("should reject empty versions", () => {
      expect(validateDatasetVersion("")).not.toBeNull();
      expect(validateDatasetVersion("   ")).not.toBeNull();
    });
  });

  describe("extractErrorMessage", () => {
    it("should extract message from Error instances", () => {
      const error = new Error("Test error");
      expect(extractErrorMessage(error)).toBe("Test error");
    });

    it("should return string errors directly", () => {
      expect(extractErrorMessage("Direct error")).toBe("Direct error");
    });

    it("should handle unknown errors", () => {
      expect(extractErrorMessage({})).toBe("An unexpected error occurred.");
      expect(extractErrorMessage(null)).toBe("An unexpected error occurred.");
    });
  });
});
