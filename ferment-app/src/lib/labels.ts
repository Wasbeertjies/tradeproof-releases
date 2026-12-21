import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { formatDate } from './dates';
import { containerRefs } from './kinds';
import { labelText, qrSvg } from './qr';
import type { Batch } from './types';

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function labelCard(b: Batch, labelRef: string): string {
  return `
    <div class="label">
      ${qrSvg(labelText(b, labelRef), '2in')}
      <div class="text">
        <div class="ref">${esc(labelRef)}</div>
        <div class="name">${esc(b.name)}</div>
        ${b.kind ? `<div>${esc(b.kind)}</div>` : ''}
        <div>Started ${esc(formatDate(b.startDate))}</div>
      </div>
    </div>`;
}

/** A printable page with one label per container. */
export function labelsHtml(b: Batch): string {
  const cards = containerRefs(b.ref, b.containers).map((ref) => labelCard(b, ref));
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(b.ref)}</title>
<style>
  @page { margin: 0.4in; }
  body { font-family: -apple-system, Roboto, Helvetica, Arial, sans-serif; margin: 0; color: #000; }
  .sheet { display: flex; flex-wrap: wrap; gap: 0.15in; }
  .label { width: 3.6in; box-sizing: border-box; border: 1px dashed #999; border-radius: 6px; padding: 0.08in;
           display: flex; gap: 0.1in; align-items: center; break-inside: avoid; page-break-inside: avoid; }
  .label svg { flex: none; }
  .text { font-size: 10pt; line-height: 1.3; }
  .ref { font-family: monospace; font-weight: 700; font-size: 12pt; letter-spacing: 1px; }
  .name { font-weight: 700; margin: 2pt 0; }
</style></head><body><div class="sheet">${cards.join('')}</div></body></html>`;
}

/** Opens Android's print screen (which can also "Save as PDF"). */
export async function printLabels(b: Batch) {
  const html = labelsHtml(b);
  if (Platform.OS === 'web') {
    const w = window.open('', '_blank');
    if (!w) throw new Error('Allow pop-ups to print labels.');
    w.document.write(html);
    w.document.close();
    setTimeout(() => w.print(), 300);
    return;
  }
  await Print.printAsync({ html });
}

/** Makes a PDF of the labels and opens the share sheet (e.g. to send to a label-printer app). */
export async function shareLabels(b: Batch) {
  if (Platform.OS === 'web') return printLabels(b);
  const { uri } = await Print.printToFileAsync({ html: labelsHtml(b) });
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: `Labels: ${b.ref}` });
}
