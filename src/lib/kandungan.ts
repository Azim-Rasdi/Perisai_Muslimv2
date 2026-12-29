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
