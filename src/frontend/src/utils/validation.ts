/**
 * Validation utilities for the Runs workflow.
 */

export function validateProjectName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return "Project name is required.";
  }
  if (trimmed.length > 128) {
    return "Project name must be 128 characters or fewer.";
  }
  return null;
}

export function validateStrategyName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return "Strategy name is required.";
  }
  if (trimmed.length > 128) {
    return "Strategy name must be 128 characters or fewer.";
  }
  return null;
}

export function validateSeed(seed: string): string | null {
  const trimmed = seed.trim();
  if (!trimmed) {
    return "Seed is required.";
  }
  const parsed = Number.parseInt(trimmed, 10);
  if (Number.isNaN(parsed)) {
    return "Seed must be an integer.";
  }
  // Check if it's a valid integer string (not a float like "42.5")
  if (trimmed !== parsed.toString() && trimmed !== String(parsed)) {
    // Additional check: make sure it's not a float string
    if (trimmed.includes(".")) {
      return "Seed must be an integer.";
    }
  }
  return null;
}

export function validateDatasetVersion(version: string): string | null {
  if (!version || !version.trim()) {
    return "Dataset version is required.";
  }
  return null;
}

export function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  return "An unexpected error occurred.";
}
