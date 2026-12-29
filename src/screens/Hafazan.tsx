import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, RotateCcw, Volume2 } from 'lucide-react';
import { BarAudio, Butang, Halaman, Kad, NotaRakaman, TeksArab } from '../components/Komponen';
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
  const maju = semua.length > 0 ? sudahHafalCount / semua.length : 0;

  return (
    <Halaman
      kembali={kembali}
      saiz={s}
      tajukBar={sesi.tajuk}
      maju={maju}
      maxWidthClass="max-w-2xl"
      bawah={<BarAudio p={p} s={s} />}
    >
      <div className="px-4 sm:px-6 pt-6 pb-12 flex flex-col gap-5">
        <div>
          <p className="font-display text-[14px] font-semibold text-[var(--pudar)] tabular-nums mb-1">
            Sudah hafal {sudahHafalCount} daripada {semua.length}
          </p>
          <h1
            className="font-display text-[28px] sm:text-[32px] leading-tight font-bold text-[var(--dakwat)]"
            style={{ textWrap: 'balance' }}
          >
            {sesi.tajuk}
          </h1>
        </div>

        {!item ? (
          <Kad>
            <div className="p-6 sm:p-8 flex flex-col gap-5 text-center items-center">
              <p className="font-display text-[24px] leading-snug font-bold text-[var(--utama)]">
                Alhamdulillah, semua doa di sini sudah dihafal.
              </p>
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <Butang
                  teks="Ulang kaji semua"
                  tekan={() => {
                    setGiliran(semua);
                    setSembunyi(false);
                    setLangkah((l) => l + 1);
                  }}
                  className="w-full"
                  ikon={<RotateCcw className="w-5 h-5" strokeWidth={1.9} />}
                />
                <Butang teks="Kembali" tekan={kembali} className="w-full" penuh={false} />
              </div>
            </div>
          </Kad>
        ) : (
          <Kad>
            <div className="p-5 sm:p-7 flex flex-col gap-5">
              {sembunyi ? (
                <>
                  <div className="w-full bg-[var(--lembut)] border border-[var(--garis)] rounded-[8px] px-5 py-12 text-center font-display text-[18px] leading-relaxed font-semibold text-[var(--dakwat)]">
                    Baca dari ingatan. Maksudnya di bawah boleh membantu.
                  </div>
                  <Butang
                    teks="Tunjukkan teks"
                    tekan={() => setSembunyi(false)}
                    className="w-full"
                    ikon={<Eye className="w-5 h-5" strokeWidth={2.25} />}
                    penuh={false}
                  />
                </>
              ) : (
                <>
                  <TeksArab teks={item.lafaz.arab} skala={s.skala} className="py-1" />
                  <NotaRakaman item={item} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {item.doa.adaAudio && (
                      <Butang
                        teks="Dengar 3 kali"
                        tekan={() => p.main([item.doa.id, item.doa.id, item.doa.id])}
                        className="w-full"
                        ikon={<Volume2 className="w-5 h-5" strokeWidth={2} />}
                      />
                    )}
                    <Butang
                      teks="Sembunyikan teks"
                      tekan={() => {
                        p.henti();
                        setSembunyi(true);
                      }}
                      className={item.doa.adaAudio ? 'w-full' : 'sm:col-span-2 w-full'}
                      ikon={<EyeOff className="w-5 h-5" strokeWidth={1.9} />}
                      penuh={false}
                    />
                  </div>
                </>
              )}

              <div className="h-[1px] bg-[var(--garis)]" />

              <p
                className="text-[var(--dakwat)]"
                style={{
                  fontSize: `${18 * s.skala}px`,
                  lineHeight: `${28 * s.skala}px`,
                }}
              >
                {item.lafaz.maksud}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <Butang
                  teks="Sudah hafal"
                  tekan={() => seterusnya(true)}
                  className="w-full"
                  ikon={<CheckCircle2 className="w-5 h-5" strokeWidth={2} />}
                />
                <Butang
                  teks="Ulang lagi nanti"
                  tekan={() => seterusnya(false)}
                  className="w-full"
                  ikon={<RotateCcw className="w-5 h-5" strokeWidth={1.9} />}
                  penuh={false}
                />
              </div>
            </div>
          </Kad>
        )}
      </div>
    </Halaman>
  );
}
