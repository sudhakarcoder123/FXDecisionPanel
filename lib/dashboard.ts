import type { DashboardSnapshot } from "@/lib/types/market";
import { setLatestSnapshot } from "@/lib/cache";
import { getEurUsdQuote } from "@/lib/providers/fx";
import { getDe2yYield, getUs2yYield } from "@/lib/providers/yields";
import { computeSpread } from "@/lib/signal/spread";
import { computeMacroSignal } from "@/lib/signal/engine";

export async function buildDashboardSnapshot(): Promise<DashboardSnapshot> {
  const [eurusd, us2y, de2y] = await Promise.all([
    getEurUsdQuote(),
    getUs2yYield(),
    getDe2yYield(),
  ]);

  const spread = computeSpread(us2y, de2y);
  const signal = computeMacroSignal(eurusd, us2y, de2y, spread);

  const snapshot: DashboardSnapshot = {
    eurusd,
    us2y,
    de2y,
    spread,
    signal,
    fetchedAt: new Date().toISOString(),
  };

  setLatestSnapshot(snapshot);
  return snapshot;
}
