import QRCode from 'qrcode';

import { formatDate } from './dates';
import type { Batch } from './types';

/**
 * The label QR holds plain text, so ANY phone's camera shows the details
 * with no app and no internet. The last line ("Ref: …") lets this app's
 * own scanner open the full record (photos, notes) on your phone.
 */
const MAX_INGREDIENTS = 220;

export function labelText(b: Pick<Batch, 'id' | 'name' | 'kind' | 'startDate' | 'ingredients'>): string {
  const ingredients = b.ingredients
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .join(', ');
  const short = ingredients.length > MAX_INGREDIENTS ? `${ingredients.slice(0, MAX_INGREDIENTS - 1).trimEnd()}…` : ingredients;
  return [
    b.name,
    b.kind ? `Type: ${b.kind}` : null,
    `Started: ${formatDate(b.startDate)}`,
    short ? `Contains: ${short}` : null,
    `Ref: ${b.id}`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** Finds our reference code in scanned text; null if it isn't one of our labels. */
export function refFromScan(text: string): string | null {
  const m = /(?:^|\n)Ref:\s*([0-9A-Z]{8})\s*$/m.exec(text.trim());
  return m ? m[1] : null;
}

/** Module matrix for a QR code; true = dark. */
export function qrMatrix(value: string): boolean[][] {
  const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const rows: boolean[][] = [];
  for (let y = 0; y < size; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < size; x++) row.push(Boolean(qr.modules.get(y, x)));
    rows.push(row);
  }
  return rows;
}

export function qrPath(matrix: boolean[][], margin: number): string {
  let d = '';
  matrix.forEach((row, y) => {
    row.forEach((dark, x) => {
      if (dark) d += `M${x + margin} ${y + margin}h1v1h-1z`;
    });
  });
  return d;
}

/** Standalone SVG markup, for printed labels. */
export function qrSvg(value: string, sizeCss: string): string {
  const matrix = qrMatrix(value);
  const margin = 2;
  const dim = matrix.length + margin * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${sizeCss}" height="${sizeCss}"><rect width="100%" height="100%" fill="#fff"/><path d="${qrPath(matrix, margin)}" fill="#000"/></svg>`;
}
