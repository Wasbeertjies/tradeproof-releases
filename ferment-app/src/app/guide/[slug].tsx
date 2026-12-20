import { Stack, router, useLocalSearchParams } from 'expo-router';

import { Bullets, Button, Card, Empty, InfoRow, Screen, Section, T } from '@/components/ui';
import { getGuide } from '@/data/guides';
import { useTheme } from '@/hooks/use-theme';

export default function GuideScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const guide = getGuide(slug);
  const t = useTheme();

  if (!guide) {
    return (
      <Screen>
        <Empty icon="book-outline" title="Guide not found" body="This guide doesn't exist." />
      </Screen>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: guide.name }} />
      <Screen>
        <T variant="title">{guide.name}</T>
        <T muted>{guide.summary}</T>
        <Card>
          <InfoRow label="Category" value={guide.category} />
          <InfoRow label="Difficulty" value={guide.difficulty} />
          <InfoRow label="Time" value={guide.time} />
          <InfoRow label="Temperature" value={guide.temperature} />
          {guide.defaults.saltPercent ? <InfoRow label="Salt" value={`${guide.defaults.saltPercent}% (typical)`} /> : null}
        </Card>
        <Button
          title={`Start a ${guide.name.toLowerCase()} batch`}
          icon="add"
          onPress={() => router.push({ pathname: '/batch/new', params: { type: guide.slug } })}
        />
        <Section title="Ingredients">
          <Bullets items={guide.ingredients} />
        </Section>
        <Section title="Equipment">
          <Bullets items={guide.equipment} />
        </Section>
        <Section title="Method">
          <Bullets items={guide.steps} numbered />
        </Section>
        <Section title="It's ready when">
          <Bullets items={guide.doneWhen} />
        </Section>
        <Section title="Troubleshooting">
          {guide.troubleshooting.map((x) => (
            <Card key={x.problem}>
              <T style={{ fontWeight: '600' }}>{x.problem}</T>
              <T muted>{x.answer}</T>
            </Card>
          ))}
        </Section>
        <Section title="Safety">
          <Card style={{ borderColor: t.danger }}>
            <Bullets items={guide.safety} />
          </Card>
        </Section>
        <Section title="Storage">
          <T>{guide.storage}</T>
        </Section>
      </Screen>
    </>
  );
}
