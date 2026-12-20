import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Card, Chip, Field, Icon, Row, Screen, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { CATEGORIES, GUIDES, type GuideCategory } from '@/data/guides';
import { useTheme } from '@/hooks/use-theme';

export default function GuidesScreen() {
  const t = useTheme();
  const [category, setCategory] = useState<GuideCategory | null>(null);
  const [query, setQuery] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GUIDES.filter((g) => !category || g.category === category).filter(
      (g) => !q || g.name.toLowerCase().includes(q) || g.summary.toLowerCase().includes(q),
    );
  }, [category, query]);

  return (
    <Screen>
      <Field label="Search guides" value={query} onChangeText={setQuery} placeholder="e.g. kimchi, kefir, mead" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
        <Chip label="All" selected={!category} onPress={() => setCategory(null)} />
        {CATEGORIES.map((c) => (
          <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </View>
      {shown.map((g) => (
        <Card key={g.slug} onPress={() => router.push(`/guide/${g.slug}`)}>
          <Row>
            <View style={{ flex: 1, gap: 2 }}>
              <T variant="heading">{g.name}</T>
              <T muted numberOfLines={2}>
                {g.summary}
              </T>
              <T variant="small" color={t.tint} style={{ fontWeight: '600' }}>
                {g.category} · {g.difficulty} · {g.time}
              </T>
            </View>
            <Icon name="chevron-forward" size={18} color={t.textSecondary} />
          </Row>
        </Card>
      ))}
      <T variant="small" muted>
        These guides summarise common home-fermentation practice. Times vary with temperature and ingredients, so go by
        taste and the signs described. If something looks or smells wrong, throw it out.
      </T>
    </Screen>
  );
}
