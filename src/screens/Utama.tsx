import {
  ArrowRight,
  BookCheck,
  Bookmark,
  BookOpen,
  Heart,
  Moon,
  MoonStar,
  SlidersHorizontal,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import {
  BarisPergi,
  BarisSuis,
  Butang,
  GarisBaris,
  Kad,
  KadVersiBaharu,
  MobileBottomNav,
  TabUtama,
  TopBar,
} from '../components/Komponen';
import { Kandungan, PAGI, PETANG, TIDUR } from '../lib/kandungan';
import { Kemaskini } from '../lib/kemaskini';
import { ModPaparan, Simpanan, Waktu, WAKTU_INFO } from '../lib/simpanan';

type Langit = 'FAJAR' | 'SENJA' | 'MALAM';

interface UtamaProps {
  k: Kandungan;
  s: Simpanan;
  km: Kemaskini;
  gelap: boolean;
  pergi: (halaman: string) => void;
  pergiTab: (tab: TabUtama) => void;
  peringatanAktif: Waktu | null;
  tutupPeringatan: () => void;
}

export function Utama({
  k,
  s,
  km,
  gelap,
  pergi,
  pergiTab,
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

  const jumlahPagi = k.sesi(PAGI)?.item.length ?? 23;
  const jumlahPetang = k.sesi(PETANG)?.item.length ?? 21;
  const jumlahTidur = k.sesi(TIDUR)?.item.length ?? 13;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--latar)] text-[var(--dakwat)]">
      <TopBar
        aktif="utama"
        pergiUtama={() => pergiTab('utama')}
        pergiTab={pergiTab}
        pergiTetapan={() => pergi('tetapan')}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-24 md:pb-14 flex flex-col gap-8">
        {/* Pengenalan Ringkas & Sambung Bacaan */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-display text-[13px] font-semibold tracking-wide text-[var(--pudar)] mb-2">
              Hisnul Muslim · {k.bab.length} bab · {k.doa.size} doa
            </p>
            <h1
              className="font-display text-[32px] sm:text-[40px] leading-[1.15] font-bold tracking-tight text-[var(--dakwat)]"
              style={{ textWrap: 'balance' }}
            >
              Bacaan doa &amp; zikir harian
            </h1>
          </div>

          {tempatSesi && (
            <button
              type="button"
              onClick={() => pergi(`baca/${tempatSesi.kunci}/${tempatSesi.indeks}`)}
              className="group w-full lg:w-auto lg:min-w-[320px] rounded-[8px] bg-[var(--kad)] border border-[var(--garis)] px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors duration-150 hover:border-[var(--utama)] rx-focus-ring"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className="w-10 h-10 rounded-[4px] flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--utama)',
                    color: 'var(--atas-utama)',
                  }}
                >
                  <Bookmark className="w-5 h-5" strokeWidth={2} />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-[16px] font-bold text-[var(--dakwat)] truncate">
                    Sambung bacaan
                  </div>
                  <div className="text-[14px] text-[var(--pudar)] truncate">
                    {tempatSesi.sesi.tajuk}, doa {tempatSesi.indeks + 1}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 shrink-0 text-[var(--pudar)] transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>
          )}
        </section>

        {peringatanAktif && (
          <Kad sempadan="var(--aktif)" tebal={2}>
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-display text-[17px] font-bold text-[var(--dakwat)]">
                  {WAKTU_INFO[peringatanAktif].tajuk}
                </div>
                <p className="text-[15px] leading-relaxed text-[var(--pudar)]">
                  {peringatanAktif === Waktu.TIDUR
                    ? 'Jom baca doa sebelum tidur.'
                    : 'Sudah masuk waktu berzikir.'}
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <Butang
                  teks="Buka"
                  tekan={() => {
                    const kunci = WAKTU_INFO[peringatanAktif].kunci;
                    tutupPeringatan();
                    pergi(`baca/${kunci}/0`);
                  }}
                  className="min-h-[46px]"
                />
                <Butang
                  teks="Tutup"
                  tekan={tutupPeringatan}
                  penuh={false}
                  className="min-h-[46px]"
                />
              </div>
            </div>
          </Kad>
        )}

        {km.baharu && <KadVersiBaharu k={km.baharu} />}

        {/* Kad Waktu Utama: Grid 3 Lajur pada Desktop */}
        <section aria-label="Zikir mengikut waktu">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <KadWaktu
              teks="Zikir Pagi"
              jumlah={`${jumlahPagi} doa`}
              latar="var(--fajar)"
              warnaTeks="var(--atas-fajar)"
              langit="FAJAR"
              gelap={gelap}
              tekan={() => pergi('baca/pagi/0')}
            />
            <KadWaktu
              teks="Zikir Petang"
              jumlah={`${jumlahPetang} doa`}
              latar="var(--senja)"
              warnaTeks="var(--atas-senja)"
              langit="SENJA"
              gelap={gelap}
              tekan={() => pergi('baca/petang/0')}
            />
            <KadWaktu
              teks="Sebelum Tidur"
              jumlah={`${jumlahTidur} doa`}
              latar="var(--malam)"
              warnaTeks="#FFFFFF"
              langit="MALAM"
              gelap={gelap}
              tekan={() => pergi('baca/tidur/0')}
            />
          </div>
        </section>

        {/* Ruang Kerja Bawah: Koleksi & Tetapan Ringkas */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 flex flex-col gap-3">
            <h2 className="font-display text-[15px] font-semibold text-[var(--pudar)] px-1">
              Koleksi &amp; Latihan
            </h2>
            <Kad>
              <BarisPergi
                teks="Semua Doa"
                tekan={() => pergiTab('semua')}
                ikon={<BookOpen className="w-5 h-5" strokeWidth={1.9} />}
                nota={`${k.bab.length} bab · Carian mengikut tajuk dan maksud`}
              />
              <GarisBaris />
              <BarisPergi
                teks="Doa Kegemaran"
                tekan={() => pergiTab('kegemaran')}
                ikon={<Heart className="w-5 h-5" strokeWidth={1.9} />}
                nota={
                  s.kegemaran.length > 0
                    ? `${s.kegemaran.length} doa disimpan`
                    : 'Simpan doa pilihan anda semasa membaca'
                }
              />
              <GarisBaris />
              <BarisPergi
                teks="Latih Hafazan"
                tekan={() => pergiTab('hafazan')}
                ikon={<BookCheck className="w-5 h-5" strokeWidth={1.9} />}
                nota={`${s.hafal.length} daripada ${k.doa.size} doa telah dihafal`}
              />
            </Kad>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3">
            <h2 className="font-display text-[15px] font-semibold text-[var(--pudar)] px-1">
              Paparan &amp; Tetapan
            </h2>
            <Kad>
              <BarisSuis
                teks="Mod gelap"
                hidup={gelap}
                ikon={
                  gelap ? (
                    <Moon className="w-5 h-5" strokeWidth={1.9} />
                  ) : (
                    <Sun className="w-5 h-5" strokeWidth={1.9} />
                  )
                }
                tukar={(nyala) => s.tetapkanMod(nyala ? ModPaparan.GELAP : ModPaparan.CERAH)}
              />
              <GarisBaris />
              <BarisPergi
                teks="Tetapan &amp; Peringatan"
                tekan={() => pergi('tetapan')}
                ikon={<SlidersHorizontal className="w-5 h-5" strokeWidth={1.9} />}
                nota="Saiz tulisan, kelajuan audio, peringatan harian"
              />
            </Kad>
            <p className="text-[14px] text-[var(--pudar)] px-1 pt-1 tabular-nums">
              Perisai Muslim · Versi {km.versi}
            </p>
          </div>
        </section>
      </main>

      <MobileBottomNav aktif="utama" pergiTab={pergiTab} />
    </div>
  );
}

