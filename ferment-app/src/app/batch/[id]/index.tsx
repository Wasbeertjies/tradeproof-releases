import { Image } from 'expo-image';
import { Link, Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { statusText } from '@/components/batch-card';
import { QrCode } from '@/components/qr-code';
import { Bullets, Button, Card, Chip, Empty, Field, Icon, InfoRow, Row, Screen, Section, T } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { getGuide, typeName } from '@/data/guides';
import { useTheme } from '@/hooks/use-theme';
import { num, round, saltGrams } from '@/lib/calc';
import { formatDate, formatDateTime, today } from '@/lib/dates';
import { choose, confirmAction, errorMessage, notify } from '@/lib/dialogs';
import { labelsHtml, printLabels, shareLabelsPdf } from '@/lib/labels';
import { deletePhoto, pickPhoto } from '@/lib/photos';
import { batchQrValue } from '@/lib/qr';
import { cancelReminder, notificationsSupported, presetDate, scheduleReminder } from '@/lib/reminders';
import { useStore } from '@/lib/store';
import type { Batch, LogEntry, LogKind } from '@/lib/types';

const LOG_META: Record<LogKind, { label: string; icon: React.ComponentProps<typeof Icon>['name'] }> = {
  note: { label: 'Note', icon: 'create-outline' },
  tasting: { label: 'Tasting', icon: 'restaurant-outline' },
  ph: { label: 'pH reading', icon: 'water-outline' },
  gravity: { label: 'Gravity', icon: 'speedometer-outline' },
  burp: { label: 'Burped', icon: 'cloud-outline' },
  feed: { label: 'Fed', icon: 'nutrition-outline' },
  photo: { label: 'Photo', icon: 'camera-outline' },
  status: { label: 'Status', icon: 'flag-outline' },
};

const ALL_KINDS: LogKind[] = ['note', 'tasting', 'ph', 'gravity', 'burp', 'feed', 'photo'];

export default function BatchScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getBatch, ready } = useStore();
  const batch = getBatch(String(id).toUpperCase());

  if (!ready) return <Screen>{null}</Screen>;
  if (!batch) {
    return (
      <Screen>
        <Empty
          icon="help-circle-outline"
          title={`Batch ${id} isn't on this phone`}
          body="Batches are stored on the phone that created them. To see this one here, export a backup on that phone and import it under Tools → Backup."
        />
      </Screen>
    );
  }
  return <BatchDetail batch={batch} />;
}

