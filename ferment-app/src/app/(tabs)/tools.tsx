import { router } from 'expo-router';

import { Button, Card, Icon, Row, Screen, Section, T, type IconName } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { readingText, useChambers } from '@/lib/chambers';
import { useCultures } from '@/lib/cultures';
import { feedingStatus } from '@/lib/cultures-status';
import { formatDate } from '@/lib/dates';

export default function ToolsScreen() {
  const t = useTheme();
  const cultures = useCultures();
  const chambers = useChambers();

  const addCulture = () => {
    const c = cultures.create({ name: 'New culture', type: 'Sourdough starter', notes: '', feedings: [] });
    router.push(`/culture/${c.id}`);
  };
  const addChamber = () => {
    const c = chambers.create({ name: 'New chamber', type: 'Curing chamber', notes: '', readings: [] });
    router.push(`/chamber/${c.id}`);
  };

  return (
    <Screen>
      <Row>
        <ToolLink icon="calculator-outline" title="Calculators" body="Salt, brine, cure, dough, honey" href="/tools/calculators" />
        <ToolLink icon="stats-chart-outline" title="Stats" body="Success rate, scores, costs" href="/tools/stats" />
      </Row>

      <Section title="Starters & cultures">
        {cultures.items.map((c) => {
          const status = feedingStatus(c);
          return (
            <Card key={c.id} onPress={() => router.push(`/culture/${c.id}`)}>
              <T variant="heading">{c.name}</T>
              <T muted>{c.type}</T>
              <T variant="small" color={status.overdue ? t.danger : t.tint} style={{ fontWeight: '600' }}>
                {status.text}
              </T>
            </Card>
          );
        })}
        <Button title="Add starter or culture" icon="add" variant="secondary" onPress={addCulture} />
      </Section>

      <Section title="Chambers">
        {chambers.items.map((c) => {
          const latest = c.readings[c.readings.length - 1];
          return (
            <Card key={c.id} onPress={() => router.push(`/chamber/${c.id}`)}>
              <T variant="heading">{c.name}</T>
              <T muted>{c.type}</T>
              <T variant="small" color={t.tint} style={{ fontWeight: '600' }}>
                {latest ? `${formatDate(latest.date)}: ${readingText(latest, c) || latest.note}` : 'No readings yet'}
              </T>
            </Card>
          );
        })}
        <Button title="Add chamber or fridge" icon="add" variant="secondary" onPress={addChamber} />
      </Section>
    </Screen>
  );
}

function ToolLink({ icon, title, body, href }: { icon: IconName; title: string; body: string; href: '/tools/calculators' | '/tools/stats' }) {
  const t = useTheme();
  return (
    <Card style={{ flex: 1 }} onPress={() => router.push(href)}>
      <Icon name={icon} size={28} color={t.tint} />
      <T variant="heading">{title}</T>
      <T variant="small" muted>
        {body}
      </T>
    </Card>
  );
}
