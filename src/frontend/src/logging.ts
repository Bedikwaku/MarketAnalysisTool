type LogLevel = "debug" | "info" | "warn" | "error";

const LOG_ORDER: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function getConfiguredLevel(): LogLevel {
  const raw = (import.meta.env.VITE_LOG_LEVEL ?? "warn").toLowerCase();
  if (raw === "debug" || raw === "info" || raw === "warn" || raw === "error") {
    return raw;
  }
  return "warn";
}

function shouldLog(level: LogLevel): boolean {
  return LOG_ORDER[level] >= LOG_ORDER[getConfiguredLevel()];
}

export function logDebug(
  event: string,
  details?: Record<string, unknown>,
): void {
  if (shouldLog("debug")) {
    console.debug(`[frontend] ${event}`, details ?? {});
  }
}

export function logInfo(
  event: string,
  details?: Record<string, unknown>,
): void {
  if (shouldLog("info")) {
    console.info(`[frontend] ${event}`, details ?? {});
  }
}

export function logWarn(
  event: string,
  details?: Record<string, unknown>,
): void {
  if (shouldLog("warn")) {
    console.warn(`[frontend] ${event}`, details ?? {});
  }
}

export function logError(
  event: string,
  details?: Record<string, unknown>,
): void {
  if (shouldLog("error")) {
    console.error(`[frontend] ${event}`, details ?? {});
  }
}