function BatchDetail({ batch }: { batch: Batch }) {
  const t = useTheme();
  const guide = getGuide(batch.type);
  const status = statusText(batch);
  const { updateBatch, addLog, deleteBatch } = useStore();

  const setStatus = (s: Batch['status']) => {
    updateBatch(batch.id, { status: s, endDate: s === 'active' ? undefined : today() });
    addLog(batch.id, {
      kind: 'status',
      text: s === 'active' ? 'Reactivated' : s === 'done' ? 'Marked finished' : 'Discarded',
    });
  };

  const remove = async () => {
    if (!(await confirmAction('Delete this batch?', 'Its log, photos and reminders will be removed. Printed labels will stop working.', 'Delete', true))) return;
    batch.reminders.forEach((r) => void cancelReminder(r));
    deletePhoto(batch.coverPhotoUri);
    batch.log.forEach((l) => deletePhoto(l.photoUri));
    deleteBatch(batch.id);
    router.back();
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: batch.name,
          headerRight: () => (
            <Link href={`/batch/${batch.id}/edit`} asChild>
              <Pressable accessibilityLabel="Edit batch" style={{ paddingHorizontal: Spacing.sm }}>
                <Icon name="create-outline" size={24} color={t.tint} />
              </Pressable>
            </Link>
          ),
        }}
      />
      <Screen>
        {batch.coverPhotoUri ? (
          <Image source={{ uri: batch.coverPhotoUri }} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: Radius.md }} contentFit="cover" />
        ) : null}
        <View style={{ gap: Spacing.xs }}>
          <T variant="title">{batch.name}</T>
          <T muted>{typeName(batch.type)}</T>
          <T
            variant="heading"
            color={status.tone === 'tint' ? t.tint : status.tone === 'accent' ? t.accent : t.textSecondary}>
            {status.text}
          </T>
        </View>

        <LabelCard batch={batch} />

        <Section title="Details">
          <Card>
            <InfoRow label="Started" value={formatDate(batch.startDate)} />
            <InfoRow label="Target" value={batch.targetDate ? formatDate(batch.targetDate) : '—'} />
            {batch.endDate ? <InfoRow label="Ended" value={formatDate(batch.endDate)} /> : null}
            <InfoRow label="Container" value={batch.container || '—'} />
            <InfoRow label="Location" value={batch.location || '—'} />
            {batch.weightGrams ? <InfoRow label="Weight" value={`${batch.weightGrams} g`} /> : null}
            {batch.saltPercent !== undefined ? (
              <InfoRow
                label="Salt"
                value={`${batch.saltPercent}%${batch.weightGrams ? ` (${round(saltGrams(batch.weightGrams, batch.saltPercent), 1)} g)` : ''}`}
              />
            ) : null}
            <InfoRow label="Label code" value={batch.id} />
          </Card>
          {batch.ingredients ? (
            <Card>
              <T variant="label" muted>
                Ingredients
              </T>
              <T selectable>{batch.ingredients}</T>
            </Card>
          ) : null}
          {batch.notes ? (
            <Card>
              <T variant="label" muted>
                Notes
              </T>
              <T selectable>{batch.notes}</T>
            </Card>
          ) : null}
          <CoverPhoto batch={batch} />
        </Section>

        <LogSection batch={batch} preferred={guide?.logKinds} />

        <RemindersSection batch={batch} />

        {guide ? (
          <Section title={`${guide.name} guide`}>
            <Card>
              <InfoRow label="Typical time" value={guide.time} />
              <InfoRow label="Temperature" value={guide.temperature} />
              <T variant="label" muted style={{ marginTop: Spacing.sm }}>
                Ready when
              </T>
              <Bullets items={guide.doneWhen} />
              <T variant="label" muted style={{ marginTop: Spacing.sm }}>
                Safety
              </T>
              <Bullets items={guide.safety} />
            </Card>
            <Button title="Open full guide" variant="secondary" icon="book-outline" onPress={() => router.push(`/guide/${guide.slug}`)} />
          </Section>
        ) : null}

        <Section title="Status">
          {batch.status === 'active' ? (
            <>
              <Button title="Mark finished" icon="checkmark-done" onPress={() => setStatus('done')} />
              <Button title="Mark discarded" icon="trash-bin-outline" variant="secondary" onPress={() => setStatus('discarded')} />
            </>
          ) : (
            <Button title="Make active again" icon="refresh" variant="secondary" onPress={() => setStatus('active')} />
          )}
          <Button title="Delete batch" icon="trash-outline" variant="danger" onPress={remove} />
        </Section>
      </Screen>
    </>
  );
}

function LabelCard({ batch }: { batch: Batch }) {
  const run = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (e) {
      notify('Could not print', errorMessage(e));
    }
  };
  return (
    <Card style={{ alignItems: 'center' }}>
      <View style={{ backgroundColor: '#fff', padding: Spacing.sm, borderRadius: Radius.sm }}>
        <QrCode value={batchQrValue(batch.id)} size={180} />
      </View>
      <T variant="heading" style={{ fontFamily: 'monospace', letterSpacing: 2 }} selectable>
        {batch.id}
      </T>
      <T variant="small" muted style={{ textAlign: 'center' }}>
        Scan this from the Scan tab to open this batch.
      </T>
      <Row style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
        <Button title="Print label" icon="print-outline" onPress={() => run(() => printLabels(labelsHtml([batch], 'medium', 1)))} />
        <Button title="PDF" icon="share-outline" variant="secondary" onPress={() => run(() => shareLabelsPdf(labelsHtml([batch], 'medium', 1)))} />
      </Row>
    </Card>
  );
}

function CoverPhoto({ batch }: { batch: Batch }) {
  const { updateBatch } = useStore();
  const pick = async () => {
    const source = await choose('Cover photo', 'Add a photo of this batch.', ['Take photo', 'Choose from library']);
    if (source === null) return;
    try {
      const uri = await pickPhoto(source === 0 ? 'camera' : 'library');
      if (!uri) return;
      deletePhoto(batch.coverPhotoUri);
      updateBatch(batch.id, { coverPhotoUri: uri });
    } catch (e) {
      notify('Photo', errorMessage(e));
    }
  };
  return (
    <Button
      title={batch.coverPhotoUri ? 'Change cover photo' : 'Add cover photo'}
      icon="image-outline"
      variant="secondary"
      onPress={pick}
    />
  );
}

