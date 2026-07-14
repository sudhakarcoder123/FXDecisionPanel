export type FreshnessLabel =
  | "live"
  | "delayed"
  | "updated"
  | "daily_close"
  | "stale"
  | "unavailable";

export type Bias = "bullish" | "bearish" | "neutral";

export interface DataPoint {
  time: string; // ISO UTC
  value: number;
}

export interface InstrumentMeta {
  timestamp: string;
  freshness: FreshnessLabel;
  freshnessDetail: string;
  source: string;
  isStale: boolean;
}

export interface EurUsdQuote extends InstrumentMeta {
  symbol: "EURUSD";
  bid: number;
  ask: number;
  mid: number;
  dailyChangePips: number;
  dailyChangePct: number;
  sessionHigh: number;
  sessionLow: number;
  previousClose: number;
  intraday: DataPoint[];
}

export interface YieldQuote extends InstrumentMeta {
  yield: number;
  changeBps: number;
  previousClose: number;
  interpretation: string;
  history1d: DataPoint[];
  history5d: DataPoint[];
  history30d: DataPoint[];
}

export interface SpreadQuote extends InstrumentMeta {
  spreadBps: number;
  dailyChangeBps: number;
  change1dBps: number;
  change5dBps: number;
  bias: Bias;
  biasLabel: string;
  interpretation: string;
  history: DataPoint[];
  usTimestamp: string;
  deTimestamp: string;
  spreadUnavailable: boolean;
  missingInput?: "us_2y" | "de_2y";
}

export interface MacroSignal extends InstrumentMeta {
  bias: Bias;
  confidence: number;
  drivers: string[];
  conflicts: string[];
  supporting: string[];
  catalyst: string;
  summary: string;
  divergence: DivergenceInfo | null;
  spreadBias: Bias;
  eurusdConfirms: boolean;
  dataQualityWarning?: string;
}

export interface DivergenceInfo {
  detected: boolean;
  message: string;
  spreadDirection: string;
  eurusdDirection: string;
  possibleReasons: string[];
}

export interface DashboardSnapshot {
  eurusd: EurUsdQuote;
  us2y: YieldQuote;
  de2y: YieldQuote;
  spread: SpreadQuote;
  signal: MacroSignal;
  fetchedAt: string;
}
