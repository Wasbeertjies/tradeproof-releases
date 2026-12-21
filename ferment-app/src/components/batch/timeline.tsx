import { View } from 'react-native';

import { cureSummary } from '@/components/ingredient-fields';
import { Card, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { daysBetween, fermentAge, formatDate, today } from '@/lib/dates';
import { cureFigures, ingredientLines, saltPercent } from '@/lib/ingredients';
import { isEnded } from '@/lib/kinds';
import { planFor } from '@/lib/plan';
import type { Batch, RecipeLines } from '@/lib/types';

const BOLD = { fontWeight: '600' } as const;

/** Dates, countdown and the original ingredients, laid out as a batch record. */
export function Timeline({ batch }: { batch: Batch }) {
  const t = useTheme();
  const ended = isEnded(batch.status);
  const plan = !ended && batch.plannedDays ? planFor(batch.kind, batch.startDate, batch.plannedDays) : null;
  const day = daysBetween(batch.startDate, today());

  return (
    <Card>
      <DateLine label="Started" date={batch.startDate} />
      {ended ? (
        <>
          <DateLine label="Ended" date={batch.endDate} />
          <T muted>Ran for {fermentAge(batch.startDate, batch.endDate)}.</T>
        </>
      ) : (
        <>
          <T>
            <T style={BOLD}>Today </T>
            {formatDate(today())}
            {day > 0 ? ` (day ${day})` : ''}
          </T>
          {plan ? (
            <>
              <DateLine label={plan.label} date={plan.dueDate} />
              <T variant="heading" color={plan.remaining < 0 ? t.danger : t.tint}>
                {plan.countdown}
              </T>
            </>
          ) : (
            <T variant="small" muted>
              Add a planned period (Edit) to see when this batch is due for assessment.
            </T>
          )}
        </>
      )}

      {batch.ingredients ? <IngredientList title="Original ingredients" src={batch} /> : null}

      {plan ? <T style={{ marginTop: Spacing.sm }}>{plan.advice}</T> : null}
    </Card>
  );
}

/** The ingredient list, with salt % and cure figures after the lines they belong to. */
export function IngredientList({ title, src }: { title: string; src: Pick<Batch, 'ingredients' | RecipeLines> }) {
  const salt = saltPercent(src.ingredients, src.saltBaseLine, src.saltLine);
  const cure = cureFigures(src.ingredients, src.cureBaseLine, src.cureLine, src.cureNitritePct, src.cureNitratePct);

  const extra = (line: string) => {
    if (salt !== null && line === src.saltLine) return ` (${salt.toFixed(2)}%)`;
    if (cure && line === src.cureLine) return ` (${cureSummary(cure, src.cureNitritePct, src.cureNitratePct)})`;
    return '';
  };

  return (
    <View style={{ gap: 2, marginTop: Spacing.sm }}>
      <T style={BOLD}>{title}</T>
      {ingredientLines(src.ingredients).map((line, i) => (
        <T key={i} selectable>
          {line}
          {extra(line)}
        </T>
      ))}
    </View>
  );
}

function DateLine({ label, date }: { label: string; date?: string }) {
  return (
    <T>
      <T style={BOLD}>{label} </T>
      {formatDate(date)}
    </T>
  );
}
