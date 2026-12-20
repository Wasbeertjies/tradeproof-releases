import QRCode from 'qrcode';

import { normalizeCode } from './ids';

/**
 * The label QR holds a link in the app's own URL scheme. Scanning it in the
 * app opens the batch; scanning it with the phone's camera app offers to open
 * this app at the same screen (expo-router maps ferment://batch/ID to
 * src/app/batch/[id].tsx).
 */
export const QR_SCHEME = 'ferment';

export function batchQrValue(id: string): string {
  return `${QR_SCHEME}://batch/${id}`;
}

/** Extracts a batch ID from scanned QR text; null if it isn't one of ours. */
export function parseBatchQr(data: string): string | null {
  const text = data.trim();
  const m = /^ferment:\/\/+(?:--\/)?batch\/([0-9A-Za-z]{4,16})\/?$/i.exec(text);
  if (m) return normalizeCode(m[1]);
  return null;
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

/** SVG path data drawing each dark module as a 1×1 square, with a quiet-zone margin. */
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
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${sizeCss}" height="${sizeCss}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${qrPath(matrix, margin)}" fill="#000"/></svg>`;
}