function KadWaktu({
  teks,
  jumlah,
  latar,
  warnaTeks,
  langit,
  gelap,
  tekan,
}: {
  teks: string;
  jumlah: string;
  latar: string;
  warnaTeks: string;
  langit: Langit;
  gelap: boolean;
  tekan: () => void;
}) {
  const sinar =
    langit === 'FAJAR'
      ? '255, 177, 16'
      : langit === 'SENJA'
        ? '246, 73, 50'
        : '0, 128, 242';
  const alpha = gelap ? 0.24 : 0.7;

  return (
    <button
      type="button"
      onClick={tekan}
      style={{
        backgroundColor: latar,
        boxShadow: 'var(--rx-shadow-card)',
      }}
      className="group relative w-full min-h-[144px] rounded-[8px] overflow-hidden p-6 flex flex-col justify-between text-left border border-[var(--garis)] cursor-pointer transition-colors duration-150 hover:border-[var(--utama)] active:scale-[0.99] rx-focus-ring"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            langit === 'MALAM'
              ? `radial-gradient(140px circle at calc(100% - 48px) 42%, rgba(${sinar}, ${alpha}) 0%, rgba(${sinar}, 0) 100%)`
              : `radial-gradient(140px circle at calc(100% - 48px) 95%, rgba(${sinar}, ${alpha}) 0%, rgba(${sinar}, 0) 100%)`,
        }}
      />

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-[160px] h-full"
        viewBox="0 0 160 144"
        preserveAspectRatio="xMaxYMid slice"
      >
        {langit === 'FAJAR' && (
          <>
            <circle cx="110" cy="134" r="36" fill="#FFF8EB" opacity="0.95" />
            <circle cx="110" cy="134" r="52" fill="none" stroke="#FFF8EB" strokeOpacity="0.35" strokeWidth="1.5" />
          </>
        )}
        {langit === 'SENJA' && (
          <>
            <circle cx="110" cy="144" r="36" fill="#FFE0B5" opacity="0.9" />
            <circle cx="110" cy="144" r="54" fill="none" stroke="#FFE0B5" strokeOpacity="0.3" strokeWidth="1.5" />
          </>
        )}
        {langit === 'MALAM' && (
          <g>
            <defs>
              <mask id="bulan-sabit-modern">
                <rect width="160" height="144" fill="black" />
                <circle cx="112" cy="54" r="24" fill="white" />
                <circle cx="123" cy="48" r="21" fill="black" />
              </mask>
            </defs>
            <rect width="160" height="144" fill="#F5E9D4" mask="url(#bulan-sabit-modern)" />
            <circle cx="68" cy="34" r="2" fill="#F5E9D4" />
            <circle cx="78" cy="84" r="1.5" fill="#F5E9D4" />
            <circle cx="138" cy="24" r="1.5" fill="#F5E9D4" />
            <circle cx="142" cy="76" r="2" fill="#F5E9D4" />
          </g>
        )}
      </svg>

      <div className="relative z-10 pr-24 flex flex-col gap-2">
        <span className="inline-flex items-center opacity-80" style={{ color: warnaTeks }}>
          {langit === 'FAJAR' && <Sunrise className="w-5 h-5" strokeWidth={1.9} />}
          {langit === 'SENJA' && <Sunset className="w-5 h-5" strokeWidth={1.9} />}
          {langit === 'MALAM' && <MoonStar className="w-5 h-5" strokeWidth={1.9} />}
        </span>
        <span
          className="font-display block text-[24px] leading-snug font-bold tracking-tight"
          style={{ color: warnaTeks }}
        >
          {teks}
        </span>
      </div>

      <div className="relative z-10 flex items-center gap-2 mt-6">
        <span
          className="font-display text-[14px] font-semibold tabular-nums opacity-80"
          style={{ color: warnaTeks }}
        >
          {jumlah}
        </span>
        <ArrowRight
          className="w-4 h-4 opacity-70 transition-transform duration-150 group-hover:translate-x-1"
          style={{ color: warnaTeks }}
        />
      </div>
    </button>
  );
}
