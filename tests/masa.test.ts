import { describe, expect, it } from 'vitest';
import { masaSeterusnya } from '../src/lib/peringatan';
import { masaMelayu, tarikhHariIni } from '../src/lib/simpanan';

describe('masaSeterusnya', () => {
  const kini = new Date(2026, 11, 31, 6, 30);

  it('hari ini jika waktunya belum tiba', () => {
    expect(masaSeterusnya(kini, 18 * 60)).toBe(new Date(2026, 11, 31, 18, 0).getTime());
  });

  it('esok jika waktunya sudah tiba atau berlalu', () => {
    expect(masaSeterusnya(kini, 6 * 60 + 30)).toBe(new Date(2027, 0, 1, 6, 30).getTime());
  });
});

describe('paparan masa', () => {
  it.each([
    [0, '12:00 pagi'],
    [390, '6:30 pagi'],
    [12 * 60, '12:00 tengah hari'],
    [18 * 60, '6:00 petang'],
    [22 * 60, '10:00 malam'],
  ])('%i minit ialah %s', (minit, jangkaan) => {
    expect(masaMelayu(minit)).toBe(jangkaan);
  });

  it('tarikh tempatan dengan sifar di hadapan', () => {
    expect(tarikhHariIni(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
