import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { Card, Field, Screen, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { brineSalt, doughFigures, equilibriumCure, honeyFor, saltFor } from '@/lib/calculators';
import { parseAmount } from '@/lib/money';

/** Number boxes for one calculator: their typed text, and their values (0 when empty or invalid). */
function useNumbers<K extends string>(defaults: Record<K, string>) {
  const [text, setText] = useState(defaults);
  const value = (k: K) => parseAmount(text[k]) ?? 0;
  const field = (k: K, label: string, placeholder?: string) => (
    <View style={{ flex: 1, minWidth: 140 }}>
      <Field
        label={label}
        value={text[k]}
        onChangeText={(x) => setText((p) => ({ ...p, [k]: x }))}
        keyboardType="decimal-pad"
        placeholder={placeholder}
      />
    </View>
  );
  return { value, field };
}

function Calculator({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <T variant="heading">{title}</T>
      {children}
    </Card>
  );
}

const Inputs = ({ children }: { children: ReactNode }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>{children}</View>
);

function Answer({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <T variant="heading" color={t.tint}>
      {children}
    </T>
  );
}

const g = (n: number) => `${n.toFixed(n < 10 ? 2 : 1)} g`;

export default function CalculatorsScreen() {
  return (
    <Screen>
      <SaltCalculator />
      <BrineCalculator />
      <CureCalculator />
      <DoughCalculator />
      <HoneyCalculator />
    </Screen>
  );
}

function SaltCalculator() {
  const n = useNumbers({ weight: '', pct: '2' });
  const salt = saltFor(n.value('weight'), n.value('pct'));
  return (
    <Calculator title="Salt for a dry-salted ferment">
      <Inputs>
        {n.field('weight', 'Weight (g)', 'e.g. 1492')}
        {n.field('pct', 'Salt %')}
      </Inputs>
      {salt > 0 ? <Answer>{g(salt)} salt</Answer> : null}
      <T variant="small" muted>
        Weigh the vegetables after trimming, then work out the salt from that weight.
      </T>
    </Calculator>
  );
}

function BrineCalculator() {
  const n = useNumbers({ water: '', pct: '' });
  const { ofWater, ofBrine } = brineSalt(n.value('water'), n.value('pct'));
  return (
    <Calculator title="Brine">
      <Inputs>
        {n.field('water', 'Water (ml)', 'e.g. 1000')}
        {n.field('pct', 'Brine %', 'e.g. 3')}
      </Inputs>
      {ofWater > 0 ? (
        <>
          <Answer>{g(ofWater)} salt</Answer>
          <T variant="small" muted>
            That is salt as a % of the water. If your recipe means % of the finished brine (water + salt), use{' '}
            {g(ofBrine)}. Check which one your recipe means.
          </T>
        </>
      ) : null}
    </Calculator>
  );
}

function CureCalculator() {
  const n = useNumbers({ meat: '', salt: '', sugar: '', cure: '', nitrite: '' });
  const r = equilibriumCure(n.value('meat'), n.value('salt'), n.value('sugar'), n.value('cure'), n.value('nitrite'));
  return (
    <Calculator title="Equilibrium cure (charcuterie)">
      <Inputs>
        {n.field('meat', 'Meat (g)', 'e.g. 2000')}
        {n.field('salt', 'Salt %', 'from your recipe')}
        {n.field('sugar', 'Sugar %', 'optional')}
        {n.field('cure', 'Curing salt %', 'from your recipe')}
        {n.field('nitrite', 'Nitrite % on packet', 'e.g. 6.25')}
      </Inputs>
      {n.value('meat') > 0 ? (
        <View style={{ gap: 2 }}>
          {r.saltG > 0 ? <Answer>{g(r.saltG)} salt</Answer> : null}
          {r.sugarG > 0 ? <Answer>{g(r.sugarG)} sugar</Answer> : null}
          {r.cureG > 0 ? <Answer>{g(r.cureG)} curing salt</Answer> : null}
          {r.nitritePpm > 0 ? <T>That gives {Math.round(r.nitritePpm)} ppm nitrite.</T> : null}
        </View>
      ) : null}
      <T variant="small" muted>
        Take the percentages from a tested recipe and the nitrite % from your curing salt’s packet. Weigh curing salt on a
        scale that reads to 0.1 g or better: too much nitrite is poisonous, too little does not protect the meat.
      </T>
    </Calculator>
  );
}

function DoughCalculator() {
  const n = useNumbers({ flour: '', water: '', starter: '', starterHydration: '100', salt: '' });
  const r = doughFigures(n.value('flour'), n.value('water'), n.value('starter'), n.value('starterHydration'), n.value('salt'));
  return (
    <Calculator title="Sourdough hydration">
      <Inputs>
        {n.field('flour', 'Flour (g)', 'e.g. 450')}
        {n.field('water', 'Water (g)', 'e.g. 315')}
        {n.field('starter', 'Starter (g)', 'e.g. 100')}
        {n.field('starterHydration', 'Starter hydration %')}
        {n.field('salt', 'Salt (g)', 'e.g. 10')}
      </Inputs>
      {r.totalFlour > 0 ? (
        <View style={{ gap: 2 }}>
          <Answer>{r.hydrationPct.toFixed(1)}% hydration</Answer>
          <T>
            Total flour {g(r.totalFlour)} · total water {g(r.totalWater)}
            {r.saltPct > 0 ? ` · salt ${r.saltPct.toFixed(1)}%` : ''} · starter {r.starterPct.toFixed(0)}% of flour
          </T>
        </View>
      ) : null}
      <T variant="small" muted>
        Includes the flour and water inside the starter. A 100% starter is equal weights of flour and water.
      </T>
    </Calculator>
  );
}

function HoneyCalculator() {
  const n = useNumbers({ litres: '', gravity: '' });
  const kg = honeyFor(n.value('litres'), n.value('gravity'));
  return (
    <Calculator title="Honey for a mead">
      <Inputs>
        {n.field('litres', 'Total volume (L)', 'e.g. 4.5')}
        {n.field('gravity', 'Target gravity', 'e.g. 1.100')}
      </Inputs>
      {kg > 0 ? <Answer>About {kg.toFixed(2)} kg honey</Answer> : null}
      <T variant="small" muted>
        An estimate: honey varies. Total volume means the finished must (honey and water together). Mix, measure the
        gravity with your hydrometer and adjust.
      </T>
    </Calculator>
  );
}
