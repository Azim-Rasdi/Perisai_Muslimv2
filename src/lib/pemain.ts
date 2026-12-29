/** Memainkan rakaman doa satu demi satu. */
export class Pemain {
  idSemasa: number | null = null;
  /** Benar semasa "Dengar Semua": halaman ikut menatal. */
  berturutan = false;
  ralat = false;

  private giliran: number[] = [];
  private audio: HTMLAudioElement | null = null;
  private readonly perlahan: () => boolean;
  private listeners = new Set<() => void>();

  constructor(perlahan: () => boolean) {
    this.perlahan = perlahan;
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
      el.playbackRate = this.perlahan() ? 0.75 : 1;
      el.onended = () => {
        this.seterusnya();
      };
      el.onerror = () => {
        this.gagal();
      };

      this.audio = el;
      this.idSemasa = id;
      this.ralat = false;
      this.emit();

      const janji = el.play();
      if (janji !== undefined) {
        janji.catch(() => {
          this.gagal();
        });
      }
    } catch {
      this.gagal();
    }
  }

  kemasKiniKelajuan(): void {
    if (!this.audio) return;
    try {
      this.audio.playbackRate = this.perlahan() ? 0.75 : 1;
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
    this.ralat = false;
    if (notify) this.emit();
  }

  private lepas(): void {
    if (!this.audio) return;
    this.audio.onended = null;
    this.audio.onerror = null;
    this.audio.pause();
    this.audio.src = '';
    this.audio = null;
  }
}
