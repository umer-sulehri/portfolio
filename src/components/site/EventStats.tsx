import type { EventStat } from "@/lib/site/events";

export function EventStats({ stats, large = false }: { stats: EventStat[]; large?: boolean }) {
  if (!stats.length) return null;
  return (
    <dl className="ss-stats" data-large={large || undefined}>
      {stats.map((s) => (
        <div key={s.label}>
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
