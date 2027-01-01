import { beforeEach, describe, expect, it, vi } from 'vitest';
import { KELAJUAN, Simpanan, SKALA } from '../src/lib/simpanan';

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

describe('ulangan zikir 100 kali', () => {
  it('bermula pada 10 dan mengingati pilihan', () => {
    expect(new Simpanan().ulangSeratus).toBe(10);
    new Simpanan().tetapkanUlangSeratus(100);
    expect(new Simpanan().ulangSeratus).toBe(100);
  });
});

describe('kelajuan rakaman', () => {
  it('bermula pada kelajuan biasa', () => {
    expect(new Simpanan().kelajuan).toBe(1);
  });

  it.each([...KELAJUAN])('mengingati kelajuan %s selepas aplikasi dibuka semula', (k) => {
    new Simpanan().tetapkanKelajuan(k);
    expect(new Simpanan().kelajuan).toBe(k);
  });

  it.each([['true', 0.75], ['false', 1]])('mengekalkan tetapan lama perlahan=%s', (lama, k) => {
    stor.set('perisai:perlahan', lama);
    expect(new Simpanan().kelajuan).toBe(k);
  });

  it('kembali kepada biasa jika simpanan rosak', () => {
    stor.set('perisai:kelajuan', '9');
    expect(new Simpanan().kelajuan).toBe(1);
  });
});
