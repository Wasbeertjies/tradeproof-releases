import { View } from 'react-native';

import { Card, Chip, Field, Section, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { jarOf, jarsLeft } from '@/lib/jars';
import { containerRefs } from '@/lib/kinds';
import { useStore } from '@/lib/store';
import type { Batch, Jar, JarState } from '@/lib/types';

const STATES: JarState[] = ['Full', 'Opened', 'Finished', 'Given away'];
export function JarsSection({ batch }: { batch: Batch }) {
  const { updateBatch } = useStore();
  const refs = containerRefs(batch.ref, batch.containers);

  const save = (ref: string, patch: Partial<Jar>) =>
    updateBatch(batch.id, { jars: { ...batch.jars, [ref]: { ...jarOf(batch, ref), ...patch } } });

  return (
    <Section title={`Jars (${jarsLeft(batch)} of ${refs.length} left)`}>
      {refs.map((ref) => {
        const jar = jarOf(batch, ref);
        return (
          <Card key={ref}>
            <T variant="label">{ref}</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
              {STATES.map((s) => (
                <Chip key={s} label={s} selected={jar.state === s} onPress={() => save(ref, { state: s })} />
              ))}
            </View>
            <Field label="Stored" value={jar.place} onChangeText={(place) => save(ref, { place })} placeholder="e.g. Kitchen fridge, top shelf" />
          </Card>
        );
      })}
    </Section>
  );
}
