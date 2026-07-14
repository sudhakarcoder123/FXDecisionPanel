"use client";

import type { YieldQuote } from "@/lib/types/market";
import { formatLocalTime } from "@/lib/freshness";
import FreshnessBadge from "@/components/FreshnessBadge";
import MiniChart from "@/components/MiniChart";

interface YieldPanelProps {
  data: YieldQuote;
  title: string;
  subtitle: string;
  color: string;
}

export default function YieldPanel({ data, title, subtitle, color }: YieldPanelProps) {
  const changeClass = data.changeBps >= 0 ? "positive" : "negative";
  const sign = data.changeBps >= 0 ? "+" : "";

  return (
    <article className="panel">
      <header className="panel-header">
        <div>
          <h2>{title}</h2>
          <span className="panel-source">{subtitle} · {data.source}</span>
        </div>
        <FreshnessBadge label={data.freshness} detail={data.freshnessDetail} />
      </header>

      <div className="price-row">
        <span className="price-mid yield-value">{data.yield.toFixed(2)}%</span>
        <span className={`price-change ${changeClass}`}>
          {sign}
          {data.changeBps} bps
        </span>
      </div>

      <p className="interpretation">{data.interpretation}</p>

      <div className="quote-grid">
        <div>
          <span className="label">Previous close</span>
          <span className="value">{data.previousClose.toFixed(2)}%</span>
        </div>
      </div>

      <p className="chart-label">30-day trend</p>
      <MiniChart
        data={data.history30d}
        color={color}
        height={130}
        formatValue={(v) => `${v.toFixed(2)}%`}
      />

      <footer className="panel-footer">
        Updated {formatLocalTime(data.timestamp)}
      </footer>
    </article>
  );
}
