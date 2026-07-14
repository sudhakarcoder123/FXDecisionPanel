# EUR/USD Decision Panel

A focused, auto-refreshing macro dashboard that helps answer:

> **Should EUR/USD be moving higher, lower, or sideways based on current macro conditions?**

**Phase 1 MVP** — analytical only, no auto-trading.

## Features

| Panel | Data |
|-------|------|
| EUR/USD live price | Bid, ask, mid, pips, %, session high/low, intraday chart |
| U.S. 2-Year Treasury | Yield, bps change, 30-day trend, interpretation |
| German 2-Year Schatz | Yield, bps change, 30-day trend, interpretation |
| U.S.–DE 2Y spread | Spread bps, bias, confirmation vs EUR/USD |
| Macro signal card | Rule-based bias, confidence, drivers, divergence |

- **Auto-refresh** via Server-Sent Events (5s) with polling fallback
- **Data freshness** labels on every panel (live / daily close / stale)
- **Transparent signal logic** — spread ±5 bps neutral band, confidence scoring
- **Divergence detection** when EUR/USD disagrees with spread

## Quick start

```bash
cd eur-usd-decision-panel
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Data sources (MVP)

| Instrument | Provider | Notes |
|------------|----------|-------|
| EUR/USD | Yahoo Finance chart API | Near-live; falls back to demo |
| U.S. 2Y | FRED `DGS2` | Daily — set `FRED_API_KEY` |
| German 2Y | ECB Data Portal | Daily yield curve |
| Spread | Calculated | `U.S. 2Y − German 2Y` |

Without `FRED_API_KEY`, the app runs in **demo mode** with realistic sample data.

```bash
# .env.local
FRED_API_KEY=your_fred_key
USE_MOCK_DATA=false
```

Get a free FRED key: [fred.stlouisfed.org/docs/api/api_key.html](https://fred.stlouisfed.org/docs/api/api_key.html)

## API

| Endpoint | Description |
|----------|-------------|
| `GET /api/market/eurusd/latest` | Latest EUR/USD quote |
| `GET /api/rates/latest` | U.S. and German 2Y yields |
| `GET /api/spread/us-de-2y` | Yield spread + bias |
| `GET /api/signal/eurusd` | Macro signal |
| `GET /api/stream` | SSE dashboard snapshot (5s) |

## Signal logic (v1)

```
Spread Δ ≤ -5 bps  → Bullish EUR/USD
Spread Δ ≥ +5 bps  → Bearish EUR/USD
Between ±5 bps     → Neutral
```

Confidence starts at 50, adjusted for EUR/USD confirmation, large moves, and stale data penalties.

## Roadmap

- **Phase 2:** WebSocket streaming, Redis cache, intraday yields
- **Phase 3:** DXY, oil, gold, VIX, economic calendar, alerts
- **Phase 4:** OIS curves, positioning, backtesting
- **Phase 5:** Broker integration (only after data quality proven)

## Disclaimer

For macro monitoring and education only. Not financial advice. Do not use daily yield data for short-term execution without live bond feeds.
