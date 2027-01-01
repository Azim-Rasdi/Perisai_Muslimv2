export interface Lafaz {
  arab: string;
  maksud: string;
}

export interface Doa {
  id: number;
  lafaz: Lafaz;
  rujukan: string;
  kali: number;
  adaAudio: boolean;
  lafazPetang?: Lafaz;
  peringkat: Array<[string, number]>;
}

export interface Bab {
  id: number;
  tajuk: string;
  doa: number[];
}

/** Satu doa seperti dipaparkan dalam sesi tertentu; pada waktu petang sebahagian lafaz berubah. */
export interface Item {
  doa: Doa;
  petang: boolean;
  gunaLafazPetang: boolean;
  lafaz: Lafaz;
}

/** Satu bacaan yang ditatal dari mula hingga tamat. */
export interface Sesi {
  kunci: string;
  tajuk: string;
  item: Item[];
}

export const PAGI = 'pagi';
export const PETANG = 'petang';
export const TIDUR = 'tidur';
export const KEGEMARAN = 'kegemaran';

export const TAJUK_WAKTU = {
  [PAGI]: 'Zikir Pagi',
  [PETANG]: 'Zikir Petang',
  [TIDUR]: 'Sebelum Tidur',
} as const;

export type KunciWaktu = keyof typeof TAJUK_WAKTU;

interface RawDoaJson {
  id: number;
  arab: string;
  maksud: string;
  rujukan: string;
  kali: number;
  audio: boolean;
  petang?: { arab: string; maksud: string };
  peringkat?: Array<[string, number]>;
}

interface RawKandunganJson {
  bab: Bab[];
  doa: RawDoaJson[];
  sesi: Record<string, number[]>;
}

