import type { DataPoint } from "@/lib/types/market";

/** Deterministic pseudo-random for stable demo data within a session hour */
function seedRand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hourSeed(): number {
  const d = new Date();
  return d.getUTCFullYear() * 1000000 + d.getUTCMonth() * 10000 + d.getUTCDate() * 100 + d.getUTCHours();
}

export function generateIntradayPoints(
  base: number,
  points: number,
  intervalMinutes: number,
  volatility: number
): DataPoint[] {
  const rand = seedRand(hourSeed() + Math.round(base * 10000));
  const now = Date.now();
  const result: DataPoint[] = [];
  let v = base;

  for (let i = points - 1; i >= 0; i--) {
    const t = new Date(now - i * intervalMinutes * 60_000).toISOString();
    v += (rand() - 0.5) * volatility;
    result.push({ time: t, value: Math.round(v * 10000) / 10000 });
  }
  return result;
}

export function generateYieldHistory(
  currentYield: number,
  days: number
): DataPoint[] {
  const rand = seedRand(hourSeed() + 42);
  const result: DataPoint[] = [];
  let y = currentYield - (rand() - 0.3) * 0.15;

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    d.setUTCHours(21, 0, 0, 0);
    y += (rand() - 0.48) * 0.04;
    y = Math.max(0.1, y);
    result.push({ time: d.toISOString(), value: Math.round(y * 1000) / 1000 });
  }
  result[result.length - 1] = { ...result[result.length - 1], value: currentYield };
  return result;
}

export function pipsChange(from: number, to: number): number {
  return Math.round((to - from) * 10_000);
}

export function bpsChange(from: number, to: number): number {
  return Math.round((to - from) * 100);
}

export function useMockData(): boolean {
  return process.env.USE_MOCK_DATA === "true";
}

export function useMockYields(): boolean {
  return useMockData() || !process.env.FRED_API_KEY?.trim();
}
