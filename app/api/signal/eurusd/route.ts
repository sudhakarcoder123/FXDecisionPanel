import { NextResponse } from "next/server";
import { buildDashboardSnapshot } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await buildDashboardSnapshot();
  const { signal, spread, eurusd } = snapshot;

  return NextResponse.json({
    bias: signal.bias,
    confidence: signal.confidence,
    drivers: signal.drivers,
    supporting: signal.supporting,
    conflicts: signal.conflicts,
    catalyst: signal.catalyst,
    summary: signal.summary,
    divergence: signal.divergence,
    spread_bias: spread.bias,
    eurusd_confirms: signal.eurusdConfirms,
    eurusd_daily_pips: eurusd.dailyChangePips,
    spread_daily_bps: spread.dailyChangeBps,
    data_quality_warning: signal.dataQualityWarning,
    timestamp: signal.timestamp,
    freshness: signal.freshness,
    freshness_detail: signal.freshnessDetail,
  });
}
