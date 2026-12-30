export type Tab = 'utama' | 'semua' | 'kegemaran' | 'hafazan' | 'tetapan';

export const LALUAN_TAB: Record<Tab, string> = {
  utama: 'utama',
  semua: 'semua',
  kegemaran: 'baca/kegemaran/0',
  hafazan: 'hafazan',
  tetapan: 'tetapan',
};

/** Tab yang menaungi skrin semasa. */
export function tabAktif(laluan: string[]): Tab {
  const tab = (Object.keys(LALUAN_TAB) as Tab[]).find((t) => LALUAN_TAB[t] === laluan[1]);
  return tab ?? 'utama';
}
