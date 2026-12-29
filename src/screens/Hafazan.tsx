import { useEffect, useMemo, useState } from 'react';
import { Check, Play, RefreshCw } from 'lucide-react';
import { BarAudio, Butang, Halaman, NotaRakaman, TeksArab } from '../components/Komponen';
import { Sesi } from '../lib/kandungan';
import { Pemain } from '../lib/pemain';
import { Simpanan } from '../lib/simpanan';

interface HafazanProps {
  sesi: Sesi;
  s: Simpanan;
  p: Pemain;
  kembali: () => void;
}

/** Satu doa pada satu masa: dengar, sembunyi, ingat, kemudian tandakan. Tiada markah dan tiada masa. */
export function Hafazan({ sesi, s, p, kembali }: HafazanProps) {
  const semua = useMemo(() => sesi.item.map((it) => it.doa.id), [sesi.item]);
  const [giliran, setGiliran] = useState<number[]>(() =>
    semua.filter((id) => !s.hafal.includes(id)),
  );
  const [sembunyi, setSembunyi] = useState(false);
  const [langkah, setLangkah] = useState(0);

  useEffect(() => {
    if (langkah > 0 || sembunyi) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [langkah, sembunyi]);

  const seterusnya = (sudah: boolean) => {
    p.henti();
    const id = giliran[0];
    if (id === undefined) return;
    s.tandaHafal(id, sudah);
    const baki = giliran.slice(1);
    setGiliran(sudah ? baki : [...baki, id]);
    setSembunyi(false);
    setLangkah((l) => l + 1);
  };

  const sudahHafalCount = semua.filter((id) => s.hafal.includes(id)).length;
  const item = sesi.item.find((it) => it.doa.id === giliran[0]) ?? null;

  return (
    <Halaman kembali={kembali} saiz={s} bawah={<BarAudio p={p} s={s} />}>
      <div className="p-4 flex flex-col gap-4">
        <h1 className="text-[28px] leading-[35px] font-bold text-[var(--utama)]">{sesi.tajuk}</h1>

        <p className="text-[20px] leading-[26px] font-bold tabular-nums text-[var(--dakwat)]">
          Sudah hafal {sudahHafalCount} daripada {semua.length}
        </p>

        {!item ? (
          <>
            <p className="text-[28px] leading-[35px] font-bold text-[var(--utama)]">
              Alhamdulillah, semua doa di sini sudah dihafal.
            </p>
            <Butang
              teks="Ulang kaji semua"
              tekan={() => {
                setGiliran(semua);
                setSembunyi(false);
                setLangkah((l) => l + 1);
              }}
              className="w-full"
              ikon={<RefreshCw className="w-7 h-7" strokeWidth={2.25} />}
            />
            <Butang teks="Kembali" tekan={kembali} className="w-full" penuh={false} />
          </>
        ) : (
          <>
            {sembunyi ? (
              <>
                <div className="w-full bg-[var(--lembut)] rounded-2xl px-4 py-12 text-center text-[20px] leading-[26px] font-bold text-[var(--dakwat)]">
                  Baca dari ingatan. Maksudnya di bawah boleh membantu.
                </div>
                <Butang
                  teks="Tunjukkan teks"
                  tekan={() => setSembunyi(false)}
                  className="w-full"
                  penuh={false}
                />
              </>
            ) : (
              <>
                <TeksArab teks={item.lafaz.arab} skala={s.skala} />
                <NotaRakaman item={item} />
                {item.doa.adaAudio && (
                  <Butang
                    teks="Dengar 3 kali"
                    tekan={() => p.main([item.doa.id, item.doa.id, item.doa.id])}
                    className="w-full"
                    ikon={<Play className="w-7 h-7 fill-current" />}
                  />
                )}
                <Butang
                  teks="Sembunyikan teks"
                  tekan={() => {
                    p.henti();
                    setSembunyi(true);
                  }}
                  className="w-full"
                  penuh={false}
                />
              </>
            )}

            <p
              className="text-[var(--dakwat)]"
              style={{
                fontSize: `${18 * s.skala}px`,
                lineHeight: `${27 * s.skala}px`,
              }}
            >
              {item.lafaz.maksud}
            </p>

            <Butang
              teks="Sudah hafal"
              tekan={() => seterusnya(true)}
              className="w-full"
              ikon={<Check className="w-7 h-7" strokeWidth={2.5} />}
            />
            <Butang
              teks="Ulang lagi nanti"
              tekan={() => seterusnya(false)}
              className="w-full"
              ikon={<RefreshCw className="w-7 h-7" strokeWidth={2.25} />}
              penuh={false}
            />
          </>
        )}
      </div>
    </Halaman>
  );
}
