import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KATEGORI } from '../src/lib/kandungan';

describe('ikon kategori', () => {
  it.each(KATEGORI.map((k) => k.id))('%s mempunyai fail ikon', (id) => {
    expect(existsSync(new URL(`../public/ikon/${id}.svg`, import.meta.url))).toBe(true);
  });
});