function LogSection({ batch, preferred }: { batch: Batch; preferred?: LogKind[] }) {
  const t = useTheme();
  const { addLog, removeLog } = useStore();
  const [kind, setKind] = useState<LogKind | null>(null);
  const [text, setText] = useState('');
  const [value, setValue] = useState('');
  const [rating, setRating] = useState(0);

  const order = [...(preferred ?? []), ...ALL_KINDS.filter((k) => !preferred?.includes(k))];

  const reset = () => {
    setKind(null);
    setText('');
    setValue('');
    setRating(0);
  };

  const start = async (k: LogKind) => {
    if (k === 'burp' || k === 'feed') {
      addLog(batch.id, { kind: k });
      return;
    }
    if (k === 'photo') {
      const source = await choose('Add photo', 'Log a photo of this batch.', ['Take photo', 'Choose from library']);
      if (source === null) return;
      try {
        const uri = await pickPhoto(source === 0 ? 'camera' : 'library');
        if (uri) addLog(batch.id, { kind: 'photo', photoUri: uri });
      } catch (e) {
        notify('Photo', errorMessage(e));
      }
      return;
    }
    setKind(k);
  };

  const save = () => {
    if (!kind) return;
    const n = num(value);
    if (kind === 'ph' && (n === null || n < 0 || n > 14)) return notify('pH', 'Enter a pH between 0 and 14.');
    if (kind === 'gravity' && (n === null || n < 0.98 || n > 1.2)) return notify('Gravity', 'Enter a gravity like 1.050.');
    addLog(batch.id, {
      kind,
      text: text.trim() || undefined,
      ph: kind === 'ph' ? n! : undefined,
      gravity: kind === 'gravity' ? n! : undefined,
      rating: kind === 'tasting' && rating ? rating : undefined,
    });
    reset();
  };

  const del = async (entry: LogEntry) => {
    if (await confirmAction('Delete entry?', LOG_META[entry.kind].label, 'Delete', true)) {
      deletePhoto(entry.photoUri);
      removeLog(batch.id, entry.id);
    }
  };

  return (
    <Section title="Log">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
        {order.map((k) => (
          <Chip key={k} label={`+ ${LOG_META[k].label.replace('Burped', 'Burp').replace('Fed', 'Feed')}`} selected={kind === k} onPress={() => start(k)} />
        ))}
      </View>
      {kind ? (
        <Card>
          <T variant="heading">{LOG_META[kind].label}</T>
          {kind === 'ph' || kind === 'gravity' ? (
            <Field
              label={kind === 'ph' ? 'pH' : 'Specific gravity'}
              value={value}
              onChangeText={setValue}
              keyboardType="decimal-pad"
              placeholder={kind === 'ph' ? '3.5' : '1.050'}
              autoFocus
            />
          ) : null}
          {kind === 'tasting' ? (
            <Row>
              <T muted>Rating</T>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable key={n} onPress={() => setRating(n === rating ? 0 : n)} accessibilityLabel={`${n} stars`}>
                  <Icon name={n <= rating ? 'star' : 'star-outline'} size={26} color={t.accent} />
                </Pressable>
              ))}
            </Row>
          ) : null}
          <Field
            label={kind === 'tasting' ? 'Tasting notes' : 'Note'}
            value={text}
            onChangeText={setText}
            multiline
            autoFocus={kind === 'note' || kind === 'tasting'}
            placeholder={kind === 'tasting' ? 'Sourness, saltiness, texture, fizz…' : ''}
          />
          <Row>
            <Button title="Save" icon="checkmark" onPress={save} style={{ flex: 1 }} />
            <Button title="Cancel" variant="secondary" onPress={reset} style={{ flex: 1 }} />
          </Row>
        </Card>
      ) : null}
      {batch.log.map((entry) => (
        <Card key={entry.id} onPress={() => del(entry)}>
          <Row>
            <Icon name={LOG_META[entry.kind].icon} size={18} color={t.tint} />
            <T style={{ fontWeight: '600', flex: 1 }}>
              {LOG_META[entry.kind].label}
              {entry.ph !== undefined ? ` · pH ${entry.ph}` : ''}
              {entry.gravity !== undefined ? ` · ${entry.gravity.toFixed(3)}` : ''}
              {entry.rating ? ` · ${'★'.repeat(entry.rating)}${'☆'.repeat(5 - entry.rating)}` : ''}
            </T>
            <T variant="small" muted>
              {formatDateTime(entry.date)}
            </T>
          </Row>
          {entry.text ? <T>{entry.text}</T> : null}
          {entry.photoUri ? (
            <Image source={{ uri: entry.photoUri }} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: Radius.sm }} />
          ) : null}
        </Card>
      ))}
      {batch.log.length > 0 ? (
        <T variant="small" muted>
          Tap an entry to delete it.
        </T>
      ) : null}
    </Section>
  );
}

