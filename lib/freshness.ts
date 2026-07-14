import type { FreshnessLabel, InstrumentMeta } from "@/lib/types/market";

const FX_STALE_MS = 10_000;
const YIELD_STALE_MS = 120_000;

export function ageMs(isoTimestamp: string): number {
  return Date.now() - new Date(isoTimestamp).getTime();
}

export function formatAge(isoTimestamp: string): string {
  const sec = Math.floor(ageMs(isoTimestamp) / 1000);
  if (sec < 5) return "just now";
  if (sec < 60) return `${sec} seconds ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} minute${min === 1 ? "" : "s"} ago`;
  const hr = Math.floor(min / 60);
  return `${hr} hour${hr === 1 ? "" : "s"} ago`;
}

export function buildFreshness(
  timestamp: string,
  kind: "fx" | "yield" | "daily_yield" | "calendar",
  source: string,
  options?: { delayedMinutes?: number }
): Pick<InstrumentMeta, "freshness" | "freshnessDetail" | "isStale" | "source"> {
  const age = ageMs(timestamp);
  const delayed = options?.delayedMinutes ?? 0;

  if (kind === "fx") {
    if (age > FX_STALE_MS) {
      return {
        source,
        freshness: "stale",
        freshnessDetail: `Stale — updated ${formatAge(timestamp)}`,
        isStale: true,
      };
    }
    if (delayed > 0) {
      return {
        source,
        freshness: "delayed",
        freshnessDetail: `Delayed ${delayed} minutes`,
        isStale: false,
      };
    }
    return {
      source,
      freshness: age < 3000 ? "live" : "updated",
      freshnessDetail: age < 3000 ? "Live" : `Updated ${formatAge(timestamp)}`,
      isStale: false,
    };
  }

  if (kind === "yield") {
    if (age > YIELD_STALE_MS) {
      return {
        source,
        freshness: "stale",
        freshnessDetail: `Stale — updated ${formatAge(timestamp)}`,
        isStale: true,
      };
    }
    return {
      source,
      freshness: "updated",
      freshnessDetail: `Updated ${formatAge(timestamp)}`,
      isStale: false,
    };
  }

  if (kind === "daily_yield") {
    const hourUtc = new Date().getUTCHours();
    const isUsSession = hourUtc >= 13 && hourUtc < 21;
    return {
      source,
      freshness: "daily_close",
      freshnessDetail: isUsSession
        ? "Daily close — not intraday (macro monitoring only)"
        : "Daily close",
      isStale: isUsSession,
    };
  }

  return {
    source,
    freshness: "updated" as FreshnessLabel,
    freshnessDetail: `Updated ${formatAge(timestamp)}`,
    isStale: age > 30 * 60_000,
  };
}

export function formatLocalTime(isoUtc: string): string {
  return new Date(isoUtc).toLocaleString(undefined, {
    timeZoneName: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    month: "short",
    day: "numeric",
  });
}
