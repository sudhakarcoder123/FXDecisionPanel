import type { FreshnessLabel } from "@/lib/types/market";

const STYLES: Record<FreshnessLabel, string> = {
  live: "badge-live",
  delayed: "badge-delayed",
  updated: "badge-updated",
  daily_close: "badge-daily",
  stale: "badge-stale",
  unavailable: "badge-stale",
};

export default function FreshnessBadge({
  label,
  detail,
}: {
  label: FreshnessLabel;
  detail: string;
}) {
  return (
    <span className={`freshness-badge ${STYLES[label]}`} title={detail}>
      {detail}
    </span>
  );
}