function RemindersSection({ batch }: { batch: Batch }) {
  const t = useTheme();
  const guide = getGuide(batch.type);
  const { addReminder, removeReminder } = useStore();
  const [title, setTitle] = useState('');
  const [days, setDays] = useState('1');
  const [hour, setHour] = useState('9');
  const [daily, setDaily] = useState(false);
  // Captured once per mount; good enough to hide reminders that already fired.
  const [now] = useState(() => Date.now());

  const add = async (opts: { title: string; date: Date; daily?: boolean }) => {
    try {
      const r = await scheduleReminder({ batchId: batch.id, batchName: batch.name, ...opts });
      addReminder(batch.id, r);
      if (!notificationsSupported) notify('Saved', 'Reminders are saved, but notifications only fire in the phone app.');
    } catch (e) {
      notify('Reminder', errorMessage(e));
    }
  };

  const addCustom = () => {
    const d = num(days);
    const h = num(hour);
    if (!title.trim()) return notify('Reminder', 'Give the reminder a name.');
    if (d === null || d < 0 || h === null || h < 0 || h > 23) return notify('Reminder', 'Check the days and hour (0–23).');
    const date = new Date();
    date.setDate(date.getDate() + Math.round(d));
    date.setHours(Math.floor(h), 0, 0, 0);
    if (!daily && date.getTime() <= Date.now()) return notify('Reminder', 'That time has already passed today.');
    void add({ title: title.trim(), date, daily });
    setTitle('');
  };

  const targetReminder = () => {
    if (!batch.targetDate) return;
    const [y, m, d] = batch.targetDate.split('-').map(Number);
    const date = new Date(y, m - 1, d, 9, 0, 0);
    if (date.getTime() <= Date.now()) return notify('Reminder', 'The target date has already passed.');
    void add({ title: `${batch.name} should be ready`, date });
  };

  const cancel = async (rid: string) => {
    const r = batch.reminders.find((x) => x.id === rid);
    if (!r) return;
    if (await confirmAction('Cancel reminder?', r.title, 'Cancel reminder', true)) {
      await cancelReminder(r);
      removeReminder(batch.id, rid);
    }
  };

  const upcoming = batch.reminders.filter((r) => r.daily || new Date(r.date).getTime() > now);

  return (
    <Section title="Reminders">
      {upcoming.map((r) => (
        <Card key={r.id} onPress={() => cancel(r.id)}>
          <Row>
            <Icon name={r.daily ? 'repeat' : 'alarm-outline'} size={18} color={t.tint} />
            <T style={{ flex: 1 }}>{r.title}</T>
            <T variant="small" muted>
              {r.daily
                ? `Daily ${new Date(r.date).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`
                : formatDateTime(r.date)}
            </T>
          </Row>
        </Card>
      ))}
      {upcoming.length ? (
        <T variant="small" muted>
          Tap a reminder to cancel it.
        </T>
      ) : null}
      {batch.status === 'active' ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
            {batch.targetDate ? <Chip label="On target date, 9 am" onPress={targetReminder} /> : null}
            {guide?.reminderPresets.map((p) => (
              <Chip
                key={p.title}
                label={`${p.title} · ${p.daily ? 'daily 9 am' : p.days < 1 ? `in ${Math.round(p.days * 24)} h` : `in ${p.days} d`}`}
                onPress={() => add({ title: p.title, date: presetDate(p.days), daily: p.daily })}
              />
            ))}
          </View>
          <Card>
            <T variant="heading">Custom reminder</T>
            <Field label="What" value={title} onChangeText={setTitle} placeholder="e.g. Second ferment" />
            <Row>
              <View style={{ flex: 1 }}>
                <Field label={daily ? 'Starting in (days)' : 'In (days)'} value={days} onChangeText={setDays} keyboardType="number-pad" />
              </View>
              <View style={{ flex: 1 }}>
                <Field label="At hour (0–23)" value={hour} onChangeText={setHour} keyboardType="number-pad" />
              </View>
            </Row>
            <Row>
              <Chip label="Once" selected={!daily} onPress={() => setDaily(false)} />
              <Chip label="Every day" selected={daily} onPress={() => setDaily(true)} />
            </Row>
            <Button title="Add reminder" icon="alarm-outline" variant="secondary" onPress={addCustom} />
          </Card>
        </>
      ) : null}
    </Section>
  );
}
