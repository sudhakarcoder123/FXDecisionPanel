import type { EurUsdQuote } from "@/lib/types/market";
import { buildFreshness } from "@/lib/freshness";
import {
  generateIntradayPoints,
  pipsChange,
  useMockData,
} from "@/lib/providers/utils";
import { getCached, setCached } from "@/lib/cache";

const CACHE_TTL = 3_000;

interface YahooChartResult {
  chart?: {
    result?: Array<{
      meta?: {
        regularMarketPrice?: number;
        previousClose?: number;
        regularMarketDayHigh?: number;
        regularMarketDayLow?: number;
      };
      timestamp?: number[];
      indicators?: { quote?: Array<{ close?: (number | null)[] }> };
    }>;
  };
}

async function fetchYahooEurUsd(): Promise<EurUsdQuote | null> {
  const url =
    "https://query1.finance.yahoo.com/v8/finance/chart/EURUSD=X?interval=5m&range=1d";
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0" },
    cache: "no-store",
  });
  if (!res.ok) return null;

  const json = (await res.json()) as YahooChartResult;
  const result = json.chart?.result?.[0];
  if (!result?.meta?.regularMarketPrice) return null;

  const mid = result.meta.regularMarketPrice;
  const spread = 0.00015;
  const prev = result.meta.previousClose ?? mid - 0.0034;
  const now = new Date().toISOString();

  const timestamps = result.timestamp ?? [];
  const closes = result.indicators?.quote?.[0]?.close ?? [];
  const intraday = timestamps
    .map((ts, i) => ({
      time: new Date(ts * 1000).toISOString(),
      value: closes[i] ?? null,
    }))
    .filter((p): p is { time: string; value: number } => p.value != null);

  const meta = buildFreshness(now, "fx", "Yahoo Finance");

  return {
    symbol: "EURUSD",
    bid: Math.round((mid - spread / 2) * 100000) / 100000,
    ask: Math.round((mid + spread / 2) * 100000) / 100000,
    mid: Math.round(mid * 100000) / 100000,
    dailyChangePips: pipsChange(prev, mid),
    dailyChangePct: Math.round(((mid - prev) / prev) * 10000) / 100,
    sessionHigh: result.meta.regularMarketDayHigh ?? mid + 0.002,
    sessionLow: result.meta.regularMarketDayLow ?? mid - 0.002,
    previousClose: prev,
    intraday: intraday.length > 0 ? intraday : generateIntradayPoints(mid, 48, 5, 0.0004),
    timestamp: now,
    ...meta,
  };
}

function mockEurUsd(): EurUsdQuote {
  const base = 1.1684;
  const prev = 1.165;
  const intraday = generateIntradayPoints(base, 48, 5, 0.0004);
  const mid = intraday[intraday.length - 1].value;
  const spread = 0.00015;
  const now = new Date().toISOString();
  const meta = buildFreshness(now, "fx", "Demo (mock)");

  return {
    symbol: "EURUSD",
    bid: Math.round((mid - spread / 2) * 100000) / 100000,
    ask: Math.round((mid + spread / 2) * 100000) / 100000,
    mid,
    dailyChangePips: pipsChange(prev, mid),
    dailyChangePct: Math.round(((mid - prev) / prev) * 10000) / 100,
    sessionHigh: Math.max(...intraday.map((p) => p.value)),
    sessionLow: Math.min(...intraday.map((p) => p.value)),
    previousClose: prev,
    intraday,
    timestamp: now,
    ...meta,
  };
}

export async function getEurUsdQuote(): Promise<EurUsdQuote> {
  const cached = getCached<EurUsdQuote>("eurusd");
  if (cached) return cached;

  if (useMockData()) {
    const mock = mockEurUsd();
    setCached("eurusd", mock, CACHE_TTL);
    return mock;
  }

  try {
    const live = await fetchYahooEurUsd();
    if (live) {
      setCached("eurusd", live, CACHE_TTL);
      return live;
    }
  } catch {
    /* fall through */
  }

  const fallback = mockEurUsd();
  fallback.source = "Demo (fallback — Yahoo unavailable)";
  fallback.freshness = "delayed";
  fallback.freshnessDetail = "Near-live unavailable — using demo data";
  setCached("eurusd", fallback, CACHE_TTL);
  return fallback;
}
