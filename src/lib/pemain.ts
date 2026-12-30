/** Memainkan rakaman doa satu demi satu. */
export class Pemain {
  idSemasa: number | null = null;
  /** Benar semasa "Dengar Semua": halaman ikut menatal. */
  berturutan = false;
  ralat = false;
  /** Dijeda dari pemberitahuan, atau oleh telefon semasa ada panggilan. */
  dijeda = false;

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

  main(ids: number[], berturutan = false): void {
    this.henti(false);
    this.berturutan = berturutan;
    this.giliran = [...ids];
    this.seterusnya();
  }

  private seterusnya(): void {
    this.lepas();
    const id = this.giliran.shift();
    if (id === undefined) {
      this.henti();
      return;
    }

    try {
      const el = new Audio(`/audio/${id}.mp3`);
      el.playbackRate = this.kelajuan();
      el.onended = () => {
        this.seterusnya();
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
