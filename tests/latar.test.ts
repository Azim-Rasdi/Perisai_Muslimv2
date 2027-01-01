import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { Kandungan, RAKAMAN_ULANG, ulanganAudio } from '../src/lib/kandungan';
import { Pemain } from '../src/lib/pemain';
import { JARAK_ISYARAT, pasangSesiMedia } from '../src/lib/sesiMedia';

class AudioPalsu {
  static semua: AudioPalsu[] = [];
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onpause: (() => void) | null = null;
  onplay: (() => void) | null = null;
  ended = false;
  currentTime = 9;
  playbackRate = 1;
  gagalMain: Error | null = null;
  constructor(public src: string) {
    AudioPalsu.semua.push(this);
  }
  play() {
    this.ended = false;
    this.onplay?.();
    return this.gagalMain ? Promise.reject(this.gagalMain) : Promise.resolve();
  }
  pause() {
    this.onpause?.();
  }
  tamat() {
    this.ended = true;
    this.onpause?.();
    this.onended?.();
  }
}
const audio = () => AudioPalsu.semua[AudioPalsu.semua.length - 1]!;

function sesiPalsu() {
  const aksi = new Map<string, () => void>();
  const keadaan: string[] = [];
  const tajuk: string[] = [];
  return {
    keadaan,
    tajuk,
    tekan: (a: string) => aksi.get(a)?.(),
    setActionHandler: async (o: { action: string }, fn: unknown) => {
      aksi.set(o.action, fn as () => void);
    },
    setPlaybackState: async (o: { playbackState: string }) => {
      keadaan.push(o.playbackState);
    },
    setMetadata: async (o: { title?: string }) => {
      tajuk.push(o.title ?? '');
    },
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  AudioPalsu.semua = [];
  vi.stubGlobal('Audio', AudioPalsu);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function sedia() {
  const p = new Pemain(() => 1);
  const s = sesiPalsu();
  pasangSesiMedia(p, (id) => `Doa ${id}`, s);
  return { p, s };
}

describe('main di latar', () => {
  it('kekal "playing" sepanjang Dengar Semua dan berhenti selepas doa terakhir', () => {
    const { p, s } = sedia();
    p.main([1, 2], true);
    vi.advanceTimersByTime(5000);
    audio().tamat();
    expect(p.idSemasa).toBe(2);
    expect(p.dijeda).toBe(false);
    vi.advanceTimersByTime(5000);
    expect(s.keadaan).toEqual(['playing']);
    audio().tamat();
    vi.advanceTimersByTime(JARAK_ISYARAT);
    expect(s.keadaan).toEqual(['playing', 'none']);
    expect(s.tajuk).toEqual(['Doa 1', 'Doa 2']);
  });

  it('boleh dijeda, disambung dan dihentikan dari pemberitahuan', () => {
    const { p, s } = sedia();
    p.main([1]);
    vi.advanceTimersByTime(2000);
    s.tekan('pause');
    expect(p.dijeda).toBe(true);
    vi.advanceTimersByTime(2000);
    s.tekan('play');
    expect(p.dijeda).toBe(false);
    vi.advanceTimersByTime(2000);
    s.tekan('stop');
    vi.advanceTimersByTime(2000);
    expect(p.idSemasa).toBeNull();
    expect(s.keadaan).toEqual(['playing', 'paused', 'playing', 'none']);
  });

  it('tidak menghentikan perkhidmatan sebelum sempat bermula', () => {
    const { p, s } = sedia();
    p.main([1]);
    p.henti();
    vi.advanceTimersByTime(JARAK_ISYARAT - 1);
    expect(s.keadaan).toEqual(['playing']);
    vi.advanceTimersByTime(1);
    expect(s.keadaan).toEqual(['playing', 'none']);
  });

  it('menjarakkan jeda yang ditekan serta-merta selepas mula', () => {
    const { p, s } = sedia();
    p.main([1]);
    p.jeda();
    expect(s.keadaan).toEqual(['playing']);
    vi.advanceTimersByTime(JARAK_ISYARAT);
    expect(s.keadaan).toEqual(['playing', 'paused']);
  });

  it('bertukar doa tidak memulakan semula perkhidmatan', () => {
    const { p, s } = sedia();
    p.main([1]);
    vi.advanceTimersByTime(3000);
    p.main([2]);
    vi.advanceTimersByTime(3000);
    expect(s.keadaan).toEqual(['playing']);
  });
});

describe('ulangan automatik', () => {
  it('mengulang doa mengikut bilangan, kemudian ke doa berikutnya', () => {
    const { p, s } = sedia();
    p.main([83, 2], true, (id) => (id === 83 ? 3 : 1));
    const pertama = audio();
    expect(pertama.src).toBe('/audio/ulang/83.mp3');
    expect([p.ulangan, p.jumlahUlangan]).toEqual([1, 3]);
    pertama.tamat();
    expect([p.idSemasa, p.ulangan, pertama.currentTime]).toEqual([83, 2, 0]);
    expect(p.dijeda).toBe(false);
    pertama.tamat();
    pertama.tamat();
    expect([p.idSemasa, p.ulangan, p.jumlahUlangan]).toEqual([2, 1, 1]);
    expect(audio().src).toBe('/audio/2.mp3');
    vi.advanceTimersByTime(5000);
    expect(s.keadaan).toEqual(['playing']);
    expect(s.tajuk).toEqual(['Doa 83 (1 / 3)', 'Doa 83 (2 / 3)', 'Doa 83 (3 / 3)', 'Doa 2']);
  });

  it('boleh dilangkau ke doa berikutnya, dan berhenti pada bila-bila masa', () => {
    const { p } = sedia();
    p.main([91, 2], true, () => 100);
    audio().tamat();
    p.langkau();
    expect([p.idSemasa, p.ulangan]).toEqual([2, 1]);
    p.langkau();
    expect(p.idSemasa).toBe(2);
    p.henti();
    expect([p.idSemasa, p.jumlahUlangan]).toEqual([null, 1]);
  });

  it('pilihan 100 ditukar kepada 10 terus berkuat kuasa', () => {
    const { p } = sedia();
    let n = 100;
    p.main([91], false, () => n);
    for (let i = 0; i < 20; i++) audio().tamat();
    expect(p.ulangan).toBe(21);
    n = 10;
    audio().tamat();
    expect(p.idSemasa).toBeNull();
  });

  it('bilangan setiap rakaman betul dan failnya wujud', () => {
    const k = Kandungan.baca(JSON.parse(readFileSync('public/doa.json', 'utf8')));
    const diulang = [...k.doa.values()].filter((d) => ulanganAudio(d, 10) > 1);
    // 76 tidak menyebut bilangan, jadi rakaman asalnya digunakan.
    expect(diulang.map((d) => d.id).sort((a, b) => a - b)).toEqual(
      [...RAKAMAN_ULANG, 76].sort((a, b) => a - b),
    );
    for (const id of RAKAMAN_ULANG) expect(existsSync(`public/audio/ulang/${id}.mp3`)).toBe(true);
    const n = (id: number, seratus = 10) => ulanganAudio(k.doa.get(id)!, seratus);
    expect([n(86), n(80), n(83), n(98), n(91), n(91, 100)]).toEqual([3, 4, 7, 10, 10, 100]);
    expect([33, 41, 69, 106, 119, 254, 255, 258].map((id) => n(id, 100))).toEqual(Array(8).fill(1));
  });
});

describe('ralat rakaman', () => {
  it('main yang dibatalkan bukan ralat, tetapi kegagalan sebenar ialah ralat', async () => {
    const { p } = sedia();
    p.main([1]);
    audio().gagalMain = Object.assign(new Error('x'), { name: 'AbortError' });
    p.sambung();
    await vi.advanceTimersByTimeAsync(0);
    expect(p.ralat).toBe(false);
    audio().gagalMain = Object.assign(new Error('x'), { name: 'NotSupportedError' });
    p.sambung();
    await vi.advanceTimersByTimeAsync(0);
    expect(p.ralat).toBe(true);
  });
});
