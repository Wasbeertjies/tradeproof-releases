import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { typeName } from '@/data/guides';

import { formatDate } from './dates';
import { batchQrValue, qrSvg } from './qr';
import type { Batch } from './types';

export type LabelSize = 'small' | 'medium' | 'large';

export const LABEL_SIZES: Record<LabelSize, { label: string; width: string; qr: string; font: number }> = {
  small: { label: 'Small (1.5 in / 38 mm QR)', width: '2.6in', qr: '1.5in', font: 8 },
  medium: { label: 'Medium (2 in / 51 mm QR)', width: '3.5in', qr: '2in', font: 10 },
  large: { label: 'Large (2.75 in / 70 mm QR)', width: '4.6in', qr: '2.75in', font: 12 },
};

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export function labelsHtml(batches: Batch[], size: LabelSize, copies: number): string {
  const s = LABEL_SIZES[size];
  const cards: string[] = [];
  for (const b of batches) {
    const card = `
      <div class="label">
        ${qrSvg(batchQrValue(b.id), s.qr)}
        <div class="text">
          <div class="name">${esc(b.name)}</div>
          <div>${esc(typeName(b.type))}</div>
          <div>Started ${esc(formatDate(b.startDate))}</div>
          ${b.targetDate ? `<div>Ready ~${esc(formatDate(b.targetDate))}</div>` : ''}
          ${b.saltPercent ? `<div>Salt ${b.saltPercent}%</div>` : ''}
          <div class="code">${esc(b.id)}</div>
        </div>
      </div>`;
    for (let i = 0; i < copies; i++) cards.push(card);
  }
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Ferment labels</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  @page { margin: 0.4in; }
  body { font-family: -apple-system, Roboto, Helvetica, Arial, sans-serif; margin: 0; color: #000; }
  .sheet { display: flex; flex-wrap: wrap; gap: 0.15in; }
  .label { width: ${s.width}; box-sizing: border-box; border: 1px dashed #999; border-radius: 6px; padding: 0.08in;
           display: flex; gap: 0.08in; align-items: center; page-break-inside: avoid; break-inside: avoid; }
  .label svg { flex: none; }
  .text { font-size: ${s.font}pt; line-height: 1.25; overflow: hidden; }
  .name { font-weight: 700; font-size: ${s.font + 2}pt; margin-bottom: 2pt; }
  .code { font-family: Menlo, Consolas, monospace; letter-spacing: 1px; margin-top: 3pt; }
</style></head><body><div class="sheet">${cards.join('')}</div></body></html>`;
}

/** Opens the system print dialog (AirPrint / Android print), which can also save as PDF. */
export async function printLabels(html: string) {
  if (Platform.OS === 'web') {
    const w = window.open('', '_blank');
    if (!w) throw new Error('Allow pop-ups to print labels.');
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
    return;
  }
  await Print.printAsync({ html });
}

/** Renders to a PDF file and opens the share sheet (send to a label printer app, email, files...). */
export async function shareLabelsPdf(html: string) {
  if (Platform.OS === 'web') return printLabels(html);
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Ferment labels' });
  }
}
