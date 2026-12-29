import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, Play } from 'lucide-react';
import {
  BarAudio,
  Butang,
  ButangDengar,
  DuaButang,
  Halaman,
  Kad,
  NotaRakaman,
  TeksArab,
} from '../components/Komponen';
import { Item, Sesi, peringkatSemasa } from '../lib/kandungan';
import { Pemain } from '../lib/pemain';
import { Simpanan } from '../lib/simpanan';

interface BacaanProps {
  sesi: Sesi;
  s: Simpanan;
  p: Pemain;
  mula: number;
  kembali: () => void;
}

/** Satu bab, ditatal terus dari doa pertama hingga terakhir. */
export function Bacaan({ sesi, s, p, mula, kembali }: BacaanProps) {
  const n = sesi.item.length;
  const [indeksSemasa, setIndeksSemasa] = useState(mula > 0 ? mula : 0);
  const [tamat, setTamat] = useState(false);

  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const penutupRef = useRef<HTMLDivElement | null>(null);
  const sudahTatalMula = useRef(false);

  // Tatal ke kedudukan Sambung bacaan apabila halaman dibuka
  useEffect(() => {
    if (sudahTatalMula.current) return;
    sudahTatalMula.current = true;
    if (mula > 0 && mula < n) {
      window.requestAnimationFrame(() => {
        const el = itemRefs.current[mula];
        if (el) {
          el.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [mula, n]);

  // Kemas kini kemajuan dan tempat terakhir semasa menatal
  const kiraKedudukan = useCallback(() => {
    if (n === 0) {
      setTamat(false);
      setIndeksSemasa(0);
      return;
    }

    const vh = window.innerHeight;
    const penutup = penutupRef.current;
    if (penutup) {
      const r = penutup.getBoundingClientRect();
      // Tamat apabila seluruh bahagian penutup kelihatan, dengan toleransi 16px
      if (r.bottom - 16 <= vh) {
        setTamat(true);
        s.lupaTempat(sesi.kunci);
        return;
      }
    }
    setTamat(false);

    // Cari kad doa pertama yang masih kelihatan di bahagian atas skrin (bawah bar atas ~82px)
    const garisAtas = 90;
    let aktif = 0;
    for (let i = 0; i < n; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom > garisAtas) {
        aktif = i;
        break;
      }
      aktif = i;
    }

    setIndeksSemasa(aktif);
    if (aktif >= 1 && aktif < n) {
      s.ingatTempat({ kunci: sesi.kunci, indeks: aktif });
    }
  }, [n, s, sesi.kunci]);

  useEffect(() => {
    kiraKedudukan();
    window.addEventListener('scroll', kiraKedudukan, { passive: true });
    window.addEventListener('resize', kiraKedudukan, { passive: true });
    return () => {
      window.removeEventListener('scroll', kiraKedudukan);
      window.removeEventListener('resize', kiraKedudukan);
    };
  }, [kiraKedudukan]);

  // Tatal mengikut doa yang sedang dimainkan apabila "Dengar Semua" aktif
  useEffect(() => {
    if (!p.berturutan || p.idSemasa === null) return;
    const i = sesi.item.findIndex((it) => it.doa.id === p.idSemasa);
    if (i >= 0) {
      const el = itemRefs.current[i];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [p.berturutan, p.idSemasa, sesi.item]);

  const maju = tamat ? 1 : n === 0 ? 0 : Math.max(0, indeksSemasa) / n;

  return (
    <Halaman kembali={kembali} saiz={s} maju={maju} bawah={<BarAudio p={p} s={s} />}>
      <div className="pb-6">
        <div className="p-4 flex flex-col gap-3.5">
          <h1 className="text-[28px] leading-[35px] font-bold text-[var(--utama)]">{sesi.tajuk}</h1>

          {n === 0 && (
            <p className="text-[20px] leading-[29px] text-[var(--dakwat)]">
              Belum ada doa yang disimpan. Semasa membaca, tekan butang Simpan di bawah mana-mana
              doa, dan doa itu akan ada di sini.
            </p>
          )}

          {n > 1 && (
            <Butang
              teks="Dengar Semua"
              tekan={() =>
                p.main(
                  sesi.item.filter((it) => it.doa.adaAudio).map((it) => it.doa.id),
                  true,
                )
              }
              className="w-full"
              ikon={<Play className="w-7 h-7 fill-current" />}
            />
          )}

          {sesi.kunci.startsWith('bab-') && sesi.item.some((it) => it.doa.lafazPetang !== undefined) && (
            <p className="text-[20px] leading-[29px] text-[var(--dakwat)]">
              Bacaan di sini menggunakan lafaz pagi. Untuk lafaz petang, buka Zikir Petang di
              halaman utama.
            </p>
          )}
        </div>

        <div>
          {sesi.item.map((item, i) => (
            <div
              key={item.doa.id}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              className="scroll-mt-[88px]"
            >
              <KadDoa sesi={sesi} i={i} item={item} s={s} p={p} />
            </div>
          ))}
        </div>

        {n > 0 && (
          <div ref={penutupRef} className="w-full p-4 flex flex-col gap-3">
            <h2 className="w-full py-4 text-[28px] leading-[35px] font-bold text-[var(--utama)] text-center">
              Alhamdulillah, selesai
            </h2>
            <Butang teks="Kembali" tekan={kembali} className="w-full" />
            <Butang
              teks="Baca semula dari mula"
              tekan={() => {
                s.kosongkanKiraan(
                  sesi.kunci,
                  sesi.item.map((it) => it.doa.id),
                );
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full"
              penuh={false}
            />
          </div>
        )}
      </div>
    </Halaman>
  );
}

function KadDoa({
  sesi,
  i,
  item,
  s,
  p,
}: {
  sesi: Sesi;
  i: number;
  item: Item;
  s: Simpanan;
  p: Pemain;
}) {
  const doa = item.doa;
  const main = p.idSemasa === doa.id;
  const simpan = s.kegemaran.includes(doa.id);

  return (
    <div className="px-2 pb-4">
      <Kad
        sempadan={main ? 'var(--aktif)' : 'var(--garis)'}
        tebal={main ? 3 : 1}
      >
        <div
          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3"
          style={{
            backgroundColor: main ? 'var(--aktif)' : 'var(--lembut)',
            color: main ? 'var(--atas-aktif)' : 'var(--atas-lembut)',
          }}
        >
          <h2 className="text-[20px] leading-[26px] font-bold">
            Doa {i + 1} daripada {sesi.item.length}
          </h2>
          {doa.kali > 1 && (
            <span className="text-[20px] leading-[26px] font-bold tabular-nums shrink-0">
              {doa.kali} kali
            </span>
          )}
        </div>

        <div className="px-3.5 py-3.5 flex flex-col gap-4">
          <TeksArab teks={item.lafaz.arab} skala={s.skala} />

          <p
            className="text-[var(--dakwat)]"
            style={{
              fontSize: `${18 * s.skala}px`,
              lineHeight: `${27 * s.skala}px`,
            }}
          >
            {item.lafaz.maksud}
          </p>

          <p
            className="text-[var(--pudar)]"
            style={{
              fontSize: `${15 * s.skala}px`,
              lineHeight: `${22 * s.skala}px`,
            }}
          >
            Sumber: {doa.rujukan}
          </p>

          <NotaRakaman item={item} />

          {doa.kali > 1 && <Pembilang kunci={sesi.kunci} item={item} s={s} />}

          <DuaButang>
            {doa.adaAudio && <ButangDengar p={p} id={doa.id} className="w-full" />}
            <Butang
              teks={simpan ? 'Disimpan' : 'Simpan'}
              tekan={() => s.tukarKegemaran(doa.id)}
              className="w-full"
              ikon={
                <Heart
                  className={`w-7 h-7 ${simpan ? 'fill-current' : ''}`}
                  strokeWidth={2.25}
                />
              }
              penuh={false}
            />
          </DuaButang>
        </div>
      </Kad>
    </div>
  );
}

function Pembilang({ kunci, item, s }: { kunci: string; item: Item; s: Simpanan }) {
  const sasaran = item.doa.kali;
  const kini = s.kiraan(kunci, item.doa.id);
  const selesai = kini >= sasaran;
  const sem = peringkatSemasa(item.doa.peringkat, kini);
  const nama = sem ? sem[0] : null;
  const k = sem ? sem[1] : kini;
  const daripada = sem ? sem[2] : sasaran;

  const tekanKira = () => {
    const sebelum = nama;
    const cukup = s.kira(kunci, item.doa.id, sasaran);
    const selepas = peringkatSemasa(item.doa.peringkat, s.kiraan(kunci, item.doa.id))?.[0] ?? null;
    if (cukup || selepas !== sebelum) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(400);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={tekanKira}
      disabled={selesai}
      style={{
        backgroundColor: selesai ? 'var(--lembut)' : 'var(--aktif)',
        color: selesai ? 'var(--dakwat)' : 'var(--atas-aktif)',
      }}
      className="w-full min-h-[108px] rounded-xl px-4 py-3 flex flex-col items-center justify-center text-center transition-transform active:scale-[0.99] disabled:cursor-default cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--utama)]"
    >
      {selesai ? (
        <span className="text-[28px] leading-[35px] font-bold">Cukup {sasaran} kali</span>
      ) : (
        <>
          {nama && <span className="text-[20px] leading-[26px] font-bold">{nama}</span>}
          <span className="text-[28px] leading-[35px] font-bold tabular-nums">
            {k} / {daripada}
          </span>
          <span className="text-[20px] leading-[26px] font-bold">
            Tekan setiap kali selesai baca
          </span>
        </>
      )}
    </button>
  );
}
