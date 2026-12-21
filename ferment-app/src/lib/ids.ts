// Internal batch keys. No 0/O, 1/I/L, so old labels that printed them stay easy to type.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

export function makeId(length = 8): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return out;
}

