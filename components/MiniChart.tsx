"use client";

import { useEffect, useRef } from "react";
import { createChart, type IChartApi, type ISeriesApi, ColorType } from "lightweight-charts";
import type { DataPoint } from "@/lib/types/market";

interface MiniChartProps {
  data: DataPoint[];
  height?: number;
  color?: string;
  formatValue?: (v: number) => string;
}

export default function MiniChart({
  data,
  height = 140,
  color = "#3b82f6",
  formatValue,
}: MiniChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      height,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#94a3b8",
      },
      grid: {
        vertLines: { color: "rgba(148,163,184,0.08)" },
        horzLines: { color: "rgba(148,163,184,0.08)" },
      },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false, timeVisible: true, secondsVisible: false },
      crosshair: { vertLine: { visible: false }, horzLine: { visible: false } },
    });

    const series = chart.addAreaSeries({
      lineColor: color,
      topColor: `${color}44`,
      bottomColor: `${color}08`,
      lineWidth: 2,
    });

    chartRef.current = chart;
    seriesRef.current = series;

    const ro = new ResizeObserver(() => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      chart.remove();
    };
  }, [height, color]);

  useEffect(() => {
    if (!seriesRef.current || !chartRef.current || data.length === 0) return;

    const mapped = data.map((d) => ({
      time: Math.floor(new Date(d.time).getTime() / 1000) as import("lightweight-charts").UTCTimestamp,
      value: d.value,
    }));

    seriesRef.current.setData(mapped);
    chartRef.current.timeScale().fitContent();
  }, [data]);

  return (
    <div className="chart-wrap">
      <div ref={containerRef} style={{ width: "100%", height }} />
      {formatValue && data.length > 0 && (
        <div className="chart-last">{formatValue(data[data.length - 1].value)}</div>
      )}
    </div>
  );
}
