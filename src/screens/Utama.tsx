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
  Petak,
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
    <div className="min-h-dvh flex flex-col pb-14 bg-[var(--latar)] text-[var(--dakwat)]">
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-2.5 sm:py-4 flex flex-col gap-2.5">
        {/* Tajuk sebaris dan carian, dipadatkan supaya ikon mendapat baki skrin */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-baseline justify-between sm:justify-start gap-3 px-0.5 max-sm:pendek:sr-only">
            <h1 className="font-display text-[19px] sm:text-[22px] leading-tight font-bold tracking-tight">
              Doa &amp; Zikir Harian
            </h1>
            <p className="font-display text-[12px] sm:text-[13px] font-semibold text-[var(--pudar)] tabular-nums whitespace-nowrap">
              {k.bab.length} bab · {k.doa.size} doa
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-[340px]">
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
                className="group w-full rounded-[8px] bg-[var(--kad)] border border-[var(--garis)] px-3 py-1.5 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors duration-150 hover:border-[var(--utama)] rx-focus-ring"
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
                  <div className="min-w-0 flex items-baseline gap-2">
                    <span className="font-display text-[15px] font-bold text-[var(--dakwat)] whitespace-nowrap">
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

            {/* Grid memenuhi baki skrin; baris hanya melebihi skrin jika ruang terlalu sempit */}
            <section
              aria-label="Kategori Hisnul Muslim"
              className="flex-1 grid auto-rows-fr gap-2 sm:gap-3 grid-cols-6 sm:portrait:grid-cols-8 sm:landscape:grid-cols-12"
            >
              {KATEGORI.map((kat) => (
                <button
                  key={kat.id}
                  type="button"
                  onClick={() => pergi(`kategori/${kat.id}`)}
                  style={{ boxShadow: 'var(--rx-shadow-card)' }}
                  className="group col-span-2 max-sm:nth-10:col-start-2 sm:portrait:nth-9:col-start-2 sm:landscape:nth-7:col-start-2 min-w-0 rounded-[8px] bg-[var(--kad)] border border-[var(--garis)] px-1 pt-1.5 pb-1.5 flex flex-col items-center text-center gap-1 cursor-pointer transition-colors duration-150 hover:border-[var(--utama)] active:scale-[0.99] rx-focus-ring"
                >
                  <span className="relative flex-1 min-h-12 pendek:min-h-9 w-full">
                    <IkonKategori
                      id={kat.id}
                      className="absolute inset-0 w-full h-full object-contain transition-transform duration-150 group-hover:scale-105"
                    />
                  </span>
                  <span className="min-h-[2.3em] flex items-center font-display text-[14px] sm:text-[16px] pendek:text-[14px] leading-[1.15] font-semibold text-[var(--dakwat)]">
                    {kat.tajuk}
                  </span>
                </button>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
