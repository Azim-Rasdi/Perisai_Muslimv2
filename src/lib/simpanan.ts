import { PAGI, PETANG, TAJUK_WAKTU, TIDUR } from './kandungan';

export interface Tempat {
  kunci: string;
  indeks: number;
}

export enum ModPaparan {
  CERAH = 'CERAH',
  GELAP = 'GELAP',
  TELEFON = 'TELEFON',
}

export const TAJUK_MOD: Record<ModPaparan, string> = {
  [ModPaparan.CERAH]: 'Cerah',
  [ModPaparan.GELAP]: 'Gelap',
  [ModPaparan.TELEFON]: 'Ikut tetapan telefon',
};

export enum Waktu {
  PAGI = 'pagi',
  PETANG = 'petang',
  TIDUR = 'tidur',
}

export const WAKTU_SENARAI: readonly Waktu[] = [Waktu.PAGI, Waktu.PETANG, Waktu.TIDUR];

export const WAKTU_INFO: Record<Waktu, { kunci: string; minitAsal: number; tajuk: string }> = {
  [Waktu.PAGI]: { kunci: PAGI, minitAsal: 6 * 60 + 30, tajuk: TAJUK_WAKTU[PAGI] },
  [Waktu.PETANG]: { kunci: PETANG, minitAsal: 18 * 60, tajuk: TAJUK_WAKTU[PETANG] },
  [Waktu.TIDUR]: { kunci: TIDUR, minitAsal: 22 * 60, tajuk: TAJUK_WAKTU[TIDUR] },
};

/** Tetapan satu peringatan; minit dikira dari tengah malam. */
export interface Tetap {
  hidup: boolean;
  minit: number;
}

export const SKALA = [0.75, 0.88, 1, 1.2, 1.4, 1.65, 1.9, 2.2, 2.5] as const;
export const SAIZ_ASAL = 3;

/** Senarai saiz sehingga versi 1.3.2, yang menyimpan kedudukan dan bukan skala. */
const SKALA_LAMA = [1, 1.2, 1.4, 1.65, 1.9, 2.2, 2.5];

/** Skala disimpan sebagai nilai supaya saiz pengguna kekal walaupun senarai SKALA berubah. */
function bacaTahapSaiz(): number {
  const lama = bacaJson<unknown>('saiz', null);
  const asal = typeof lama === 'number' ? SKALA_LAMA[Math.trunc(lama)] : undefined;
  const skala = bacaJson<unknown>('skala', asal ?? SKALA[SAIZ_ASAL]);
  const tahap = SKALA.findIndex((x) => x === skala);
  return tahap === -1 ? SAIZ_ASAL : tahap;
}

/** Kelajuan rakaman, mengikut susunan butang di bar audio. */
export const KELAJUAN = [1, 1.25, 0.75] as const;
export type Kelajuan = (typeof KELAJUAN)[number];
export const TAJUK_KELAJUAN: Record<Kelajuan, string> = {
  1: 'Biasa',
  1.25: 'Cepat (1.25x)',
  0.75: 'Perlahan (0.75x)',
};

/** Sehingga versi 1.3.3 hanya ada pilihan perlahan atau tidak. */
function bacaKelajuan(): Kelajuan {
  const nilai = bacaJson<unknown>('kelajuan', bacaJson<unknown>('perlahan', false) === true ? 0.75 : 1);
  return KELAJUAN.find((x) => x === nilai) ?? 1;
}

/** Ulangan audio bagi zikir 100 kali. */
export const ULANG_SERATUS = [10, 100] as const;
export type UlangSeratus = (typeof ULANG_SERATUS)[number];

const PREFIX = 'perisai:';
const KIRAAN_PREFIX = 'kiraan/';

