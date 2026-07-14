import type { MacroSignal } from "@/lib/types/market";
import { formatLocalTime } from "@/lib/freshness";
import FreshnessBadge from "@/components/FreshnessBadge";

export default function MacroSignalCard({ signal }: { signal: MacroSignal }) {
  const biasLabel =
    signal.bias === "bullish"
      ? "EUR/USD BULLISH"
      : signal.bias === "bearish"
        ? "EUR/USD BEARISH"
        : "EUR/USD NEUTRAL";

  return (
    <section className="signal-card panel">
      <header className="panel-header">
        <h2>Macro Signal</h2>
        <FreshnessBadge label={signal.freshness} detail={signal.freshnessDetail} />
      </header>

      <div className={`signal-bias signal-${signal.bias}`}>{biasLabel}</div>
      <p className="signal-confidence">Confidence: {signal.confidence}%</p>
      <p className="signal-catalyst">
        <strong>Catalyst:</strong> {signal.catalyst}
      </p>

      {signal.drivers.length > 0 && (
        <div className="signal-section">
          <h3>Drivers</h3>
          <ul>
            {signal.drivers.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      )}

      {signal.supporting.length > 0 && (
        <div className="signal-section supporting">
          <h3>Supporting</h3>
          <ul>
            {signal.supporting.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {signal.conflicts.length > 0 && (
        <div className="signal-section conflicts">
          <h3>Conflicting</h3>
          <ul>
            {signal.conflicts.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      {signal.divergence?.detected && (
        <div className="divergence-box">
          <h3>⚠ Divergence detected</h3>
          <p>{signal.divergence.message}</p>
          <p>
            <strong>Spread:</strong> {signal.divergence.spreadDirection}
          </p>
          <p>
            <strong>EUR/USD:</strong> {signal.divergence.eurusdDirection}
          </p>
          <p className="divergence-reasons">
            Possible reasons: {signal.divergence.possibleReasons.join(" · ")}
          </p>
        </div>
      )}

      <footer className="panel-footer">
        Last recalculation: {formatLocalTime(signal.timestamp)} · Source: {signal.source}
      </footer>
    </section>
  );
}
