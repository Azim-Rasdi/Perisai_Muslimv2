export type Tab = 'utama' | 'semua' | 'kegemaran' | 'hafazan';

export const LALUAN_TAB: Record<Tab, string> = {
  utama: 'utama',
  semua: 'semua',
  kegemaran: 'baca/kegemaran/0',
  hafazan: 'hafazan',
};

/** Tab yang menaungi skrin semasa; null bagi skrin tetapan, yang bukan milik mana-mana tab. */
export function tabAktif(laluan: string[]): Tab | null {
  const kini = laluan[laluan.length - 1];
  if (kini === 'tetapan' || kini === 'tentang') return null;
  const tab = (Object.keys(LALUAN_TAB) as Tab[]).find((t) => LALUAN_TAB[t] === laluan[1]);
  return tab ?? 'utama';
}
