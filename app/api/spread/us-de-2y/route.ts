import { NextResponse } from "next/server";
import { getDe2yYield, getUs2yYield } from "@/lib/providers/yields";
import { computeSpread } from "@/lib/signal/spread";

export const dynamic = "force-dynamic";

export async function GET() {
  const [us, de] = await Promise.all([getUs2yYield(), getDe2yYield()]);
  const spread = computeSpread(us, de);
  return NextResponse.json({
    spread_bps: spread.spreadBps,
    daily_change_bps: spread.dailyChangeBps,
    change_1d_bps: spread.change1dBps,
    change_5d_bps: spread.change5dBps,
    bias: spread.bias === "bullish" ? "bullish_eurusd" : spread.bias === "bearish" ? "bearish_eurusd" : "neutral",
    bias_label: spread.biasLabel,
    interpretation: spread.interpretation,
    spread_unavailable: spread.spreadUnavailable,
    timestamp: spread.timestamp,
    freshness: spread.freshness,
    freshness_detail: spread.freshnessDetail,
  });
}
