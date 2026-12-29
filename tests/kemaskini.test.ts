import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REPO, VERSI_ASAL, bacaKeluaran, lebihBaharu } from '../src/lib/kemaskini';

const keluaran = (tag: string, ...url: string[]) =>
  JSON.stringify({
    tag_name: tag,
    html_url: `https://github.com/${REPO}/releases/tag/${tag}`,
    assets: url.map((u) => ({ browser_download_url: u })),
  });

describe('versi', () => {
  it('menyemak keluaran di repo aplikasi ini', () => {
    expect(REPO).toBe('Azim-Rasdi/Perisai_Muslimv2');
  });

  it('VERSI_ASAL sepadan dengan package.json', () => {
    const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(lebihBaharu(version, VERSI_ASAL)).toBe(false);
    expect(lebihBaharu(VERSI_ASAL, version)).toBe(false);
  });

  it.each([
    ['1.10', '1.9', true],
    ['1.2.1', '1.2', true],
    ['1.2.0', '1.2', false],
    ['1.2', '2.0', false],
  ])('%s lebih baharu daripada %s: %s', (a, b, jangkaan) => {
    expect(lebihBaharu(a, b)).toBe(jangkaan);
  });
});

describe('bacaKeluaran', () => {
  it('memilih APK yang dilampirkan pada keluaran', () => {
    const apk = `https://github.com/${REPO}/releases/download/v1.3.0/PerisaiMuslim-v1.3.0.apk`;
    expect(bacaKeluaran(keluaran('v1.3.0', apk))).toEqual({ versi: '1.3.0', pautan: apk });
  });

  it('mengabaikan APK dari tempat lain', () => {
    const k = bacaKeluaran(keluaran('v1.3.0', 'https://contoh.com/palsu.apk'));
    expect(k.pautan).toBe(`https://github.com/${REPO}/releases/tag/v1.3.0`);
  });

  it('menolak tag yang bukan versi', () => {
    expect(() => bacaKeluaran(keluaran('terkini'))).toThrow();
  });
});
