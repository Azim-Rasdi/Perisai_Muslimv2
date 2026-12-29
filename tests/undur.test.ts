import { describe, expect, it, vi } from 'vitest';
import { pasangButangUndur } from '../src/lib/undur';

function appPalsu() {
  let pendengar: (() => void) | null = null;
  return {
    tekan: () => pendengar?.(),
    minimizeApp: vi.fn(async () => {}),
    addListener: vi.fn(async (_nama: 'backButton', fn: () => void) => {
      pendengar = fn;
      return { remove: async () => { pendengar = null; } };
    }),
  };
}

describe('butang undur Android', () => {
  it('kembali ke skrin sebelum ini tanpa meninggalkan aplikasi', () => {
    const app = appPalsu();
    const kembali = vi.fn(() => true);
    pasangButangUndur(kembali, app);
    app.tekan();
    expect(kembali).toHaveBeenCalledOnce();
    expect(app.minimizeApp).not.toHaveBeenCalled();
  });

  it('di skrin utama, aplikasi dikecilkan', () => {
    const app = appPalsu();
    pasangButangUndur(() => false, app);
    app.tekan();
    expect(app.minimizeApp).toHaveBeenCalledOnce();
  });

  it('pendengar dibuang apabila tidak lagi diperlukan', async () => {
    const app = appPalsu();
    const kembali = vi.fn(() => true);
    pasangButangUndur(kembali, app)();
    await Promise.resolve();
    await Promise.resolve();
    app.tekan();
    expect(kembali).not.toHaveBeenCalled();
  });
});
