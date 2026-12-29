import { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import {
  BarisPergi,
  Butang,
  Kad,
  MobileBottomNav,
  Petak,
  TabUtama,
  TopBar,
} from '../components/Komponen';
import { Kandungan, KunciWaktu, TAJUK_WAKTU } from '../lib/kandungan';
import { Simpanan } from '../lib/simpanan';

interface SenaraiProps {
  k: Kandungan;
  hafazan: Simpanan | null;
  buka: (kunci: string) => void;
  kembali: () => void;
  pergiTab: (tab: TabUtama) => void;
  pergiTetapan: () => void;
}

function kemajuan(s: Simpanan, ids: number[]): string {
  const count = ids.filter((id) => s.hafal.includes(id)).length;
  return `Hafal ${count} daripada ${ids.length}`;
}

/** Senarai 132 bab dengan carian. Jika hafazan diberi, papar kemajuan hafazan dan tiga waktu di atas. */
export function Senarai({
  k,
  hafazan,
  buka,
  kembali,
  pergiTab,
  pergiTetapan,
}: SenaraiProps) {
  const [soalan, setSoalan] = useState('');
  const hasil = useMemo(() => k.cari(soalan), [k, soalan]);
  const tabAktif: TabUtama = hafazan === null ? 'semua' : 'hafazan';

  return (
    <div className="min-h-screen flex flex-col bg-[var(--latar)] text-[var(--dakwat)]">
      <TopBar
        aktif={tabAktif}
        pergiUtama={() => pergiTab('utama')}
        pergiTab={pergiTab}
        pergiTetapan={pergiTetapan}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-6 pb-24 md:pb-12 flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={kembali}
                className="md:hidden inline-flex items-center gap-1.5 text-[14px] font-display font-semibold text-[var(--pudar)] mb-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </button>
              <h1 className="font-display text-[28px] sm:text-[34px] leading-tight font-bold text-[var(--dakwat)]">
                {hafazan === null ? 'Semua Doa' : 'Latih Hafazan'}
              </h1>
              <p className="text-[16px] text-[var(--pudar)] mt-1">
                {hafazan === null
                  ? `${k.bab.length} bab · ${k.doa.size} doa`
                  : 'Pilih bacaan yang hendak dihafal.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1 max-w-xl">
              <label htmlFor="carian-doa" className="sr-only">
                Cari doa, contoh: makan
              </label>
              <Search
                className="w-5 h-5 text-[var(--pudar)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={2.25}
              />
              <input
                id="carian-doa"
                type="search"
                value={soalan}
                onChange={(e) => setSoalan(e.target.value)}
                placeholder="Cari doa, contoh: makan"
                className="w-full min-h-[48px] pl-11 pr-4 py-2 rounded-[5px] bg-[var(--kad)] text-[var(--dakwat)] placeholder:text-[var(--pudar)] border border-[var(--garis)] text-[16px] leading-normal rx-focus-ring"
              />
            </div>

            {soalan.length > 0 && (
              <Butang
                teks="Padam carian"
                tekan={() => setSoalan('')}
                ikon={<X className="w-5 h-5" strokeWidth={2.25} />}
                penuh={false}
                className="min-h-[52px]"
              />
            )}
          </div>
        </div>

        {hasil.length === 0 ? (
          <Kad>
            <p className="p-6 text-[17px] leading-relaxed text-[var(--dakwat)]">
              Tiada doa dijumpai untuk &ldquo;{soalan}&rdquo;. Cuba satu perkataan sahaja, contohnya:
              hujan, tidur, sakit.
            </p>
          </Kad>
        ) : (
          <div className="flex flex-col gap-6">
            {hafazan !== null && soalan.length === 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="font-display text-[15px] font-semibold text-[var(--pudar)] px-1">
                  Bacaan Harian
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {(Object.keys(TAJUK_WAKTU) as KunciWaktu[]).map((kunci) => {
                    const sesi = k.sesi(kunci);
                    if (!sesi) return null;
                    return (
                      <Kad key={kunci}>
                        <BarisPergi
                          teks={sesi.tajuk}
                          nota={kemajuan(
                            hafazan,
                            sesi.item.map((it) => it.doa.id),
                          )}
                          tekan={() => buka(kunci)}
                        />
                      </Kad>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="flex flex-col gap-3">
              {hafazan !== null && soalan.length === 0 && (
                <h2 className="font-display text-[15px] font-semibold text-[var(--pudar)] px-1">
                  Semua Bab ({hasil.length})
                </h2>
              )}
              <Kad>
                <div className="grid grid-cols-1 lg:grid-cols-2">
                  {hasil.map((b, idx) => (
                    <div
                      key={b.id}
                      className={`border-[var(--garis)] lg:border-r lg:even:border-r-0 ${
                        idx >= 2 ? 'border-t' : idx === 1 ? 'border-t lg:border-t-0' : ''
                      }`}
                    >
                      <BarisPergi
                        teks={b.tajuk}
                        nota={
                          hafazan !== null
                            ? kemajuan(hafazan, b.doa)
                            : b.doa.length > 1
                              ? `${b.doa.length} doa`
                              : null
                        }
                        kiri={
                          <Petak>
                            <span className="font-display text-[16px] font-bold tabular-nums">
                              {b.id}
                            </span>
                          </Petak>
                        }
                        tekan={() => buka(`bab-${b.id}`)}
                      />
                    </div>
                  ))}
                </div>
              </Kad>
            </section>
          </div>
        )}
      </main>

      <MobileBottomNav aktif={tabAktif} pergiTab={pergiTab} />
    </div>
  );
}
