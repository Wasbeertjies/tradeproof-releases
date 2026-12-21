import { useState } from 'react';
import { View } from 'react-native';

import { QrCode } from '@/components/qr-code';
import { Button, Card, Chip, Row, Section, T } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { errorMessage, notify } from '@/lib/dialogs';
import { containerRefs } from '@/lib/kinds';
import { printLabels, shareLabels } from '@/lib/labels';
import { labelText } from '@/lib/qr';
import type { Batch } from '@/lib/types';

export function LabelSection({ batch }: { batch: Batch }) {
  const refs = containerRefs(batch.ref, batch.containers);
  const [shown, setShown] = useState(0);
  const text = labelText(batch, refs[Math.min(shown, refs.length - 1)]);

  const run = async (fn: (b: Batch) => Promise<void>) => {
    try {
      await fn(batch);
    } catch (e) {
      notify('Labels', errorMessage(e));
    }
  };

  return (
    <Section title={refs.length > 1 ? `Jar labels (${refs.length})` : 'Jar label'}>
      <Card style={{ alignItems: 'center' }}>
        {refs.length > 1 ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, justifyContent: 'center' }}>
            {refs.map((ref, i) => (
              <Chip key={ref} label={ref.slice(-3)} selected={i === shown} onPress={() => setShown(i)} />
            ))}
          </View>
        ) : null}
        <View style={{ backgroundColor: '#fff', padding: Spacing.sm, borderRadius: Radius.sm }}>
          <QrCode value={text} size={220} />
        </View>
        <T variant="small" muted style={{ textAlign: 'center' }}>
          Any phone camera shows this when scanned:
        </T>
        <Card style={{ alignSelf: 'stretch' }}>
          <T variant="small" selectable>
            {text}
          </T>
        </Card>
        <Row style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button title={refs.length > 1 ? `Print all ${refs.length}` : 'Print'} icon="print-outline" onPress={() => run(printLabels)} />
          <Button title="Share PDF" icon="share-outline" variant="secondary" onPress={() => run(shareLabels)} />
        </Row>
        <T variant="small" muted style={{ textAlign: 'center' }}>
          If you change the name, date or ingredients, print new labels. The reference {batch.ref} never changes.
        </T>
      </Card>
    </Section>
  );
}