export function tarikhHariIni(tarikh = new Date()): string {
  const y = tarikh.getFullYear();
  const m = String(tarikh.getMonth() + 1).padStart(2, '0');
  const d = String(tarikh.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 390 -> "6:30 pagi" */
export function masaMelayu(minit: number): string {
  const jam = Math.floor(minit / 60);
  let sebutan = 'malam';
  if (jam >= 0 && jam <= 11) sebutan = 'pagi';
  else if (jam === 12 || jam === 13) sebutan = 'tengah hari';
  else if (jam >= 14 && jam <= 18) sebutan = 'petang';

  const jam12 = ((jam + 11) % 12) + 1;
  const minitStr = String(minit % 60).padStart(2, '0');
  return `${jam12}:${minitStr} ${sebutan}`;
}

export interface KeadaanSimpanan {
  tahapSaiz: number;
  mod: ModPaparan;
  kegemaran: number[];
  hafal: number[];
  tempat: Tempat | null;
  kelajuan: Kelajuan;
  ulangSeratus: UlangSeratus;
  kiraan: Record<string, number>;
  peringatan: Record<Waktu, Tetap>;
}

function bacaJson<T>(kunci: string, asal: T): T {
  try {
    const raw = localStorage.getItem(`${PREFIX}${kunci}`);
    if (raw === null) return asal;
    return JSON.parse(raw) as T;
  } catch {
    return asal;
  }
}

function tulisJson(kunci: string, nilai: unknown): void {
  try {
    localStorage.setItem(`${PREFIX}${kunci}`, JSON.stringify(nilai));
  } catch {
    // Abaikan jika storan penuh atau tidak tersedia
  }
}

function hapusKunci(kunci: string): void {
  try {
    localStorage.removeItem(`${PREFIX}${kunci}`);
  } catch {
    // Abaikan
  }
}

export class Simpanan {
  private hariKiraan = '';
  private readonly hariIni: () => string;
  private listeners = new Set<() => void>();

  tahapSaiz: number;
  mod: ModPaparan;
  kegemaran: number[];
  hafal: number[];
  tempat: Tempat | null;
  kelajuan: Kelajuan;
  ulangSeratus: UlangSeratus;
  private kiraanMap: Record<string, number> = {};
  peringatan: Record<Waktu, Tetap>;

  constructor(hariIni: () => string = tarikhHariIni) {
    this.hariIni = hariIni;

    this.tahapSaiz = bacaTahapSaiz();

    const modRaw = bacaJson<string | null>('mod', null);
    this.mod = Object.values(ModPaparan).includes(modRaw as ModPaparan)
      ? (modRaw as ModPaparan)
      : ModPaparan.GELAP;

    this.kegemaran = bacaJson<number[]>('kegemaran', []).filter((n) => Number.isInteger(n));
    this.hafal = bacaJson<number[]>('hafal', []).filter((n) => Number.isInteger(n));

    const tempatKunci = bacaJson<string | null>('tempat-kunci', null);
    const tempatIndeks = bacaJson<number>('tempat-indeks', 0);
    this.tempat = tempatKunci ? { kunci: tempatKunci, indeks: tempatIndeks } : null;

    this.kelajuan = bacaKelajuan();
    this.ulangSeratus = bacaJson<unknown>('ulang-seratus', 10) === 100 ? 100 : 10;

    const peringatanAsal = {} as Record<Waktu, Tetap>;
    for (const w of WAKTU_SENARAI) {
      const info = WAKTU_INFO[w];
      const hidup = Boolean(bacaJson<boolean>(`ingat-${info.kunci}`, false));
      const minit = bacaJson<number>(`masa-${info.kunci}`, info.minitAsal);
      peringatanAsal[w] = {
        hidup,
        minit: Number.isFinite(minit) ? ((Math.trunc(minit) % 1440) + 1440) % 1440 : info.minitAsal,
      };
    }
    this.peringatan = peringatanAsal;

    this.segarkanHari(false);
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

  get skala(): number {
    return SKALA[this.tahapSaiz];
  }

  get bolehBesar(): boolean {
    return this.tahapSaiz < SKALA.length - 1;
  }

  get bolehKecil(): boolean {
    return this.tahapSaiz > 0;
  }

  ubahSaiz(langkah: number): void {
    const baru = Math.max(0, Math.min(SKALA.length - 1, this.tahapSaiz + langkah));
    if (baru === this.tahapSaiz) return;
    this.tahapSaiz = baru;
    tulisJson('skala', SKALA[baru]);
    this.emit();
  }

  tetapkanMod(m: ModPaparan): void {
    this.mod = m;
    tulisJson('mod', m);
    this.emit();
  }

  tukarKegemaran(id: number): void {
    const wujud = this.kegemaran.includes(id);
    this.kegemaran = wujud ? this.kegemaran.filter((x) => x !== id) : [...this.kegemaran, id];
    tulisJson('kegemaran', this.kegemaran);
    this.emit();
  }

  tandaHafal(id: number, sudah: boolean): void {
    const wujud = this.hafal.includes(id);
    if (sudah && !wujud) {
      this.hafal = [...this.hafal, id];
    } else if (!sudah && wujud) {
      this.hafal = this.hafal.filter((x) => x !== id);
    }
    tulisJson('hafal', this.hafal);
    this.emit();
  }

  ingatTempat(t: Tempat): void {
    if (this.tempat?.kunci === t.kunci && this.tempat?.indeks === t.indeks) return;
    this.tempat = t;
    tulisJson('tempat-kunci', t.kunci);
    tulisJson('tempat-indeks', t.indeks);
    this.emit();
  }

  /** Bacaan ini sudah tamat; tiada lagi yang perlu disambung. */
  lupaTempat(kunci: string): void {
    if (this.tempat?.kunci !== kunci) return;
    this.tempat = null;
    hapusKunci('tempat-kunci');
    hapusKunci('tempat-indeks');
    this.emit();
  }

  tetapkanUlangSeratus(n: UlangSeratus): void {
    this.ulangSeratus = n;
    tulisJson('ulang-seratus', n);
    this.emit();
  }

  tetapkanKelajuan(k: Kelajuan): void {
    this.kelajuan = k;
    tulisJson('kelajuan', k);
    this.emit();
  }

  /** Dipanggil apabila aplikasi dibuka semula, supaya kiraan semalam tidak terbawa. */
  segarkanHari(notify = true): void {
    const hari = this.hariIni();
    if (hari === this.hariKiraan) return;
    this.hariKiraan = hari;
    this.kiraanMap = {};

    try {
      const untukPadam: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith(`${PREFIX}${KIRAAN_PREFIX}`)) continue;
        const sub = key.slice(PREFIX.length);
        if (!sub.startsWith(`${KIRAAN_PREFIX}${hari}/`)) {
          untukPadam.push(key);
        } else {
          const val = Number(localStorage.getItem(key));
          if (Number.isFinite(val)) this.kiraanMap[sub] = val;
        }
      }
      for (const k of untukPadam) localStorage.removeItem(k);
    } catch {
      // Abaikan jika localStorage disekat
    }

    if (notify) this.emit();
  }

  private kunciKiraan(sesi: string, id: number): string {
    return `${KIRAAN_PREFIX}${this.hariKiraan}/${sesi}/${id}`;
  }

  kiraan(sesi: string, id: number): number {
    return this.kiraanMap[this.kunciKiraan(sesi, id)] ?? 0;
  }

  /** Tambah satu; pulangkan true hanya pada saat bilangan mencukupi. */
  kira(sesi: string, id: number, sasaran: number): boolean {
    const kini = this.kiraan(sesi, id);
    if (kini >= sasaran) return false;
    const k = this.kunciKiraan(sesi, id);
    const baru = kini + 1;
    this.kiraanMap = { ...this.kiraanMap, [k]: baru };
    tulisJson(k, baru);
    this.emit();
    return baru === sasaran;
  }

  kosongkanKiraan(sesi: string, ids: number[]): void {
    const salinan = { ...this.kiraanMap };
    for (const id of ids) {
      const k = this.kunciKiraan(sesi, id);
      delete salinan[k];
      hapusKunci(k);
    }
    this.kiraanMap = salinan;
    this.emit();
  }

  tetapkanPeringatan(w: Waktu, t: Tetap): void {
    this.peringatan = { ...this.peringatan, [w]: t };
    const info = WAKTU_INFO[w];
    tulisJson(`ingat-${info.kunci}`, t.hidup);
    tulisJson(`masa-${info.kunci}`, t.minit);
    this.emit();
  }
}
