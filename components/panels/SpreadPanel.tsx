"use client";

import type { EurUsdQuote, SpreadQuote } from "@/lib/types/market";
import { formatLocalTime } from "@/lib/freshness";
import FreshnessBadge from "@/components/FreshnessBadge";
import MiniChart from "@/components/MiniChart";
import { eurusdConfirmsSpread } from "@/lib/signal/spread";

export default function SpreadPanel({
  spread,
  eurusd,
}: {
  spread: SpreadQuote;
  eurusd: EurUsdQuote;
}) {
  if (spread.spreadUnavailable) {
    return (
      <article className="panel panel-unavailable">
        <header className="panel-header">
          <h2>U.S.–German 2Y Spread</h2>
        </header>
        <p className="unavailable-msg">
          Spread unavailable — missing {spread.missingInput} input.
        </p>
        <p className="interpretation">{spread.interpretation}</p>
      </article>
    );
  }

  const changeClass =
    spread.dailyChangeBps <= -5
      ? "positive"
      : spread.dailyChangeBps >= 5
        ? "negative"
        : "neutral-text";
  const sign = spread.dailyChangeBps >= 0 ? "+" : "";
  const confirms = eurusdConfirmsSpread(eurusd, spread);

  return (
    <article className="panel">
      <header className="panel-header">
        <div>
          <h2>U.S.–German 2Y Spread</h2>
          <span className="panel-source">U.S. 2Y − German 2Y · {spread.source}</span>
        </div>
        <FreshnessBadge label={spread.freshness} detail={spread.freshnessDetail} />
      </header>

      <div className="price-row">
        <span className="price-mid spread-value">{spread.spreadBps} bps</span>
        <span className={`price-change ${changeClass}`}>
          {sign}
          {spread.dailyChangeBps} bps today
        </span>
      </div>

      <div className={`bias-pill bias-${spread.bias}`}>{spread.biasLabel}</div>
      <p className="interpretation">{spread.interpretation}</p>

      <div className="quote-grid">
        <div>
          <span className="label">1-day Δ</span>
          <span className="value">{spread.change1dBps >= 0 ? "+" : ""}{spread.change1dBps} bps</span>
        </div>
        <div>
          <span className="label">5-day Δ</span>
          <span className="value">{spread.change5dBps >= 0 ? "+" : ""}{spread.change5dBps} bps</span>
        </div>
        <div>
          <span className="label">EUR/USD confirmation</span>
          <span className={`value ${confirms ? "positive" : "negative"}`}>
            {confirms ? "Confirming" : "Diverging / unconfirmed"}
          </span>
        </div>
      </div>

      <p className="chart-label">Spread trend (30d)</p>
      <MiniChart
        data={spread.history}
        color="#a855f7"
        height={130}
        formatValue={(v) => `${Math.round(v)} bps`}
      />

      <footer className="panel-footer">
        Yields: US {formatLocalTime(spread.usTimestamp)} · DE {formatLocalTime(spread.deTimestamp)}
      </footer>
    </article>
  );
}
