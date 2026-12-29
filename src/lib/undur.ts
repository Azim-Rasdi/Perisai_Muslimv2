import { App, type AppPlugin } from '@capacitor/app';

type AplikasiAsal = Pick<AppPlugin, 'minimizeApp'> & {
  addListener(nama: 'backButton', fn: () => void): Promise<{ remove: () => Promise<void> }>;
};

/**
 * Butang atau isyarat undur Android. `kembali` memulangkan false jika sudah di skrin utama;
 * ketika itu aplikasi dikecilkan, seperti kebiasaan Android.
 */
export function pasangButangUndur(kembali: () => boolean, app: AplikasiAsal = App): () => void {
  const pendengar = app.addListener('backButton', () => {
    if (!kembali()) void app.minimizeApp();
  });
  return () => {
    void pendengar.then((p) => p.remove());
  };
}
