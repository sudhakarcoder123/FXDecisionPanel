import type { Bias, EurUsdQuote, SpreadQuote, YieldQuote } from "@/lib/types/market";
import { buildFreshness } from "@/lib/freshness";
import { bpsChange } from "@/lib/providers/utils";

export function spreadBps(usYield: number, deYield: number): number {
  return Math.round((usYield - deYield) * 100);
}

export function spreadBiasFromChange(changeBps: number): Bias {
  if (changeBps <= -5) return "bullish";
  if (changeBps >= 5) return "bearish";
  return "neutral";
}

export function spreadBiasLabel(bias: Bias): string {
  switch (bias) {
    case "bullish":
      return "Bullish EUR/USD (spread narrowing)";
    case "bearish":
      return "Bearish EUR/USD (spread widening)";
    default:
      return "Neutral EUR/USD";
  }
}

export function computeSpread(
  us: YieldQuote | null,
  de: YieldQuote | null
): SpreadQuote {
  const now = new Date().toISOString();

  if (!us || !de) {
    const missing = !us ? "us_2y" : "de_2y";
    return {
      spreadBps: 0,
      dailyChangeBps: 0,
      change1dBps: 0,
      change5dBps: 0,
      bias: "neutral",
      biasLabel: "Signal unavailable",
      interpretation: `Cannot calculate spread — ${missing} data missing`,
      history: [],
      usTimestamp: us?.timestamp ?? now,
      deTimestamp: de?.timestamp ?? now,
      spreadUnavailable: true,
      missingInput: missing as "us_2y" | "de_2y",
      timestamp: now,
      source: "Calculated",
      freshness: "unavailable",
      freshnessDetail: "Spread unavailable",
      isStale: true,
    };
  }

  const current = spreadBps(us.yield, de.yield);

  const usPrev = us.previousClose;
  const dePrev = de.previousClose;
  const prevSpread = spreadBps(usPrev, dePrev);
  const dailyChange = current - prevSpread;

  const usHist = us.history30d;
  const deHist = de.history30d;
  const history = usHist.map((u, i) => {
    const d = deHist[i];
    if (!d) return { time: u.time, value: spreadBps(u.value, de.yield) };
    return { time: u.time, value: spreadBps(u.value, d.value) };
  });

  const change1d = dailyChange;
  const change5d =
    history.length >= 6
      ? current - history[history.length - 6].value
      : dailyChange;

  const bias = spreadBiasFromChange(dailyChange);
  const stale = us.isStale || de.isStale;
  const meta = buildFreshness(
    now,
    stale ? "yield" : "yield",
    "Calculated (U.S. 2Y − German 2Y)"
  );

  if (stale) {
    meta.freshness = "stale";
    meta.freshnessDetail = "One or more yield inputs are stale";
    meta.isStale = true;
  }

  let interpretation: string;
  if (dailyChange <= -5) {
    interpretation = `Spread narrowed ${Math.abs(dailyChange)} bps → typically bullish EUR/USD`;
  } else if (dailyChange >= 5) {
    interpretation = `Spread widened ${dailyChange} bps → typically bearish EUR/USD`;
  } else {
    interpretation = "Spread unchanged — neutral macro impulse";
  }

  return {
    spreadBps: current,
    dailyChangeBps: dailyChange,
    change1dBps: change1d,
    change5dBps: change5d,
    bias,
    biasLabel: spreadBiasLabel(bias),
    interpretation,
    history,
    usTimestamp: us.timestamp,
    deTimestamp: de.timestamp,
    spreadUnavailable: false,
    timestamp: now,
    ...meta,
  };
}

export function eurusdConfirmsSpread(
  eurusd: EurUsdQuote,
  spread: SpreadQuote
): boolean {
  if (spread.spreadUnavailable) return false;
  const fxUp = eurusd.dailyChangePips > 5;
  const fxDown = eurusd.dailyChangePips < -5;
  if (spread.bias === "bullish") return fxUp;
  if (spread.bias === "bearish") return fxDown;
  return Math.abs(eurusd.dailyChangePips) < 10;
}

export function detectDivergence(
  eurusd: EurUsdQuote,
  spread: SpreadQuote
): { detected: boolean; message: string; spreadDirection: string; eurusdDirection: string; possibleReasons: string[] } | null {
  if (spread.spreadUnavailable) return null;

  const spreadBullish = spread.dailyChangeBps <= -5;
  const spreadBearish = spread.dailyChangeBps >= 5;
  const fxUp = eurusd.dailyChangePips > 5;
  const fxDown = eurusd.dailyChangePips < -5;

  const diverges =
    (spreadBullish && fxDown) ||
    (spreadBearish && fxUp);

  if (!diverges) return null;

  return {
    detected: true,
    message: "EUR/USD is not following the yield-spread signal",
    spreadDirection: spreadBullish
      ? `Narrowed ${Math.abs(spread.dailyChangeBps)} bps (normally EUR/USD bullish)`
      : `Widened ${spread.dailyChangeBps} bps (normally EUR/USD bearish)`,
    eurusdDirection: fxDown
      ? `Down ${Math.abs(eurusd.dailyChangePips)} pips`
      : `Up ${eurusd.dailyChangePips} pips`,
    possibleReasons: [
      "Safe-haven USD demand",
      "Large option expiry",
      "Positioning / month-end flows",
      "European political risk",
      "Oil or geopolitical shock",
    ],
  };
}
