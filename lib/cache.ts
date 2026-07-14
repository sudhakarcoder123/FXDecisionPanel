import type { DashboardSnapshot } from "@/lib/types/market";

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();

export function getCached<T>(key: string): T | null {
  const entry = store.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.data;
}

export function setCached<T>(key: string, data: T, ttlMs: number): void {
  store.set(key, { data, expiresAt: Date.now() + ttlMs });
}

let latestSnapshot: DashboardSnapshot | null = null;

export function setLatestSnapshot(snapshot: DashboardSnapshot): void {
  latestSnapshot = snapshot;
}

export function getLatestSnapshot(): DashboardSnapshot | null {
  return latestSnapshot;
}
