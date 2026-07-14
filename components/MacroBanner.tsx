import type { MacroSignal } from "@/lib/types/market";
import { formatLocalTime } from "@/lib/freshness";

export default function MacroBanner({ signal }: { signal: MacroSignal }) {
  const biasClass =
    signal.bias === "bullish"
      ? "banner-bullish"
      : signal.bias === "bearish"
        ? "banner-bearish"
        : "banner-neutral";

  return (
    <section className={`macro-banner ${biasClass}`}>
      <div className="banner-top">
        <div>
          <p className="banner-eyebrow">Macro summary</p>
          <h2 className="banner-summary">{signal.summary}</h2>
        </div>
        <div className="banner-confidence">
          <span className="conf-label">Confidence</span>
          <span className="conf-value">{signal.confidence}%</span>
        </div>
      </div>
      {signal.dataQualityWarning && (
        <p className="banner-warning">⚠ {signal.dataQualityWarning}</p>
      )}
      <p className="banner-meta">
        Recalculated {formatLocalTime(signal.timestamp)} · {signal.freshnessDetail}
      </p>
    </section>
  );
}
