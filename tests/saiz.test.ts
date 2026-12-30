import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Simpanan, SKALA } from '../src/lib/simpanan';

const stor = new Map<string, string>();
beforeEach(() => {
  stor.clear();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => stor.get(k) ?? null,
    setItem: (k: string, v: string) => void stor.set(k, v),
    removeItem: (k: string) => void stor.delete(k),
    key: (i: number) => [...stor.keys()][i] ?? null,
    get length() {
      return stor.size;
    },
  });
});

describe('saiz tulisan', () => {
  it('bermula pada 1.2 dengan tiga saiz lebih kecil', () => {
    const s = new Simpanan();
    expect(s.skala).toBe(1.2);
    for (let i = 0; i < 9; i++) s.ubahSaiz(-1);
    expect(s.skala).toBe(0.75);
    expect(s.bolehKecil).toBe(false);
  });

  it.each([...SKALA])('mengingati skala %s selepas aplikasi dibuka semula', (skala) => {
    const s = new Simpanan();
    s.ubahSaiz(SKALA.indexOf(skala) - s.tahapSaiz);
    expect(new Simpanan().skala).toBe(skala);
  });

  it.each([[0, 1], [1, 1.2], [6, 2.5]])('mengekalkan tetapan lama %i sebagai %s', (lama, skala) => {
    stor.set('perisai:saiz', String(lama));
    expect(new Simpanan().skala).toBe(skala);
  });

  it('kembali kepada saiz asal jika simpanan rosak', () => {
    stor.set('perisai:skala', '"x"');
    expect(new Simpanan().skala).toBe(1.2);
  });
});
