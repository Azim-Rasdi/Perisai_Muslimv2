import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KEGEMARAN, Kandungan, PAGI, PETANG, TIDUR, peringkatSemasa } from '../src/lib/kandungan';

const mentah = JSON.parse(readFileSync('public/doa.json', 'utf8'));
const kandungan = Kandungan.baca(mentah);

describe('doa.json', () => {
  it('mengandungi 132 bab dan 267 doa dengan id unik', () => {
    expect(kandungan.bab).toHaveLength(132);
    expect(mentah.doa).toHaveLength(267);
    expect(kandungan.doa.size).toBe(267);
  });

  it('setiap doa ada teks Arab, maksud, rujukan dan bilangan', () => {
    const rosak = [...kandungan.doa.values()].filter(
      (d) => !d.lafaz.arab.trim() || !d.lafaz.maksud.trim() || !d.rujukan.trim() || d.kali < 1,
    );
    expect(rosak.map((d) => d.id)).toEqual([]);
  });

  it('setiap bab dan sesi hanya merujuk doa yang wujud', () => {
    const rujukan = [...kandungan.bab.flatMap((b) => b.doa), ...Object.values<number[]>(mentah.sesi).flat()];
    expect(rujukan.filter((id) => !kandungan.doa.has(id))).toEqual([]);
  });

  it('setiap doa beraudio ada fail rakaman', () => {
    const tiada = [...kandungan.doa.values()].filter((d) => d.adaAudio && !existsSync(`public/audio/${d.id}.mp3`));
    expect(tiada.map((d) => d.id)).toEqual([]);
  });

  it('jumlah zikir berperingkat sama dengan bilangan penuh', () => {
    for (const d of kandungan.doa.values()) {
      if (d.peringkat.length === 0) continue;
      expect(d.peringkat.reduce((n, [, kali]) => n + kali, 0)).toBe(d.kali);
    }
  });
});

describe('sesi', () => {
  it.each([PAGI, PETANG, TIDUR])('sesi %s mempunyai bacaan', (kunci) => {
    expect(kandungan.sesi(kunci)?.item.length).toBeGreaterThan(0);
  });

  it('lafaz petang hanya digunakan pada waktu petang', () => {
    const petang = kandungan.sesi(PETANG)!.item.filter((i) => i.gunaLafazPetang);
    expect(petang.length).toBeGreaterThan(0);
    for (const i of petang) expect(i.lafaz).toBe(i.doa.lafazPetang);
    expect(kandungan.sesi(PAGI)!.item.some((i) => i.gunaLafazPetang)).toBe(false);
  });

  it('kegemaran disusun mengikut id dan mengabaikan id yang tiada', () => {
    expect(kandungan.sesi(KEGEMARAN, [9, 2, 99999])!.item.map((i) => i.doa.id)).toEqual([2, 9]);
  });

  it('kunci tidak dikenali memulangkan null', () => {
    expect(kandungan.sesi('bab-99999')).toBeNull();
    expect(kandungan.sesi('entah')).toBeNull();
  });
});

describe('cari', () => {
  it('carian kosong memulangkan semua bab', () => {
    expect(kandungan.cari('  ')).toHaveLength(132);
  });

  it('mendahulukan padanan tajuk tanpa mengira huruf besar', () => {
    expect(kandungan.cari('BANGUN tidur')[0].tajuk.toLowerCase()).toContain('bangun');
  });

  it('tiada padanan memulangkan senarai kosong', () => {
    expect(kandungan.cari('xyzxyz')).toEqual([]);
  });
});

describe('peringkatSemasa', () => {
  const p: Array<[string, number]> = [['a', 33], ['b', 33], ['c', 34]];
  it.each([
    [0, ['a', 0, 33]],
    [32, ['a', 32, 33]],
    [33, ['b', 0, 33]],
    [66, ['c', 0, 34]],
    [100, ['c', 34, 34]],
  ])('kiraan %i', (kiraan, jangkaan) => {
    expect(peringkatSemasa(p, kiraan)).toEqual(jangkaan);
  });
});
