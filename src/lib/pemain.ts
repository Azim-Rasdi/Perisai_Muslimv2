import { RAKAMAN_ULANG } from './kandungan';

/** Memainkan rakaman doa satu demi satu. */
export class Pemain {
  idSemasa: number | null = null;
  /** Benar semasa "Dengar Semua": halaman ikut menatal. */
  berturutan = false;
  ralat = false;
  /** Dijeda dari pemberitahuan, atau oleh telefon semasa ada panggilan. */
  dijeda = false;
  /** Ulangan keberapa bagi doa semasa, bermula dari 1. */
  ulangan = 1;

  private bilangan: (id: number) => number = () => 1;
  private giliran: number[] = [];
  private audio: HTMLAudioElement | null = null;
  private readonly kelajuan: () => number;
  private listeners = new Set<() => void>();

  constructor(kelajuan: () => number) {
    this.kelajuan = kelajuan;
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

  /** Jumlah ulangan doa semasa; dibaca setiap kali supaya pilihan 10 atau 100 terus berkuat kuasa. */
  get jumlahUlangan(): number {
    if (this.idSemasa === null) return 1;
    return Math.max(this.ulangan, this.bilangan(this.idSemasa));
  }

  get adaSeterusnya(): boolean {
    return this.giliran.length > 0;
  }

  main(ids: number[], berturutan = false, bilangan: (id: number) => number = () => 1): void {
    this.henti(false);
    this.bilangan = bilangan;
    this.berturutan = berturutan;
    this.giliran = [...ids];
    this.seterusnya();
  }

  /** Tinggalkan baki ulangan dan terus ke doa berikutnya. */
  langkau(): void {
    if (this.adaSeterusnya) this.seterusnya();
  }

  private tamat(el: HTMLAudioElement): void {
    if (this.ulangan >= this.jumlahUlangan) {
      this.seterusnya();
      return;
    }
    this.ulangan += 1;
    this.emit();
    el.currentTime = 0;
    this.mulakan(el);
  }

  private seterusnya(): void {
    this.lepas();
    this.ulangan = 1;
    const id = this.giliran.shift();
    if (id === undefined) {
      this.henti();
      return;
    }

    try {
      const diulang = this.bilangan(id) > 1 && RAKAMAN_ULANG.has(id);
      const el = new Audio(`/audio/${diulang ? 'ulang/' : ''}${id}.mp3`);
      el.playbackRate = this.kelajuan();
      el.onended = () => {
        this.tamat(el);
      };
      el.onerror = () => {
        this.gagal();
      };
      el.onpause = () => {
        // Rakaman yang tamat juga dikira "pause"; doa seterusnya akan menyusul.
        if (!el.ended) this.tandaJeda(true);
      };
      el.onplay = () => {
        this.tandaJeda(false);
      };

      this.audio = el;
      this.idSemasa = id;
      this.ralat = false;
      this.dijeda = false;
      this.emit();

      this.mulakan(el);
    } catch {
      this.gagal();
    }
  }

  private mulakan(el: HTMLAudioElement): void {
    el.play()?.catch((e: unknown) => {
      // Dijeda atau ditukar sebelum sempat bermula bukan kegagalan.
      const dibatalkan = e instanceof Error && e.name === 'AbortError';
      if (this.audio === el && !dibatalkan) this.gagal();
    });
  }

  private tandaJeda(ya: boolean): void {
    if (this.dijeda === ya) return;
    this.dijeda = ya;
    this.emit();
  }

  jeda(): void {
    this.audio?.pause();
  }

  sambung(): void {
    if (this.audio) this.mulakan(this.audio);
  }

  kemasKiniKelajuan(): void {
    if (!this.audio) return;
    try {
      this.audio.playbackRate = this.kelajuan();
    } catch {
      // Abaikan jika pelayar tidak menyokong pelarasan kelajuan
    }
  }

  private gagal(): void {
    this.henti(false);
    this.ralat = true;
    this.emit();
  }

  henti(notify = true): void {
    this.giliran = [];
    this.lepas();
    this.idSemasa = null;
    this.ulangan = 1;
    this.berturutan = false;
    this.dijeda = false;
    this.ralat = false;
    if (notify) this.emit();
  }

  private lepas(): void {
    if (!this.audio) return;
    this.audio.onended = null;
    this.audio.onerror = null;
    this.audio.onpause = null;
    this.audio.onplay = null;
    this.audio.pause();
    this.audio.src = '';
    this.audio = null;
  }
}
