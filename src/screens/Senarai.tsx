import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { BarisPergi, Butang, GarisBaris, Halaman, Petak } from '../components/Komponen';
import { Kandungan, KunciWaktu, TAJUK_WAKTU } from '../lib/kandungan';
import { Simpanan } from '../lib/simpanan';

interface SenaraiProps {
  k: Kandungan;
  hafazan: Simpanan | null;
  buka: (kunci: string) => void;
  kembali: () => void;
}

function kemajuan(s: Simpanan, ids: number[]): string {
  const count = ids.filter((id) => s.hafal.includes(id)).length;
  return `Hafal ${count} daripada ${ids.length}`;
}

/** Senarai 132 bab dengan carian. Jika hafazan diberi, papar kemajuan hafazan dan tiga waktu di atas. */
export function Senarai({ k, hafazan, buka, kembali }: SenaraiProps) {
  const [soalan, setSoalan] = useState('');
  const hasil = useMemo(() => k.cari(soalan), [k, soalan]);

  return (
    <Halaman kembali={kembali} saiz={null}>
      <div className="pb-6">
        <div className="p-4 flex flex-col gap-3">
          <h1 className="text-[28px] leading-[35px] font-bold text-[var(--utama)]">
            {hafazan === null ? 'Semua Doa' : 'Latih Hafazan'}
          </h1>

          {hafazan !== null && (
            <p className="text-[20px] leading-[29px] text-[var(--dakwat)]">
              Pilih bacaan yang hendak dihafal.
            </p>
          )}

          <div className="relative w-full">
            <label htmlFor="carian-doa" className="sr-only">
              Cari doa, contoh: makan
            </label>
            <Search
              className="w-7 h-7 text-[var(--pudar)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={2.25}
            />
            <input
              id="carian-doa"
              type="search"
              value={soalan}
              onChange={(e) => setSoalan(e.target.value)}
              placeholder="Cari doa, contoh: makan"
              className="w-full min-h-[60px] pl-12 pr-4 py-3 rounded-xl bg-[var(--kad)] text-[var(--dakwat)] placeholder:text-[var(--pudar)] border border-[var(--garis)] text-[20px] leading-[29px] focus:outline-none focus:border-[var(--utama)] focus:ring-2 focus:ring-[var(--utama)]/30"
            />
          </div>

          {soalan.length > 0 && (
            <div>
              <Butang
                teks="Padam carian"
                tekan={() => setSoalan('')}
                ikon={<X className="w-7 h-7" strokeWidth={2.25} />}
                penuh={false}
              />
            </div>
          )}

          {hasil.length === 0 && (
            <p className="text-[20px] leading-[29px] text-[var(--dakwat)]">
              Tiada doa dijumpai untuk &ldquo;{soalan}&rdquo;. Cuba satu perkataan sahaja, contohnya:
              hujan, tidur, sakit.
            </p>
          )}
        </div>

        <div>
          {hafazan !== null &&
            soalan.length === 0 &&
            (Object.keys(TAJUK_WAKTU) as KunciWaktu[]).map((kunci) => {
              const sesi = k.sesi(kunci);
              if (!sesi) return null;
              return (
                <div key={kunci}>
                  <BarisPergi
                    teks={sesi.tajuk}
                    nota={kemajuan(
                      hafazan,
                      sesi.item.map((it) => it.doa.id),
                    )}
                    tekan={() => buka(kunci)}
                  />
                  <GarisBaris />
                </div>
              );
            })}

          {hasil.map((b) => (
            <div key={b.id}>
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
                    <span className="text-[20px] leading-[26px] font-bold tabular-nums">
                      {b.id}
                    </span>
                  </Petak>
                }
                tekan={() => buka(`bab-${b.id}`)}
              />
              <GarisBaris />
            </div>
          ))}
        </div>
      </div>
    </Halaman>
  );
}
