import { describe, expect, it } from 'vitest';
import { tabAktif } from '../src/lib/laluan';

describe('tabAktif', () => {
  it.each([
    [['utama'], 'utama'],
    [['utama', 'kategori/solat'], 'utama'],
    [['utama', 'kategori/solat', 'baca/bab-6/0'], 'utama'],
    [['utama', 'semua', 'baca/bab-6/0'], 'semua'],
    [['utama', 'baca/kegemaran/0'], 'kegemaran'],
    [['utama', 'hafazan', 'hafaz/pagi'], 'hafazan'],
    [['utama', 'tetapan'], 'tetapan'],
    [['utama', 'tetapan', 'tentang'], 'tetapan'],
  ])('%j → %s', (laluan, tab) => {
    expect(tabAktif(laluan)).toBe(tab);
  });
});
