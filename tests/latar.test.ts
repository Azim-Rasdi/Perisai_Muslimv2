import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Pemain } from '../src/lib/pemain';
import { JARAK_ISYARAT, pasangSesiMedia } from '../src/lib/sesiMedia';

class AudioPalsu {
  static semua: AudioPalsu[] = [];
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onpause: (() => void) | null = null;
  onplay: (() => void) | null = null;
  ended = false;
  playbackRate = 1;
  gagalMain: Error | null = null;
  constructor(public src: string) {
    AudioPalsu.semua.push(this);
  }
  play() {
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
