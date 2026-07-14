"use client";

import { useCallback, useEffect, useState } from "react";
import type { DashboardSnapshot } from "@/lib/types/market";

export function useDashboardStream() {
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);

  const fetchOnce = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as DashboardSnapshot;
      setSnapshot(data);
      setError(null);
      setConnected(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load dashboard");
    }
  }, []);

  useEffect(() => {
    let es: EventSource | null = null;
    let pollId: ReturnType<typeof setInterval> | null = null;

    const apply = (raw: string) => {
      try {
        const json = JSON.parse(raw) as { data?: DashboardSnapshot; error?: string };
        if (json.error) {
          setError(json.error);
          return;
        }
        if (json.data) {
          setSnapshot(json.data);
          setError(null);
          setConnected(true);
        }
      } catch {
        /* ignore parse errors */
      }
    };

    if (typeof EventSource !== "undefined") {
      es = new EventSource("/api/stream");
      es.onmessage = (ev) => apply(ev.data);
      es.onerror = () => {
        setConnected(false);
        es?.close();
        fetchOnce();
        pollId = setInterval(fetchOnce, 5000);
      };
    } else {
      fetchOnce();
      pollId = setInterval(fetchOnce, 5000);
      setConnected(true);
    }

    return () => {
      es?.close();
      if (pollId) clearInterval(pollId);
    };
  }, [fetchOnce]);

  return { snapshot, error, connected };
}
