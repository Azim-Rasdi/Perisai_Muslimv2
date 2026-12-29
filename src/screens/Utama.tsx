import { Heart, List, Moon, Play, RefreshCw, Settings } from 'lucide-react';
import {
  BarisPergi,
  BarisSuis,
  Butang,
  GarisBaris,
  Kad,
  KadVersiBaharu,
} from '../components/Komponen';
import { Kandungan } from '../lib/kandungan';
import { Kemaskini } from '../lib/kemaskini';
import { ModPaparan, Simpanan, Waktu, WAKTU_INFO } from '../lib/simpanan';

type Langit = 'FAJAR' | 'SENJA' | 'MALAM';

interface UtamaProps {
  k: Kandungan;
  s: Simpanan;
  km: Kemaskini;
  gelap: boolean;
  pergi: (halaman: string) => void;
  peringatanAktif: Waktu | null;
  tutupPeringatan: () => void;
}

export function Utama({
  k,
  s,
  km,
  gelap,
  pergi,
  peringatanAktif,
  tutupPeringatan,
}: UtamaProps) {
  const tempatSesi = s.tempat
    ? (() => {
        const sesi = k.sesi(s.tempat.kunci, s.kegemaran);
        if (!sesi || s.tempat.indeks >= sesi.item.length) return null;
        return { sesi, indeks: s.tempat.indeks, kunci: s.tempat.kunci };
      })()
    : null;

  const keamatan = gelap ? 0.38 : 0.75;

  return (
    <div className="relative min-h-screen bg-[var(--latar)] text-[var(--dakwat)] overflow-x-hidden">
      {/* Jalinan warna pastel di belakang tajuk: krim, jingga, lembayung, nila dan delima; larut ke warna latar. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-[200px] overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 5% 10%, rgba(245, 233, 212, ${keamatan}) 0%, rgba(245, 233, 212, 0) 55%),
              radial-gradient(circle at 30% -10%, rgba(255, 176, 124, ${keamatan}) 0%, rgba(255, 176, 124, 0) 45%),
              radial-gradient(circle at 55% 35%, rgba(185, 185, 249, ${keamatan}) 0%, rgba(185, 185, 249, 0) 50%),
              radial-gradient(circle at 80% -5%, rgba(249, 107, 238, ${keamatan}) 0%, rgba(249, 107, 238, 0) 40%),
              radial-gradient(circle at 102% 30%, rgba(102, 94, 253, ${keamatan}) 0%, rgba(102, 94, 253, 0) 40%),
              radial-gradient(circle at 100% -25%, rgba(234, 34, 97, ${keamatan}) 0%, rgba(234, 34, 97, 0) 35%)
            `,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to bottom, transparent 35%, var(--latar) 100%)',
          }}
        />
      </div>

      <main className="relative z-10 max-w-2xl mx-auto px-4 py-4 flex flex-col gap-3">
        <h1 className="pt-5 pb-6 text-[34px] leading-[42px] font-bold text-[var(--dakwat)]">
          Perisai Muslim
        </h1>

        {peringatanAktif && (
          <Kad sempadan="var(--aktif)" tebal={3}>
            <div className="p-3.5 flex flex-col gap-3">
              <div className="text-[20px] leading-[26px] font-bold text-[var(--dakwat)]">
                {WAKTU_INFO[peringatanAktif].tajuk}
              </div>
              <p className="text-[20px] leading-[29px] text-[var(--dakwat)]">
                {peringatanAktif === Waktu.TIDUR
                  ? 'Jom baca doa sebelum tidur.'
                  : 'Sudah masuk waktu berzikir.'}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <Butang
                  teks="Buka"
                  tekan={() => {
                    const kunci = WAKTU_INFO[peringatanAktif].kunci;
                    tutupPeringatan();
                    pergi(`baca/${kunci}/0`);
                  }}
                />
                <Butang teks="Tutup" tekan={tutupPeringatan} penuh={false} />
              </div>
            </div>
          </Kad>
        )}

        {km.baharu && <KadVersiBaharu k={km.baharu} />}

        {tempatSesi && (
          <Kad>
            <BarisPergi
              teks="Sambung bacaan"
              tekan={() => pergi(`baca/${tempatSesi.kunci}/${tempatSesi.indeks}`)}
              ikon={<Play className="w-7 h-7 fill-current" />}
              nota={`${tempatSesi.sesi.tajuk}, doa ${tempatSesi.indeks + 1}`}
            />
          </Kad>
        )}

        <KadWaktu
          teks="Zikir Pagi"
          latar="var(--fajar)"
          warnaTeks="var(--atas-fajar)"
          langit="FAJAR"
          gelap={gelap}
          tekan={() => pergi('baca/pagi/0')}
        />
        <KadWaktu
          teks="Zikir Petang"
          latar="var(--senja)"
          warnaTeks="var(--atas-senja)"
          langit="SENJA"
          gelap={gelap}
          tekan={() => pergi('baca/petang/0')}
        />
        <KadWaktu
          teks="Sebelum Tidur"
          latar="var(--malam)"
          warnaTeks="#FFFFFF"
          langit="MALAM"
          gelap={gelap}
          tekan={() => pergi('baca/tidur/0')}
        />

        <Kad className="mt-2">
          <BarisPergi
            teks="Semua Doa"
            tekan={() => pergi('semua')}
            ikon={<List className="w-7 h-7" strokeWidth={2.25} />}
            nota={`${k.bab.length} bab`}
          />
          <GarisBaris />
          <BarisPergi
            teks="Doa Kegemaran"
            tekan={() => pergi('baca/kegemaran/0')}
            ikon={<Heart className="w-7 h-7 fill-current" />}
          />
          <GarisBaris />
          <BarisPergi
            teks="Latih Hafazan"
            tekan={() => pergi('hafazan')}
            ikon={<RefreshCw className="w-7 h-7" strokeWidth={2.25} />}
          />
        </Kad>

        <Kad className="mt-2">
          <BarisSuis
            teks="Mod gelap"
            hidup={gelap}
            ikon={<Moon className="w-7 h-7 fill-current" />}
            tukar={(nyala) => s.tetapkanMod(nyala ? ModPaparan.GELAP : ModPaparan.CERAH)}
          />
          <GarisBaris />
          <BarisPergi
            teks="Tetapan"
            tekan={() => pergi('tetapan')}
            ikon={<Settings className="w-7 h-7" strokeWidth={2.25} />}
          />
        </Kad>

        <p className="w-full py-2 text-[20px] leading-[29px] text-[var(--pudar)] text-center">
          Versi {km.versi}
        </p>
      </main>
    </div>
  );
}

function KadWaktu({
  teks,
  latar,
  warnaTeks,
  langit,
  gelap,
  tekan,
}: {
  teks: string;
  latar: string;
  warnaTeks: string;
  langit: Langit;
  gelap: boolean;
  tekan: () => void;
}) {
  const sinar =
    langit === 'FAJAR'
      ? '255, 176, 124'
      : langit === 'SENJA'
        ? '234, 34, 97'
        : '102, 94, 253';
  const alpha = gelap ? 0.75 : 0.9;

  return (
    <button
      type="button"
      onClick={tekan}
      style={{ backgroundColor: latar }}
      className="relative w-full min-h-[104px] rounded-2xl overflow-hidden px-5 py-4 flex items-center text-left cursor-pointer transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--utama)]"
    >
      {/* Sinar langit di kanan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            langit === 'MALAM'
              ? `radial-gradient(118px circle at calc(100% - 58px) 50%, rgba(${sinar}, ${alpha}) 0%, rgba(${sinar}, 0) 100%)`
              : `radial-gradient(118px circle at calc(100% - 58px) 100%, rgba(${sinar}, ${alpha}) 0%, rgba(${sinar}, 0) 100%)`,
        }}
      />

      {/* Matahari atau bulan sabit + bintang */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-[150px] h-full"
        viewBox="0 0 150 104"
        preserveAspectRatio="xMaxYMid slice"
      >
        {langit === 'FAJAR' && <circle cx="92" cy="96" r="34" fill="#FFF6E3" />}
        {langit === 'SENJA' && <circle cx="92" cy="110" r="34" fill="#FFD9A0" />}
        {langit === 'MALAM' && (
          <g>
            <defs>
              <mask id="bulan-sabit">
                <rect width="150" height="104" fill="black" />
                <circle cx="92" cy="52" r="27.2" fill="white" />
                <circle cx="104.9" cy="45.2" r="23.8" fill="black" />
              </mask>
            </defs>
            <rect width="150" height="104" fill="#F5E9D4" mask="url(#bulan-sabit)" />
            <circle cx="46" cy="28" r="2" fill="#F5E9D4" />
            <circle cx="58" cy="74" r="1.5" fill="#F5E9D4" />
            <circle cx="128" cy="22" r="1.5" fill="#F5E9D4" />
            <circle cx="132" cy="68" r="2" fill="#F5E9D4" />
          </g>
        )}
      </svg>

      <span
        className="relative z-10 flex-1 text-[28px] leading-[35px] font-bold"
        style={{ color: warnaTeks }}
      >
        {teks}
      </span>
      <span className="w-[92px] shrink-0" aria-hidden="true" />
    </button>
  );
}
