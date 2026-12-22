import { Card, Empty, InfoRow, Screen, Section, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { formatRand } from '@/lib/money';
import { statsByKind, totals, type KindStats } from '@/lib/stats';
import { useStore } from '@/lib/store';

export default function StatsScreen() {
  const t = useTheme();
  const { batches } = useStore();
  if (batches.length === 0) {
    return (
      <Screen>
        <Empty icon="stats-chart-outline" title="No batches yet" body="Stats appear once you have batches." />
      </Screen>
    );
  }
  const all = totals(batches);

  return (
    <Screen>
      <Card>
        <InfoRow label="Batches" value={`${all.batches} (${all.inProgress} in progress)`} />
        <InfoRow label="Finished" value={`${all.completed} completed, ${all.failedOrDiscarded} failed or discarded`} />
        <InfoRow label="Success rate" value={all.successPct === null ? 'Nothing finished yet' : `${all.successPct.toFixed(0)}% completed`} />
        <InfoRow label="Spent" value={formatRand(all.spent)} />
      </Card>

      <Section title="By kind">
        {statsByKind(batches).map((k) => (
          <Card key={k.kind}>
            <T variant="heading">{k.kind}</T>
            <InfoRow label="Batches" value={batchLine(k)} />
            <InfoRow label="Overall score" value={k.averageOverall === null ? 'Not scored' : `${k.averageOverall.toFixed(1)} / 10`} />
            <InfoRow label="Spent" value={formatRand(k.spent)} />
            {k.costPerKg !== null ? <InfoRow label="Cost per kg" value={formatRand(k.costPerKg)} /> : null}
          </Card>
        ))}
      </Section>
      <T variant="small" color={t.textSecondary}>
        Success rate counts Completed against Failed and Discarded. Cost per kg uses batches with their yield in kg.
      </T>
    </Screen>
  );
}

/** "3 · 2 completed, 1 failed or discarded" */
function batchLine(k: KindStats): string {
  if (k.finished === 0) return `${k.batches} · none finished yet`;
  return `${k.batches} · ${k.completed} completed, ${k.finished - k.completed} failed or discarded`;
}
