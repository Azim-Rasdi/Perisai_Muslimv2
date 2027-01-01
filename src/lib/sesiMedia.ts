import { MediaSession, type MediaSessionPlugin } from '@capgo/capacitor-media-session';
import type { Pemain } from './pemain';

type SesiAsal = Pick<MediaSessionPlugin, 'setMetadata' | 'setPlaybackState' | 'setActionHandler'>;
type Keadaan = 'none' | 'playing' | 'paused';

/** Jarak antara dua isyarat kepada perkhidmatan media, dalam milisaat. */
export const JARAK_ISYARAT = 1000;

/**
 * Menyambungkan pemain kepada perkhidmatan media Android, supaya rakaman terus dimainkan
 * apabila skrin ditutup dan boleh dikawal dari pemberitahuan.
 *
 * Android menutup aplikasi jika perkhidmatan dihentikan sebelum sempat bermula. Sebab itu
 * isyarat dijarakkan, dan "none" ditangguhkan supaya bertukar doa tidak memulakannya semula.
 */
export function pasangSesiMedia(
  pemain: Pemain,
  tajuk: (id: number) => string,
  sesi: SesiAsal = MediaSession,
): () => void {
  // Pelayar tanpa sesi media masih boleh memainkan rakaman seperti biasa.
  const abai = () => {};
  const kawal = (aksi: 'play' | 'pause' | 'stop', fn: () => void) =>
    void sesi.setActionHandler({ action: aksi }, fn).catch(abai);
  kawal('play', () => pemain.sambung());
  kawal('pause', () => pemain.jeda());
  kawal('stop', () => pemain.henti());

  let dihantar: Keadaan = 'none';
  let tajukDihantar = '';
  let bolehPada = 0;
  let pemasa: ReturnType<typeof setTimeout> | undefined;

  const keadaan = (): Keadaan =>
    pemain.idSemasa === null ? 'none' : pemain.dijeda ? 'paused' : 'playing';

  const hantar = () => {
    pemasa = undefined;
    const kini = keadaan();
    if (kini === dihantar) return;
    dihantar = kini;
    bolehPada = Date.now() + JARAK_ISYARAT;
    void sesi.setPlaybackState({ playbackState: kini }).catch(abai);
  };

  const segerak = () => {
    if (pemain.idSemasa !== null) {
      const jumlah = pemain.jumlahUlangan;
      const kiraan = jumlah > 1 ? ` (${pemain.ulangan} / ${jumlah})` : '';
      const t = tajuk(pemain.idSemasa) + kiraan;
      if (t !== tajukDihantar) {
        tajukDihantar = t;
        void sesi
          .setMetadata({ title: t, artist: 'Perisai Muslim', album: 'Hisnul Muslim' })
          .catch(abai);
      }
    }
    clearTimeout(pemasa);
    pemasa = undefined;
    const kini = keadaan();
    if (kini === dihantar) return;
    const tunggu = kini === 'none' ? JARAK_ISYARAT : bolehPada - Date.now();
    if (tunggu <= 0) hantar();
    else pemasa = setTimeout(hantar, tunggu);
  };

  const berhenti = pemain.subscribe(segerak);
  return () => {
    berhenti();
    clearTimeout(pemasa);
  };
}
