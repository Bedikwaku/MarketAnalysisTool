const STORAGE_KEY = "demo_symbol_colors";
const PALETTE = [
  "#0f4c5c",
  "#e36414",
  "#2a9d8f",
  "#6a4c93",
  "#bc4749",
  "#3a86ff",
  "#588157",
  "#1d3557",
  "#9c6644",
  "#0b7285",
];

function hashSymbol(symbol: string): number {
  let hash = 0;

  for (let index = 0; index < symbol.length; index += 1) {
    hash = (hash * 31 + symbol.charCodeAt(index)) >>> 0;
  }

  return hash;
}

function readColorMap(): Record<string, string> {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as Record<string, string>;
    if (!parsed || typeof parsed !== "object") {
      return {};
    }
    return parsed;
  } catch {
    return {};
  }
}

function writeColorMap(colors: Record<string, string>): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(colors));
}

export function getSymbolColor(symbol: string): string {
  const colors = readColorMap();
  const stored = colors[symbol];
  if (stored) {
    return stored;
  }

  return PALETTE[hashSymbol(symbol) % PALETTE.length];
}

export function setSymbolColor(symbol: string, color: string): void {
  const colors = readColorMap();
  colors[symbol] = color;
  writeColorMap(colors);
}

export function getAllSymbolColors(): Record<string, string> {
  return readColorMap();
}