function biasa(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export class Kandungan {
  readonly bab: Bab[];
  readonly doa: Map<number, Doa>;
  private readonly waktu: Record<string, number[]>;

  constructor(bab: Bab[], doa: Map<number, Doa>, waktu: Record<string, number[]>) {
    this.bab = bab;
    this.doa = doa;
    this.waktu = waktu;
  }

  sesi(kunci: string, kegemaran: Iterable<number> = []): Sesi | null {
    let tajuk: string;
    let ids: number[];

    if (kunci === KEGEMARAN) {
      tajuk = 'Doa Kegemaran';
      ids = [...kegemaran].sort((a, b) => a - b);
    } else if (kunci in TAJUK_WAKTU) {
      tajuk = TAJUK_WAKTU[kunci as KunciWaktu];
      ids = this.waktu[kunci] ?? [];
    } else if (kunci.startsWith('bab-')) {
      const ditemui = this.bab.find((b) => `bab-${b.id}` === kunci);
      if (!ditemui) return null;
      tajuk = ditemui.tajuk;
      ids = ditemui.doa;
    } else {
      return null;
    }

    const petang = kunci === PETANG;
    const item: Item[] = [];
    for (const id of ids) {
      const d = this.doa.get(id);
      if (!d) continue;
      const gunaLafazPetang = petang && d.lafazPetang !== undefined;
      item.push({
        doa: d,
        petang,
        gunaLafazPetang,
        lafaz: gunaLafazPetang ? d.lafazPetang! : d.lafaz,
      });
    }

    return { kunci, tajuk, item };
  }

  /** Tajuk bab bagi satu doa, untuk pemberitahuan semasa rakaman dimainkan. */
  tajukDoa(id: number): string {
    return this.bab.find((b) => b.doa.includes(id))?.tajuk ?? 'Doa';
  }

  /** Cari pada tajuk dahulu, kemudian pada maksud doa. Setiap perkataan mesti dijumpai. */
  cari(soalan: string): Bab[] {
    const kata = biasa(soalan)
      .split(' ')
      .filter((w) => w.length > 0);
    if (kata.length === 0) return this.bab;

    const tajukSepadan: Bab[] = [];
    const lain: Bab[] = [];

    for (const b of this.bab) {
      const t = biasa(b.tajuk);
      if (kata.every((k) => t.includes(k))) {
        tajukSepadan.push(b);
      } else {
        lain.push(b);
      }
    }

    const isiSepadan = lain.filter((b) => {
      const maksudGabung = b.doa
        .map((id) => this.doa.get(id)?.lafaz.maksud ?? '')
        .join(' ');
      const isi = biasa(`${b.tajuk} ${maksudGabung}`);
      return kata.every((k) => isi.includes(k));
    });

    return [...tajukSepadan, ...isiSepadan];
  }

  static baca(raw: RawKandunganJson): Kandungan {
    const doaMap = new Map<number, Doa>();
    for (const o of raw.doa) {
      doaMap.set(o.id, {
        id: o.id,
        lafaz: { arab: o.arab, maksud: o.maksud },
        rujukan: o.rujukan,
        kali: o.kali,
        adaAudio: o.audio,
        lafazPetang: o.petang ? { arab: o.petang.arab, maksud: o.petang.maksud } : undefined,
        peringkat: o.peringkat ?? [],
      });
    }

    const waktu: Record<string, number[]> = {};
    for (const k of Object.keys(TAJUK_WAKTU)) {
      waktu[k] = raw.sesi[k] ?? [];
    }

    return new Kandungan(raw.bab, doaMap, waktu);
  }
}

export interface Kategori {
  id: string;
  tajuk: string;
  babIds: number[];
}

/** 11 kategori Hisnul Muslim yang merangkumi kesemua 132 bab tanpa pertindihan. */
export const KATEGORI: Kategori[] = [
  { id: 'pagi-petang', tajuk: 'Pagi & Petang', babIds: [1, 27, 28, 29, 30, 31] },
  {
    id: 'solat',
    tajuk: 'Solat',
    babIds: [6, 7, 8, 9, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 32, 33],
  },
  { id: 'memuji-allah', tajuk: 'Memuji Allah', babIds: [44, 88, 92, 94, 107, 129, 130, 131] },
  { id: 'haji-umrah', tajuk: 'Haji & Umrah', babIds: [115, 116, 117, 118, 119, 120, 121] },
  {
    id: 'perjalanan',
    tajuk: 'Perjalanan',
    babIds: [95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105],
  },
  {
    id: 'suka-duka',
    tajuk: 'Suka & Duka',
    babIds: [34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 45, 46, 82, 106, 122, 123, 125, 126, 128],
  },
  { id: 'alam', tajuk: 'Alam Semula Jadi', babIds: [61, 62, 63, 64, 65, 66, 67, 110, 111] },
  {
    id: 'adab',
    tajuk: 'Adab & Akhlak',
    babIds: [77, 78, 83, 84, 85, 86, 87, 89, 90, 91, 93, 108, 109, 112, 113, 114, 132],
  },
  {
    id: 'rumah-keluarga',
    tajuk: 'Rumah & Keluarga',
    babIds: [2, 3, 4, 5, 10, 11, 47, 48, 79, 80, 81],
  },
  {
    id: 'makanan',
    tajuk: 'Makanan & Minuman',
    babIds: [68, 69, 70, 71, 72, 73, 74, 75, 76, 127],
  },
  {
    id: 'sakit-kematian',
    tajuk: 'Sakit & Kematian',
    babIds: [49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 124],
  },
];

/**
 * Rakaman yang dimainkan sekali sahaja walaupun doanya ada bilangan:
 * 33, 41 (rukuk, sujud) ada bacaan tambahan yang belum disahkan; 69, 106 merangkumi seluruh set 33 kali;
 * 119 (selepas witir) bacaan ketiganya berbeza; 254, 255, 258 ialah hadis kelebihan zikir.
 */
const RAKAMAN_SEKALI = new Set([33, 41, 69, 106, 119, 254, 255, 258]);

/**
 * Pembaca menyebut bilangan pada hujung rakaman ("tiga kali", "seratus kali").
 * Salinan dalam `audio/ulang/` berhenti sebelum sebutan itu supaya ia tidak turut diulang.
 */
export const RAKAMAN_ULANG = new Set([
  72, 80, 82, 83, 86, 87, 91, 92, 93, 94, 96, 97, 98, 99, 104, 130, 148,
]);

/** Zikir 100 kali yang audionya boleh diulang 10 atau 100 kali. */
export function bolehPilihUlangan(doa: Doa): boolean {
  return doa.adaAudio && doa.kali === 100 && !RAKAMAN_SEKALI.has(doa.id);
}

/** Berapa kali rakaman doa ini diulang secara automatik. */
export function ulanganAudio(doa: Doa, seratus: number): number {
  if (RAKAMAN_SEKALI.has(doa.id)) return 1;
  return bolehPilihUlangan(doa) ? seratus : doa.kali;
}

/** Untuk zikir berperingkat (33, 33, 34): sebutan semasa dan bilangannya. */
export function peringkatSemasa(
  peringkat: Array<[string, number]>,
  kiraan: number,
): [string, number, number] | null {
  if (peringkat.length === 0) return null;
  let baki = kiraan;
  for (const [nama, n] of peringkat) {
    if (baki < n) return [nama, baki, n];
    baki -= n;
  }
  const akhir = peringkat[peringkat.length - 1];
  return [akhir[0], akhir[1], akhir[1]];
}
