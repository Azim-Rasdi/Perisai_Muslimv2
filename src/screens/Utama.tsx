import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { IkonKategori } from '../components/IkonIlustrasi';
import {
  BarisPergi,
  Butang,
  Kad,
  KadVersiBaharu,
  MobileBottomNav,
  Petak,
  TabUtama,
  TopBar,
} from '../components/Komponen';
import { KATEGORI, Kandungan } from '../lib/kandungan';
import { Kemaskini } from '../lib/kemaskini';
import { ModPaparan, Simpanan, Waktu, WAKTU_INFO } from '../lib/simpanan';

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
  const [carian, setCarian] = useState('');

  const tempatSesi = s.tempat
    ? (() => {
        const sesi = k.sesi(s.tempat.kunci, s.kegemaran);
        if (!sesi || s.tempat.indeks >= sesi.item.length) return null;
        return { sesi, indeks: s.tempat.indeks, kunci: s.tempat.kunci };
      })()
    : null;

  const sedangCari = carian.trim().length > 0;
  const hasilCari = useMemo(() => (sedangCari ? k.cari(carian) : []), [k, carian, sedangCari]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--latar)] text-[var(--dakwat)]">
      <TopBar
        aktif="utama"
        pergiUtama={() => pergiTab('utama')}
        pergiTab={pergiTab}
        pergiTetapan={() => pergi('tetapan')}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-7 pb-24 md:pb-12 flex flex-col gap-6">
        {/* Bar Atas: Tajuk ringkas + Carian pantas + Mod gelap 1-klik */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="font-display text-[13px] font-semibold text-[var(--pudar)] tabular-nums">
              Hisnul Muslim · {k.bab.length} bab · {k.doa.size} doa
            </p>
            <h1
              className="font-display text-[26px] sm:text-[32px] leading-[1.15] font-bold tracking-tight text-[var(--dakwat)] mt-0.5"
              style={{ textWrap: 'balance' }}
            >
              Doa &amp; Zikir Harian
            </h1>
          </div>

          <div className="flex items-center gap-2.5 w-full lg:w-[420px]">
            <div className="relative flex-1">
              <label htmlFor="carian-utama" className="sr-only">
                Cari doa atau bab
              </label>
              <Search
                className="w-4 h-4 text-[var(--pudar)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={2.1}
              />
              <input
                id="carian-utama"
                type="search"
                value={carian}
                onChange={(e) => setCarian(e.target.value)}
                placeholder="Cari terus: makan, tidur, hujan..."
                className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-[5px] bg-[var(--kad)] text-[var(--dakwat)] placeholder:text-[var(--pudar)] border border-[var(--garis)] text-[15px] leading-normal rx-focus-ring"
              />
              {sedangCari && (
                <button
                  type="button"
                  onClick={() => setCarian('')}
                  aria-label="Padam carian"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[4px] flex items-center justify-center text-[var(--pudar)] hover:text-[var(--dakwat)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => s.tetapkanMod(gelap ? ModPaparan.CERAH : ModPaparan.GELAP)}
              aria-label={gelap ? 'Tukar ke mod cerah' : 'Tukar ke mod gelap'}
              className="min-w-[44px] min-h-[44px] rounded-[5px] bg-[var(--kad)] border border-[var(--garis)] flex items-center justify-center text-[var(--dakwat)] hover:border-[var(--utama)] cursor-pointer shrink-0 rx-focus-ring"
            >
              {gelap ? (
                <Sun className="w-4 h-4" strokeWidth={2} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={2} />
              )}
            </button>
          </div>
        </section>

        {/* Hasil carian pantas */}
        {sedangCari ? (
          <section aria-label="Hasil carian pantas" className="flex flex-col gap-3">
            <p className="font-display text-[14px] font-semibold text-[var(--pudar)] px-0.5 tabular-nums">
              {hasilCari.length} bab dijumpai untuk &ldquo;{carian}&rdquo;
            </p>

            {hasilCari.length === 0 ? (
              <Kad>
                <p className="p-5 text-[16px] leading-relaxed text-[var(--dakwat)]">
                  Tiada doa dijumpai. Cuba satu perkataan seperti makan, masjid, atau musafir.
                </p>
              </Kad>
            ) : (
              <Kad>
                <div className="grid grid-cols-1 lg:grid-cols-2">
                  {hasilCari.slice(0, 12).map((b, idx) => (
                    <div
                      key={b.id}
                      className={`border-[var(--garis)] lg:border-r lg:even:border-r-0 ${
                        idx >= 2 ? 'border-t' : idx === 1 ? 'border-t lg:border-t-0' : ''
                      }`}
                    >
                      <BarisPergi
                        teks={b.tajuk}
                        nota={b.doa.length > 1 ? `${b.doa.length} doa` : null}
                        kiri={
                          <Petak>
                            <span className="font-display text-[15px] font-bold tabular-nums">
                              {b.id}
                            </span>
                          </Petak>
                        }
                        tekan={() => pergi(`baca/bab-${b.id}/0`)}
                      />
                    </div>
                  ))}
                </div>
              </Kad>
            )}
          </section>
        ) : (
          <>
            {peringatanAktif && (
              <Kad sempadan="var(--aktif)" tebal={2}>
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-display text-[16px] font-bold text-[var(--dakwat)]">
                      {WAKTU_INFO[peringatanAktif].tajuk}
                    </div>
                    <p className="text-[14px] text-[var(--pudar)]">
                      {peringatanAktif === Waktu.TIDUR
                        ? 'Jom baca doa sebelum tidur.'
                        : 'Sudah masuk waktu berzikir.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Butang
                      teks="Buka"
                      tekan={() => {
                        const kunci = WAKTU_INFO[peringatanAktif].kunci;
                        tutupPeringatan();
                        pergi(`baca/${kunci}/0`);
                      }}
                      className="min-h-[42px]"
                    />
                    <Butang
                      teks="Tutup"
                      tekan={tutupPeringatan}
                      penuh={false}
                      className="min-h-[42px]"
                    />
                  </div>
                </div>
              </Kad>
            )}

            {km.baharu && <KadVersiBaharu k={km.baharu} />}

            {tempatSesi && (
              <button
                type="button"
                onClick={() => pergi(`baca/${tempatSesi.kunci}/${tempatSesi.indeks}`)}
                className="group w-full rounded-[8px] bg-[var(--kad)] border border-[var(--garis)] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors duration-150 hover:border-[var(--utama)] rx-focus-ring"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-8 h-8 rounded-[4px] flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--utama)',
                      color: 'var(--atas-utama)',
                    }}
                  >
                    <Bookmark className="w-4 h-4" strokeWidth={2} />
                  </span>
                  <div className="min-w-0 flex items-baseline gap-2 flex-wrap">
                    <span className="font-display text-[15px] font-bold text-[var(--dakwat)]">
                      Sambung bacaan
                    </span>
                    <span className="text-[14px] text-[var(--pudar)] truncate">
                      {tempatSesi.sesi.tajuk} · Doa {tempatSesi.indeks + 1}
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 text-[var(--pudar)] transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            )}

            {/* Pek Ikon Kategori Hisnul Muslim — berpusat dan memenuhi skrin */}
            <section
              aria-label="Kategori Hisnul Muslim"
              className="flex-1 flex flex-col justify-center"
            >
              <div className="flex flex-wrap justify-center gap-3 sm:gap-4 w-full">
                {KATEGORI.map((kat) => (
                  <button
                    key={kat.id}
                    type="button"
                    onClick={() => pergi(`kategori/${kat.id}`)}
                    style={{ boxShadow: 'var(--rx-shadow-card)' }}
                    className="group w-[calc(50%-6px)] sm:w-[calc(33.333%-11px)] lg:w-[calc(25%-12px)] min-h-[126px] sm:min-h-[156px] rounded-[8px] bg-[var(--kad)] border border-[var(--garis)] p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer transition-colors duration-150 hover:border-[var(--utama)] active:scale-[0.99] rx-focus-ring"
                  >
                    <IkonKategori
                      id={kat.id}
                      className="w-12 h-12 sm:w-14 sm:h-14 transition-transform duration-150 group-hover:scale-105"
                    />
                    <div className="min-w-0 w-full">
                      <div className="font-display text-[15px] sm:text-[16px] leading-snug font-semibold text-[var(--dakwat)]">
                        {kat.tajuk}
                      </div>
                      <div className="text-[12px] sm:text-[13px] text-[var(--pudar)] tabular-nums mt-0.5">
                        {kat.babIds.length} bab
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <MobileBottomNav aktif="utama" pergiTab={pergiTab} />
    </div>
  );
}
