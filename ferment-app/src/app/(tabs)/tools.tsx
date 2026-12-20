import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Chip, Field, Row, Screen, Section, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { SYMPTOMS, VERDICT_LABEL, type Verdict } from '@/data/troubleshooting';
import { useTheme } from '@/hooks/use-theme';
import { exportBackup, readBackup } from '@/lib/backup';
import { abv, cToF, fToC, num, round, saltGrams } from '@/lib/calc';
import { choose, errorMessage, notify } from '@/lib/dialogs';
import { useStore } from '@/lib/store';

function SaltCalculator() {
  const t = useTheme();
  const [mode, setMode] = useState<'dry' | 'brine'>('dry');
  const [weight, setWeight] = useState('');
  const [pct, setPct] = useState('2');
  const w = num(weight);
  const p = num(pct);
  const grams = w !== null && p !== null ? saltGrams(w, p) : null;

  return (
    <Card>
      <T variant="heading">Salt calculator</T>
      <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
        <Chip label="Dry salt (kraut, kimchi)" selected={mode === 'dry'} onPress={() => { setMode('dry'); setPct('2'); }} />
        <Chip label="Brine (pickles)" selected={mode === 'brine'} onPress={() => { setMode('brine'); setPct('3.5'); }} />
      </View>
      <Field
        label={mode === 'dry' ? 'Vegetable weight (g)' : 'Water weight (g) — 1 mL water ≈ 1 g'}
        value={weight}
        onChangeText={setWeight}
        keyboardType="decimal-pad"
        placeholder={mode === 'dry' ? 'e.g. 1000' : 'e.g. 1000'}
      />
      <Field label="Salt %" value={pct} onChangeText={setPct} keyboardType="decimal-pad" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
        {(mode === 'dry' ? ['2', '2.5', '3'] : ['2.5', '3.5', '5']).map((v) => (
          <Chip key={v} label={`${v}%`} selected={pct === v} onPress={() => setPct(v)} />
        ))}
      </View>
      {grams !== null ? (
        <T variant="title" color={t.tint}>
          {round(grams, 1)} g salt
        </T>
      ) : null}
      <T variant="small" muted>
        Weigh salt rather than using spoons: a teaspoon weighs roughly 3 g (flaky kosher) to 6 g (fine table salt).
        Use salt without iodine or anti-caking agents if you can. Typical: 2–2.5% for sauerkraut, 3.5–5% brine for
        cucumbers.
      </T>
    </Card>
  );
}

function AbvCalculator() {
  const t = useTheme();
  const [og, setOg] = useState('');
  const [fg, setFg] = useState('');
  const o = num(og);
  const f = num(fg);
  const valid = o !== null && f !== null && o > 0.98 && o < 1.2 && f > 0.98 && f < 1.2 && o >= f;
  return (
    <Card>
      <T variant="heading">Alcohol (ABV) from hydrometer</T>
      <Row>
        <View style={{ flex: 1 }}>
          <Field label="Original gravity" value={og} onChangeText={setOg} keyboardType="decimal-pad" placeholder="1.050" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Final gravity" value={fg} onChangeText={setFg} keyboardType="decimal-pad" placeholder="1.000" />
        </View>
      </Row>
      {valid ? (
        <T variant="title" color={t.tint}>
          ≈ {round(abv(o!, f!), 1)}% ABV
        </T>
      ) : og && fg ? (
        <T muted>Enter gravities like 1.050, with the original higher than the final.</T>
      ) : null}
      <T variant="small" muted>
        Uses (OG − FG) × 131.25. Good for beer and cider; it reads somewhat low for strong meads and wines.
      </T>
    </Card>
  );
}

function TempConverter() {
  const [c, setC] = useState('');
  const [f, setF] = useState('');
  return (
    <Card>
      <T variant="heading">Temperature</T>
      <Row>
        <View style={{ flex: 1 }}>
          <Field
            label="°C"
            value={c}
            keyboardType="numbers-and-punctuation"
            onChangeText={(v) => {
              setC(v);
              const n = num(v);
              setF(n === null ? '' : round(cToF(n), 1));
            }}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            label="°F"
            value={f}
            keyboardType="numbers-and-punctuation"
            onChangeText={(v) => {
              setF(v);
              const n = num(v);
              setC(n === null ? '' : round(fToC(n), 1));
            }}
          />
        </View>
      </Row>
    </Card>
  );
}

function SafetyChecker() {
  const t = useTheme();
  const [open, setOpen] = useState<string | null>(null);
  const color = (v: Verdict) => (v === 'normal' ? t.tint : v === 'caution' ? t.warning : t.danger);
  return (
    <Section title="Is it safe? What am I seeing?">
      {SYMPTOMS.map((s) => (
        <Card key={s.title} onPress={() => setOpen(open === s.title ? null : s.title)}>
          <Row>
            <T style={{ flex: 1, fontWeight: '600' }}>{s.title}</T>
            <T variant="small" color={color(s.verdict)} style={{ fontWeight: '700' }}>
              {VERDICT_LABEL[s.verdict]}
            </T>
          </Row>
          {open === s.title ? <T muted>{s.detail}</T> : null}
        </Card>
      ))}
      <T variant="small" muted>
        When in doubt, throw it out. This is general guidance, not a lab test.
      </T>
    </Section>
  );
}

function Backup() {
  const { batches, importBatches } = useStore();
  const run = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (e) {
      notify('Something went wrong', errorMessage(e));
    }
  };
  return (
    <Card>
      <T variant="heading">Backup</T>
      <T muted>
        Your batches live only on this phone. Export a backup file to keep them safe, or import one to move them to
        another phone. Photos are not included.
      </T>
      <Button
        title={`Export ${batches.length} batch${batches.length === 1 ? '' : 'es'}`}
        icon="share-outline"
        variant="secondary"
        disabled={batches.length === 0}
        onPress={() => run(() => exportBackup(batches))}
      />
      <Button
        title="Import backup"
        icon="download-outline"
        variant="secondary"
        onPress={() =>
          run(async () => {
            const incoming = await readBackup();
            if (!incoming) return;
            if (incoming.length === 0) {
              notify('Nothing to import', 'No batches were found in that file.');
              return;
            }
            const pick = await choose(
              `Import ${incoming.length} batches?`,
              'Merge keeps your current batches and adds or updates the ones from the file. Replace deletes everything on this phone first.',
              ['Merge', 'Replace all'],
            );
            if (pick === 0) notify('Imported', `${importBatches(incoming, 'merge')} batches merged.`);
            if (pick === 1) notify('Imported', `${importBatches(incoming, 'replace')} batches loaded.`);
          })
        }
      />
    </Card>
  );
}

export default function ToolsScreen() {
  return (
    <Screen>
      <Card>
        <T variant="heading">QR labels</T>
        <T muted>Print labels for several jars at once, or save them as a PDF.</T>
        <Button title="Print labels" icon="print-outline" onPress={() => router.push('/labels')} />
      </Card>
      <SaltCalculator />
      <AbvCalculator />
      <TempConverter />
      <SafetyChecker />
      <Backup />
    </Screen>
  );
}
