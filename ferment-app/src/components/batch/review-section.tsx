import { Pressable, View } from 'react-native';

import { Chip, Field, Row, Section, T } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { SCORE_KEYS } from '@/lib/kinds';
import { useStore } from '@/lib/store';
import type { Batch, Review, ScoreKey } from '@/lib/types';

const SCALE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function ReviewSection({ batch }: { batch: Batch }) {
  const { updateBatch } = useStore();
  const review = batch.review;
  const save = (patch: Partial<Review>) => updateBatch(batch.id, { review: { ...review, ...patch } });

  const setScore = (key: ScoreKey, score: number) => {
    const scores = { ...review.scores };
    // Tapping the current score again clears it.
    if (scores[key] === score) delete scores[key];
    else scores[key] = score;
    save({ scores });
  };

  return (
    <Section title="Tasting & review">
      <T variant="small" muted>
        Scores record quality only. They say nothing about whether the batch is safe.
      </T>
      {SCORE_KEYS.map((key) => (
        <ScoreRow key={key} label={key} value={review.scores[key]} onPick={(n) => setScore(key, n)} />
      ))}
      <Field label="What worked" value={review.worked} onChangeText={(x) => save({ worked: x })} multiline />
      <Field label="What didn't work" value={review.didNotWork} onChangeText={(x) => save({ didNotWork: x })} multiline />
      <Field label="Change next time" value={review.changeNextTime} onChangeText={(x) => save({ changeNextTime: x })} multiline />
      <View style={{ gap: Spacing.xs }}>
        <T variant="label" muted>
          Make it again?
        </T>
        <Row>
          <Chip label="Yes" selected={review.makeAgain === true} onPress={() => save({ makeAgain: true })} />
          <Chip label="No" selected={review.makeAgain === false} onPress={() => save({ makeAgain: false })} />
        </Row>
      </View>
    </Section>
  );
}

function ScoreRow({ label, value, onPick }: { label: string; value?: number; onPick: (n: number) => void }) {
  const t = useTheme();
  return (
    <View style={{ gap: Spacing.xs }}>
      <Row>
        <T style={{ flex: 1 }}>{label}</T>
        <T muted>{value ? `${value}/10` : '—'}</T>
      </Row>
      <Row style={{ gap: 4 }}>
        {SCALE.map((n) => {
          const on = value !== undefined && n <= value;
          return (
            <Pressable
              key={n}
              accessibilityLabel={`${label} ${n}`}
              onPress={() => onPick(n)}
              style={{
                flex: 1,
                height: 28,
                borderRadius: Radius.sm,
                backgroundColor: on ? t.tint : t.chip,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <T variant="small" color={on ? t.tintText : t.textSecondary}>
                {n}
              </T>
            </Pressable>
          );
        })}
      </Row>
    </View>
  );
}
