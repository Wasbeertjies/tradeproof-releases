import { View } from 'react-native';

import { Chip, Section, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { STATUSES } from '@/lib/kinds';
import { useStore } from '@/lib/store';
import type { Batch } from '@/lib/types';

export function StatusSection({ batch }: { batch: Batch }) {
  const { setStatus } = useStore();
  return (
    <Section title="Status">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
        {STATUSES.map((s) => (
          <Chip key={s} label={s} selected={batch.status === s} onPress={() => setStatus(batch.id, s)} />
        ))}
      </View>
      <T variant="small" muted>
        Completed, Failed and Discarded move the batch to your Finished list. A status is a record of where the batch
        is, not a safety check.
      </T>
    </Section>
  );
}
