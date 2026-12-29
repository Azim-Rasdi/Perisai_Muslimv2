import { tarikhHariIni } from './simpanan';

export interface Keluaran {
  versi: string;
  pautan: string;
}

export enum Semakan {
  BELUM = 'BELUM',
  SEDANG = 'SEDANG',
  TERKINI = 'TERKINI',
  GAGAL = 'GAGAL',
}

export const REPO = 'Azim-Rasdi/Perisai_Muslimv2';
export const VERSI_ASAL = '1.3.2';

const PREFIX = 'perisai:';

function bacaStr(k: string): string | null {
  try {
    return localStorage.getItem(`${PREFIX}${k}`);
  } catch {
    return null;
  }
}

function tulisStr(k: string, v: string): void {
  try {
    localStorage.setItem(`${PREFIX}${k}`, v);
  } catch {
    // Abaikan
  }
}

export function lebihBaharu(a: string, b: string): boolean {
  const x = a.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const y = b.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const panjang = Math.max(x.length, y.length);
  for (let i = 0; i < panjang; i++) {
    const beza = (x[i] ?? 0) - (y[i] ?? 0);
    if (beza !== 0) return beza > 0;
  }
  return false;
}

interface GitHubReleaseAsset {
  browser_download_url?: string;
}

interface GitHubRelease {
  tag_name?: string;
  html_url?: string;
  assets?: GitHubReleaseAsset[];
}

export function bacaKeluaran(jsonText: string): Keluaran {
  const o = JSON.parse(jsonText) as GitHubRelease;
  const tag = String(o.tag_name ?? '');
  const versi = tag.startsWith('v') ? tag.slice(1) : tag;
  if (!/^\d{1,6}(\.\d{1,6}){0,3}$/.test(versi)) {
    throw new Error('Versi tidak sah');
  }

  const assets = Array.isArray(o.assets) ? o.assets : [];
  const prefix = `https://github.com/${REPO}/releases/download/`;
  const apk = assets
    .map((a) => String(a.browser_download_url ?? ''))
    .find((url) => url.toLowerCase().startsWith(prefix.toLowerCase()) && url.endsWith('.apk'));

  const pautan = apk ?? (o.html_url?.startsWith(`https://github.com/${REPO}/releases/`) ? o.html_url : '');
  if (!pautan) {
    throw new Error('Tiada pautan keluaran sah');
  }

  return { versi, pautan };
}

/** Menyemak versi baharu di GitHub. Tiada maklumat pengguna dihantar; bacaan tidak bergantung padanya. */
export class Kemaskini {
  readonly versi: string;
  private readonly hariIni: () => string;
  private diketahui: Keluaran | null = null;
  semakan: Semakan = Semakan.BELUM;
  private listeners = new Set<() => void>();

  constructor(versi = VERSI_ASAL, hariIni: () => string = tarikhHariIni) {
    this.versi = versi;
    this.hariIni = hariIni;
    const v = bacaStr('versi-baharu');
    const p = bacaStr('versi-pautan');
    if (v && p) {
      this.diketahui = { versi: v, pautan: p };
    }
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  /** Null jika versi yang dipasang sudah terkini. */
  get baharu(): Keluaran | null {
    if (!this.diketahui) return null;
    return lebihBaharu(this.diketahui.versi, this.versi) ? this.diketahui : null;
  }

  /** Sekali sehari. Jika gagal (tiada internet), dicuba semula apabila aplikasi dibuka lagi. */
  async semakHarian(): Promise<void> {
    if (bacaStr('versi-hari') !== this.hariIni()) {
      await this.semak();
    }
  }

  async semak(): Promise<void> {
    if (this.semakan === Semakan.SEDANG) return;
    this.semakan = Semakan.SEDANG;
    this.emit();

    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
        headers: {
          Accept: 'application/vnd.github+json',
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const teks = await res.text();
      const k = bacaKeluaran(teks);
      this.diketahui = k;
      tulisStr('versi-baharu', k.versi);
      tulisStr('versi-pautan', k.pautan);
      tulisStr('versi-hari', this.hariIni());
      this.semakan = Semakan.TERKINI;
    } catch {
      this.semakan = Semakan.GAGAL;
    }
    this.emit();
  }
}
