import { Tetap, WAKTU_INFO, WAKTU_SENARAI, Waktu } from './simpanan';

/** Waktu seterusnya (ms) bagi minit selepas tengah malam, sentiasa selepas kini. */
export function masaSeterusnya(kini: Date, minit: number): number {
  const c = new Date(kini.getTime());
  c.setHours(Math.floor(minit / 60), minit % 60, 0, 0);
  if (c.getTime() <= kini.getTime()) {
    c.setDate(c.getDate() + 1);
  }
  return c.getTime();
}

export function sokongPemberitahuan(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function bolehMaklum(): boolean {
  if (!sokongPemberitahuan()) return true;
  return Notification.permission === 'granted';
}

export async function mintaKebenaranPemberitahuan(): Promise<boolean> {
  if (!sokongPemberitahuan()) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  try {
    const hasil = await Notification.requestPermission();
    return hasil === 'granted';
  } catch {
    return false;
  }
}

export function hantarPemberitahuan(w: Waktu, buka: (kunci: string) => void): void {
  if (!sokongPemberitahuan() || Notification.permission !== 'granted') return;
  const info = WAKTU_INFO[w];
  const teks =
    w === Waktu.TIDUR
      ? 'Jom baca doa sebelum tidur. Tekan di sini.'
      : 'Sudah masuk waktu berzikir. Tekan di sini.';
  try {
    const n = new Notification(info.tajuk, {
      body: teks,
      icon: '/favicon.svg',
      tag: `perisai-${info.kunci}`,
    });
    n.onclick = () => {
      window.focus();
      buka(info.kunci);
      n.close();
    };
  } catch {
    // Abaikan jika pemberitahuan disekat oleh persekitaran iframe
  }
}

export function susunPeringatan(
  tetapan: Record<Waktu, Tetap>,
  padaMasa: (w: Waktu) => void,
): () => void {
  const pemasa: number[] = [];

  for (const w of WAKTU_SENARAI) {
    const t = tetapan[w];
    if (!t.hidup) continue;
    const jadualkan = () => {
      const kini = new Date();
      const sasaran = masaSeterusnya(kini, t.minit);
      const baki = Math.max(1000, sasaran - kini.getTime());
      // Had maksimum setTimeout ~24.8 hari; di sini sentiasa <= 24 jam
      const id = window.setTimeout(() => {
        padaMasa(w);
        jadualkan();
      }, baki);
      pemasa.push(id);
    };
    jadualkan();
  }

  return () => {
    for (const id of pemasa) window.clearTimeout(id);
  };
}
