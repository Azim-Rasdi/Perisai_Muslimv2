import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  BarisPergi,
  Butang,
  Halaman,
  Kad,
  Petak,
} from '../components/Komponen';
import { KATEGORI, Kandungan, KunciWaktu, TAJUK_WAKTU } from '../lib/kandungan';
import { Simpanan } from '../lib/simpanan';

interface SenaraiProps {
  k: Kandungan;
  hafazan: Simpanan | null;
  kategoriId: string | null;
  buka: (kunci: string) => void;
  kembali: () => void;
}

function kemajuan(s: Simpanan, ids: number[]): string {
  const count = ids.filter((id) => s.hafal.includes(id)).length;
  return `Hafal ${count} daripada ${ids.length}`;
}

/** Senarai bab atau kategori dengan butang Kembali ringkas dan carian untuk Semua Doa / Hafazan. */
export function Senarai({
  k,
  hafazan,
  kategoriId,
  buka,
  kembali,
}: SenaraiProps) {
  const [soalan, setSoalan] = useState('');

  const kategoriDipilih = useMemo(
    () => (kategoriId ? KATEGORI.find((kat) => kat.id === kategoriId) ?? null : null),
    [kategoriId],
  );

  const hasil = useMemo(() => {
    const senarai = kategoriDipilih ? k.bab : k.cari(soalan);
    if (!kategoriDipilih) return senarai;
    const setIds = new Set(kategoriDipilih.babIds);
    return senarai.filter((b) => setIds.has(b.id));
  }, [k, soalan, kategoriDipilih]);

  const jumlahDoa = useMemo(
    () => hasil.reduce((jumlah, b) => jumlah + b.doa.length, 0),
    [hasil],
  );

  const sedangCari = !kategoriDipilih && soalan.trim().length > 0;
  const tajuk = kategoriDipilih
    ? kategoriDipilih.tajuk
    : hafazan === null
      ? 'Semua Doa'
      : 'Latih Hafazan';

  const paparBacaanHarian =
    (hafazan !== null && !sedangCari) ||
    (hafazan === null && kategoriDipilih?.id === 'pagi-petang');

  return (
    <Halaman kembali={kembali} saiz={null} tajukBar={tajuk} maxWidthClass="max-w-5xl">
      <div className="px-4 sm:px-6 pt-5 pb-12 flex flex-col gap-5">
        <div>
          <h1 className="font-display text-[26px] sm:text-[32px] leading-tight font-bold text-[var(--dakwat)]">
            {tajuk}
          </h1>
          <p className="text-[15px] text-[var(--pudar)] mt-0.5 tabular-nums">
            {kategoriDipilih
              ? `${hasil.length} bab · ${jumlahDoa} doa`
              : hafazan === null
                ? `${k.bab.length} bab · ${k.doa.size} doa`
                : 'Pilih bacaan harian atau bab untuk dihafal.'}
          </p>
        </div>

        {!kategoriDipilih && (
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
            <div className="relative flex-1 max-w-xl">
              <label htmlFor="carian-doa" className="sr-only">
                Cari doa, contoh: makan
              </label>
              <Search
                className="w-5 h-5 text-[var(--pudar)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={2.1}
              />
              <input
                id="carian-doa"
                type="search"
                value={soalan}
                onChange={(e) => setSoalan(e.target.value)}
                placeholder="Cari doa, contoh: makan, tidur, hujan"
                className="w-full min-h-[46px] pl-11 pr-4 py-2 rounded-[5px] bg-[var(--kad)] text-[var(--dakwat)] placeholder:text-[var(--pudar)] border border-[var(--garis)] text-[15px] leading-normal rx-focus-ring"
              />
            </div>

            {soalan.length > 0 && (
              <Butang
                teks="Padam carian"
                tekan={() => setSoalan('')}
                ikon={<X className="w-4 h-4" strokeWidth={2.25} />}
                penuh={false}
                className="min-h-[46px]"
              />
            )}
          </div>
        )}

        {hasil.length === 0 ? (
          <Kad>
            <p className="p-6 text-[16px] leading-relaxed text-[var(--dakwat)]">
              Tiada doa dijumpai untuk &ldquo;{soalan}&rdquo;. Cuba satu perkataan sahaja, contohnya:
              hujan, tidur, sakit.
            </p>
          </Kad>
        ) : (
          <div className="flex flex-col gap-5">
            {paparBacaanHarian && (
              <section className="flex flex-col gap-2.5">
                <h2 className="font-display text-[14px] font-semibold text-[var(--pudar)] px-1">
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
                          nota={
                            hafazan !== null
                              ? kemajuan(
                                  hafazan,
                                  sesi.item.map((it) => it.doa.id),
                                )
                              : `${sesi.item.length} doa`
                          }
                          tekan={() => buka(kunci)}
                        />
                      </Kad>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="flex flex-col gap-2.5">
              {paparBacaanHarian && (
                <h2 className="font-display text-[14px] font-semibold text-[var(--pudar)] px-1">
                  Bab ({hasil.length})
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
                            <span className="font-display text-[15px] font-bold tabular-nums">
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
      </div>
    </Halaman>
  );
}
