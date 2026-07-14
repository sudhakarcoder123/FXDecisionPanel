import type { DataPoint, YieldQuote } from "@/lib/types/market";
import { buildFreshness } from "@/lib/freshness";
import {
  bpsChange,
  generateYieldHistory,
  useMockYields,
} from "@/lib/providers/utils";
import { getCached, setCached } from "@/lib/cache";

const CACHE_TTL = 30_000;

interface FredObservation {
  date: string;
  value: string;
}

interface FredResponse {
  observations?: FredObservation[];
}

async function fetchFredSeries(seriesId: string, limit = 35): Promise<DataPoint[]> {
  const key = process.env.FRED_API_KEY?.trim();
  if (!key) return [];

  const url = new URL("https://api.stlouisfed.org/fred/series/observations");
  url.searchParams.set("series_id", seriesId);
  url.searchParams.set("api_key", key);
  url.searchParams.set("file_type", "json");
  url.searchParams.set("sort_order", "desc");
  url.searchParams.set("limit", String(limit));

  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) return [];

  const json = (await res.json()) as FredResponse;
  const obs = (json.observations ?? [])
    .filter((o) => o.value !== ".")
    .map((o) => ({
      time: new Date(o.date + "T21:00:00Z").toISOString(),
      value: parseFloat(o.value),
    }))
    .reverse();

  return obs;
}

async function fetchEcbDe2y(): Promise<DataPoint[]> {
  const url =
    "https://data-api.ecb.europa.eu/service/data/YC/B.U2.EUR.4F.G_N_A.SV_C_YM.SR_2Y?lastNObservations=35&format=jsondata";
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) return [];

  const json = (await res.json()) as {
    structure?: {
      dimensions?: {
        observation?: Array<{
          values?: Array<{ id: string; start?: string }>;
        }>;
      };
    };
    dataSets?: Array<{
      series?: Record<string, { observations?: Record<string, [number | null]> }>;
    }>;
  };

  const timeValues = json.structure?.dimensions?.observation?.[0]?.values ?? [];
  const series = json.dataSets?.[0]?.series;
  if (!series) return [];

  const firstKey = Object.keys(series)[0];
  const observations = series[firstKey]?.observations ?? {};
  const points: DataPoint[] = [];

  for (const [index, vals] of Object.entries(observations)) {
    const v = vals[0];
    if (v == null) continue;
    const period = timeValues[Number(index)];
    const iso = period?.start
      ? new Date(period.start).toISOString()
      : new Date(`${period?.id ?? "1970-01-01"}T12:00:00Z`).toISOString();
    points.push({ time: iso, value: v });
  }

  return points.sort((a, b) => a.time.localeCompare(b.time));
}

function buildYieldQuote(
  current: number,
  history: DataPoint[],
  source: string,
  interpretationUp: string,
  interpretationDown: string,
  kind: "yield" | "daily_yield"
): YieldQuote {
  const prev = history.length >= 2 ? history[history.length - 2].value : current - 0.08;
  const change = bpsChange(prev, current);
  const now = history.length > 0 ? history[history.length - 1].time : new Date().toISOString();
  const meta = buildFreshness(now, kind, source);

  const h30 = history.slice(-30);
  const h5 = history.slice(-5);
  const h1 = history.slice(-2);

  return {
    yield: current,
    changeBps: change,
    previousClose: prev,
    interpretation:
      change > 0 ? interpretationUp : change < 0 ? interpretationDown : "Unchanged — neutral rate impulse",
    history1d: h1.length ? h1 : history.slice(-1),
    history5d: h5.length ? h5 : history,
    history30d: h30.length ? h30 : history,
    timestamp: now,
    ...meta,
  };
}

function mockUs2y(): YieldQuote {
  const history = generateYieldHistory(4.22, 30);
  return buildYieldQuote(
    4.22,
    history,
    "Demo (mock)",
    "Rising U.S. 2-year yield → USD supportive",
    "Falling U.S. 2-year yield → USD negative",
    "daily_yield"
  );
}

function mockDe2y(): YieldQuote {
  const history = generateYieldHistory(2.57, 30);
  return buildYieldQuote(
    2.57,
    history,
    "Demo (mock)",
    "Rising German 2-year yield → EUR supportive",
    "Falling German 2-year yield → EUR negative",
    "daily_yield"
  );
}

export async function getUs2yYield(): Promise<YieldQuote> {
  const cached = getCached<YieldQuote>("us2y");
  if (cached) return cached;

  if (useMockYields()) {
    const mock = mockUs2y();
    setCached("us2y", mock, CACHE_TTL);
    return mock;
  }

  const history = await fetchFredSeries("DGS2", 35);
  if (history.length >= 1) {
    const current = history[history.length - 1].value;
    const quote = buildYieldQuote(
      current,
      history,
      "FRED (DGS2)",
      "Rising U.S. 2-year yield → USD supportive",
      "Falling U.S. 2-year yield → USD negative",
      "daily_yield"
    );
    setCached("us2y", quote, CACHE_TTL);
    return quote;
  }

  const fallback = mockUs2y();
  fallback.source = "Demo (FRED unavailable)";
  setCached("us2y", fallback, CACHE_TTL);
  return fallback;
}

export async function getDe2yYield(): Promise<YieldQuote> {
  const cached = getCached<YieldQuote>("de2y");
  if (cached) return cached;

  if (useMockYields()) {
    const mock = mockDe2y();
    setCached("de2y", mock, CACHE_TTL);
    return mock;
  }

  const history = await fetchEcbDe2y();
  if (history.length >= 1) {
    const current = history[history.length - 1].value;
    const quote = buildYieldQuote(
      current,
      history,
      "ECB Data Portal (2Y Schatz proxy)",
      "Rising German 2-year yield → EUR supportive",
      "Falling German 2-year yield → EUR negative",
      "daily_yield"
    );
    setCached("de2y", quote, CACHE_TTL);
    return quote;
  }

  const fallback = mockDe2y();
  fallback.source = "Demo (ECB unavailable)";
  setCached("de2y", fallback, CACHE_TTL);
  return fallback;
}

export async function getLatestYields(): Promise<{ us_2y: YieldQuote; de_2y: YieldQuote }> {
  const [us_2y, de_2y] = await Promise.all([getUs2yYield(), getDe2yYield()]);
  return { us_2y, de_2y };
}
