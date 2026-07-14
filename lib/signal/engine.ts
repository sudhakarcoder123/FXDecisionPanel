import type {
  Bias,
  EurUsdQuote,
  MacroSignal,
  SpreadQuote,
  YieldQuote,
} from "@/lib/types/market";
import {
  detectDivergence,
  eurusdConfirmsSpread,
} from "@/lib/signal/spread";
import { buildFreshness } from "@/lib/freshness";

export function computeMacroSignal(
  eurusd: EurUsdQuote,
  us2y: YieldQuote,
  de2y: YieldQuote,
  spread: SpreadQuote
): MacroSignal {
  const now = new Date().toISOString();
  const drivers: string[] = [];
  const conflicts: string[] = [];
  const supporting: string[] = [];

  let confidence = 50;
  let bias: Bias = spread.bias;
  let catalyst = "Relative Fed and ECB rate repricing";

  if (spread.spreadUnavailable) {
    return {
      bias: "neutral",
      confidence: 0,
      drivers: [],
      conflicts: [`Missing input: ${spread.missingInput}`],
      supporting: [],
      catalyst: "N/A",
      summary: "Macro signal unavailable — cannot calculate U.S.–German 2Y spread.",
      divergence: null,
      spreadBias: "neutral",
      eurusdConfirms: false,
      dataQualityWarning: "Do not trade on incomplete yield data.",
      timestamp: now,
      source: "Signal Engine v1",
      freshness: "unavailable",
      freshnessDetail: "Signal unavailable",
      isStale: true,
    };
  }

  // Base spread signal
  if (spread.dailyChangeBps <= -5) {
    drivers.push(`U.S.–German 2Y spread narrowed ${Math.abs(spread.dailyChangeBps)} bps`);
    bias = "bullish";
  } else if (spread.dailyChangeBps >= 5) {
    drivers.push(`U.S.–German 2Y spread widened ${spread.dailyChangeBps} bps`);
    bias = "bearish";
  } else {
    drivers.push("U.S.–German 2Y spread change within ±5 bps (neutral band)");
    bias = "neutral";
  }

  // Yield direction consistency
  const usRising = us2y.changeBps > 0;
  const deRising = de2y.changeBps > 0;
  if (deRising && de2y.changeBps > us2y.changeBps) {
    supporting.push("German 2Y yield rising faster than U.S. 2Y");
    confidence += 5;
  }
  if (usRising && us2y.changeBps > de2y.changeBps) {
    supporting.push("U.S. 2Y yield rising faster than German 2Y");
    if (bias === "bearish") confidence += 5;
  }

  // EUR/USD confirmation
  const fxConfirms = eurusdConfirmsSpread(eurusd, spread);
  if (fxConfirms) {
    supporting.push(`EUR/USD ${eurusd.dailyChangePips >= 0 ? "gained" : "lost"} ${Math.abs(eurusd.dailyChangePips)} pips (confirms spread)`);
    confidence += 15;
  } else if (Math.abs(eurusd.dailyChangePips) > 10) {
    conflicts.push(`EUR/USD moved ${eurusd.dailyChangePips} pips — opposite to spread bias`);
    confidence -= 15;
  }

  // Large spread move
  if (Math.abs(spread.dailyChangeBps) >= 8) {
    confidence += 10;
    drivers.push(`Large spread move (${Math.abs(spread.dailyChangeBps)} bps)`);
  }

  // Stale data penalty
  const anyStale = eurusd.isStale || us2y.isStale || de2y.isStale || spread.isStale;
  if (anyStale) {
    confidence -= 20;
    conflicts.push("One or more inputs are stale — signal confidence reduced");
  }

  // Daily yield during live session warning
  if (us2y.freshness === "daily_close" || de2y.freshness === "daily_close") {
    confidence -= 10;
    conflicts.push("Bond yields are daily close — not intraday; suitable for macro monitoring only");
    catalyst = "Daily yield repricing (not live intraday)";
  }

  confidence = Math.max(0, Math.min(100, confidence));

  const divergence = detectDivergence(eurusd, spread);

  const biasWord = bias === "bullish" ? "bullish" : bias === "bearish" ? "bearish" : "neutral";
  let summary: string;
  if (bias === "bullish") {
    summary = `EUR/USD ${biasWord} bias: The U.S.–German 2-year spread narrowed by ${Math.abs(spread.dailyChangeBps)} bps`;
    if (de2y.changeBps > us2y.changeBps) {
      summary += " because German yields rose faster than U.S. yields.";
    } else {
      summary += ".";
    }
  } else if (bias === "bearish") {
    summary = `EUR/USD ${biasWord} bias: The U.S.–German 2-year spread widened by ${spread.dailyChangeBps} bps.`;
  } else {
    summary = "EUR/USD neutral bias: Yield spread change is within the ±5 bps neutral band.";
  }

  const meta = buildFreshness(now, "yield", "Signal Engine v1 (rule-based)");

  return {
    bias,
    confidence,
    drivers,
    conflicts,
    supporting,
    catalyst,
    summary,
    divergence,
    spreadBias: spread.bias,
    eurusdConfirms: fxConfirms,
    dataQualityWarning: anyStale
      ? "Mixed freshness — do not mix live FX with stale bond data for execution decisions."
      : undefined,
    timestamp: now,
    ...meta,
  };
}
