"use client";

import type { EurUsdQuote } from "@/lib/types/market";
import { formatLocalTime } from "@/lib/freshness";
import FreshnessBadge from "@/components/FreshnessBadge";
import MiniChart from "@/components/MiniChart";

export default function EurUsdPanel({ data }: { data: EurUsdQuote }) {
  const changeClass = data.dailyChangePips >= 0 ? "positive" : "negative";
  const sign = data.dailyChangePips >= 0 ? "+" : "";

  return (
    <article className="panel">
      <header className="panel-header">
        <div>
          <h2>EUR/USD</h2>
          <span className="panel-source">{data.source}</span>
        </div>
        <FreshnessBadge label={data.freshness} detail={data.freshnessDetail} />
      </header>

      <div className="price-row">
        <span className="price-mid">{data.mid.toFixed(4)}</span>
        <span className={`price-change ${changeClass}`}>
          {sign}
          {data.dailyChangePips} pips ({sign}
          {data.dailyChangePct}%)
        </span>
      </div>

      <div className="quote-grid">
        <div>
          <span className="label">Bid</span>
          <span className="value">{data.bid.toFixed(5)}</span>
        </div>
        <div>
          <span className="label">Ask</span>
          <span className="value">{data.ask.toFixed(5)}</span>
        </div>
        <div>
          <span className="label">Session high</span>
          <span className="value">{data.sessionHigh.toFixed(5)}</span>
        </div>
        <div>
          <span className="label">Session low</span>
          <span className="value">{data.sessionLow.toFixed(5)}</span>
        </div>
        <div>
          <span className="label">Previous close</span>
          <span className="value">{data.previousClose.toFixed(5)}</span>
        </div>
      </div>

      <MiniChart data={data.intraday} color="#22c55e" height={150} />

      <footer className="panel-footer">
        Updated {formatLocalTime(data.timestamp)}
      </footer>
    </article>
  );
}
