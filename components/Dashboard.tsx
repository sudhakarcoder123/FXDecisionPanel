"use client";

import { useDashboardStream } from "@/hooks/useDashboardStream";
import MacroBanner from "@/components/MacroBanner";
import MacroSignalCard from "@/components/MacroSignalCard";
import EurUsdPanel from "@/components/panels/EurUsdPanel";
import YieldPanel from "@/components/panels/YieldPanel";
import SpreadPanel from "@/components/panels/SpreadPanel";

export default function Dashboard() {
  const { snapshot, error, connected } = useDashboardStream();

  if (error && !snapshot) {
    return (
      <div className="loading-state error-state">
        <p>Failed to load dashboard</p>
        <p className="error-detail">{error}</p>
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <p>Loading macro dashboard…</p>
      </div>
    );
  }

  return (
    <>
      <div className="status-bar">
        <span className={connected ? "status-live" : "status-poll"}>
          {connected ? "● SSE stream active" : "↻ Polling every 5s"}
        </span>
        <span className="status-analytical">Analytical only — no auto-trading</span>
      </div>

      <MacroBanner signal={snapshot.signal} />

      <div className="grid-4">
        <EurUsdPanel data={snapshot.eurusd} />
        <YieldPanel
          data={snapshot.us2y}
          title="U.S. 2-Year Treasury"
          subtitle="DGS2"
          color="#f59e0b"
        />
        <YieldPanel
          data={snapshot.de2y}
          title="German 2-Year Schatz"
          subtitle="ECB 2Y"
          color="#06b6d4"
        />
        <SpreadPanel spread={snapshot.spread} eurusd={snapshot.eurusd} />
      </div>

      <MacroSignalCard signal={snapshot.signal} />
    </>
  );
}
