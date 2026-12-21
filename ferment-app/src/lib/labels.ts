import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { formatDate } from './dates';
import { labelText, qrSvg } from './qr';
import type { Batch } from './types';

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/** One label (QR + readable text), repeated `copies` times on a page. */
export function labelHtml(b: Batch, copies = 1): string {
  const card = `
    <div class="label">
      ${qrSvg(labelText(b), '2in')}
      <div class="text">
        <div class="name">${esc(b.name)}</div>
        ${b.kind ? `<div>${esc(b.kind)}</div>` : ''}
        <div>Started ${esc(formatDate(b.startDate))}</div>
        <div class="ref">${esc(b.id)}</div>
      </div>
    </div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(b.name)}</title>
<style>
  @page { margin: 0.4in; }
  body { font-family: -apple-system, Roboto, Helvetica, Arial, sans-serif; margin: 0; color: #000; }
  .sheet { display: flex; flex-wrap: wrap; gap: 0.15in; }
  .label { width: 3.6in; box-sizing: border-box; border: 1px dashed #999; border-radius: 6px; padding: 0.08in;
           display: flex; gap: 0.1in; align-items: center; break-inside: avoid; page-break-inside: avoid; }
  .label svg { flex: none; }
  .text { font-size: 10pt; line-height: 1.3; }
  .name { font-weight: 700; font-size: 12pt; margin-bottom: 2pt; }
  .ref { font-family: monospace; letter-spacing: 1px; margin-top: 3pt; color: #444; }
</style></head><body><div class="sheet">${Array(copies).fill(card).join('')}</div></body></html>`;
}

/** Opens Android's print screen (which can also "Save as PDF"). */
export async function printLabel(b: Batch, copies = 1) {
  const html = labelHtml(b, copies);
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

/** Makes a PDF of the label and opens the share sheet (e.g. to send to a label-printer app). */
export async function shareLabel(b: Batch, copies = 1) {
  if (Platform.OS === 'web') return printLabel(b, copies);
  const { uri } = await Print.printToFileAsync({ html: labelHtml(b, copies) });
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: `Label: ${b.name}` });
}
