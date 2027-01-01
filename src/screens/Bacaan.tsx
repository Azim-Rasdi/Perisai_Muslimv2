import { useCallback, useEffect, useRef, useState } from 'react';
import { Headphones, Heart, Square, Volume2 } from 'lucide-react';
import {
  BarAudio,
  Butang,
  Halaman,
  Kad,
  NotaRakaman,
  TeksArab,
} from '../components/Komponen';
import { bolehPilihUlangan, Item, Sesi, peringkatSemasa, ulanganAudio } from '../lib/kandungan';
import { Pemain } from '../lib/pemain';
import { Simpanan, ULANG_SERATUS } from '../lib/simpanan';

interface BacaanProps {
  sesi: Sesi;
  s: Simpanan;
  p: Pemain;
  mula: number;
  kembali: () => void;
}

/** Satu bab, ditatal terus dari doa pertama hingga terakhir. */
export function Bacaan({
  sesi,
  s,
  p,
  mula,
  kembali,
}: BacaanProps) {
  const n = sesi.item.length;
  const [indeksSemasa, setIndeksSemasa] = useState(mula > 0 ? mula : 0);
  const [tamat, setTamat] = useState(false);

  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const penutupRef = useRef<HTMLDivElement | null>(null);
  const sudahTatalMula = useRef(false);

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
      if (r.bottom - 16 <= vh) {
        setTamat(true);
        s.lupaTempat(sesi.kunci);
        return;
      }
    }
    setTamat(false);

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

  // Tatal sekali bagi setiap doa; ulangan tidak menarik halaman kembali ke atas kad.
  const ditatal = useRef<number | null>(null);
  useEffect(() => {
    if (!p.berturutan || p.idSemasa === null) {
      ditatal.current = null;
      return;
    }
    if (ditatal.current === p.idSemasa) return;
    ditatal.current = p.idSemasa;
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
    <Halaman
      kembali={kembali}
      saiz={s}
      tajukBar={sesi.tajuk}
      maju={maju}
      maxWidthClass="max-w-3xl"
      bawah={<BarAudio p={p} s={s} />}
    >
      <div className="px-4 sm:px-6 pt-5 pb-10">
        <div className="pb-5 flex flex-col gap-3.5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-display text-[13px] font-semibold text-[var(--pudar)] mb-1 tabular-nums">
                {n > 0 ? `${n} doa` : 'Koleksi simpanan'}
              </p>
              <h1
                className="font-display text-[26px] sm:text-[32px] leading-[1.2] font-bold tracking-tight text-[var(--dakwat)]"
                style={{ textWrap: 'balance' }}
              >
                {sesi.tajuk}
              </h1>
            </div>

            {n > 1 && (
              <Butang
                teks="Dengar Semua"
                tekan={() =>
                  p.main(
                    sesi.item.filter((it) => it.doa.adaAudio).map((it) => it.doa.id),
                    true,
                    (id) => {
                      const doa = sesi.item.find((it) => it.doa.id === id)?.doa;
                      return doa ? ulanganAudio(doa, s.ulangSeratus) : 1;
                    },
                  )
                }
                ikon={<Headphones className="w-5 h-5" strokeWidth={2} />}
                className="w-full sm:w-auto min-h-[44px]"
              />
            )}
          </div>

          {n === 0 && (
            <Kad>
              <p className="p-6 text-[17px] leading-relaxed text-[var(--dakwat)]">
                Belum ada doa yang disimpan. Tekan ikon hati di penjuru kad mana-mana doa untuk
                menyimpannya di sini.
              </p>
            </Kad>
          )}

          {sesi.kunci.startsWith('bab-') &&
            sesi.item.some((it) => it.doa.lafazPetang !== undefined) && (
              <p className="bg-[var(--lembut)] border border-[var(--garis)] rounded-[8px] px-4 py-3 text-[15px] leading-relaxed text-[var(--dakwat)]">
                Bacaan di sini menggunakan lafaz pagi. Untuk lafaz petang, buka Zikir Petang di
                halaman utama.
              </p>
            )}
        </div>

        <div className="flex flex-col gap-4">
          {sesi.item.map((item, i) => (
            <div
              key={item.doa.id}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              className="scroll-mt-[84px]"
            >
              <KadDoa sesi={sesi} i={i} item={item} s={s} p={p} />
            </div>
          ))}
        </div>

        {n > 0 && (
          <div ref={penutupRef} className="w-full pt-8 pb-4 flex flex-col items-center gap-4">
            <h2 className="font-display text-[24px] sm:text-[28px] leading-tight font-bold text-[var(--utama)] text-center">
              Alhamdulillah, selesai
            </h2>

            <div className="w-full flex flex-col sm:flex-row gap-2.5">
              <Butang teks="Kembali" tekan={kembali} className="w-full min-h-[46px]" />
              {(n > 1 || sesi.item.some((it) => it.doa.kali > 1)) && (
                <Butang
                  teks="Baca semula dari mula"
                  tekan={() => {
                    s.kosongkanKiraan(
                      sesi.kunci,
                      sesi.item.map((it) => it.doa.id),
                    );
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full min-h-[46px]"
                  penuh={false}
                />
              )}
            </div>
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
    <Kad sempadan={main ? 'var(--utama)' : 'var(--garis)'} tebal={main ? 2 : 1}>
      <div
        className="w-full px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 border-b"
        style={{
          backgroundColor: main ? 'var(--aktif)' : 'var(--lembut)',
          color: main ? 'var(--atas-aktif)' : 'var(--pudar)',
          borderColor: main ? 'var(--utama)' : 'var(--garis)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          {sesi.item.length > 1 ? (
            <h2 className="font-display text-[14px] font-bold tracking-tight tabular-nums whitespace-nowrap">
              Doa {i + 1} / {sesi.item.length}
            </h2>
          ) : (
            <h2 className="font-display text-[14px] font-bold tracking-tight whitespace-nowrap">
              Bacaan
            </h2>
          )}
          {doa.kali > 1 && (
            <span className="font-display text-[13px] font-semibold tabular-nums whitespace-nowrap">
              · {doa.kali} kali
            </span>
          )}
        </div>

        {/* Kawalan pantas terus pada tajuk kad untuk kurangkan tatal & klik */}
        <div className="flex items-center gap-1.5 shrink-0">
          {doa.adaAudio && (
            <button
              type="button"
              onClick={() =>
                main
                  ? p.henti()
                  : p.main([doa.id], false, () => ulanganAudio(doa, s.ulangSeratus))
              }
              aria-label={main ? 'Hentikan bacaan' : 'Dengar doa'}
              style={{
                backgroundColor: main ? 'var(--utama)' : 'var(--kad)',
                color: main ? 'var(--atas-utama)' : 'var(--dakwat)',
              }}
              className="font-display min-h-[44px] px-3.5 rounded-[4px] border border-[var(--garis)] inline-flex items-center gap-1.5 text-[13px] font-semibold cursor-pointer transition-opacity hover:opacity-90 rx-focus-ring"
            >
              {main ? (
                <Square className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Volume2 className="w-4 h-4" strokeWidth={2} />
              )}
              <span>{main ? 'Berhenti' : 'Dengar'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => s.tukarKegemaran(doa.id)}
            aria-label={simpan ? 'Buang daripada kegemaran' : 'Simpan ke kegemaran'}
            className="min-w-[44px] min-h-[44px] rounded-[4px] border border-[var(--garis)] bg-[var(--kad)] flex items-center justify-center cursor-pointer transition-colors hover:border-[var(--utama)] rx-focus-ring"
            style={{ color: simpan ? 'var(--utama)' : 'var(--pudar)' }}
          >
            <Heart className={`w-4 h-4 ${simpan ? 'fill-current' : ''}`} strokeWidth={2} />
          </button>
        </div>
      </div>

      <div className="px-4 sm:px-6 py-5 flex flex-col gap-4">
        <TeksArab teks={item.lafaz.arab} skala={s.skala} className="py-1" />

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

        <p
          className="text-[var(--pudar)]"
          style={{
            fontSize: `${Math.max(12, 14 * s.skala)}px`,
            lineHeight: `${Math.max(18, 22 * s.skala)}px`,
          }}
        >
          Sumber: {doa.rujukan}
        </p>

        <NotaRakaman item={item} />

        {bolehPilihUlangan(doa) && <PilihUlangan s={s} />}

        {doa.kali > 1 && <Pembilang kunci={sesi.kunci} item={item} s={s} />}
      </div>
    </Kad>
  );
}

/** Zikir 100 kali: audio diulang 100 kali, atau 10 kali dahulu jika masa terhad. */
function PilihUlangan({ s }: { s: Simpanan }) {
  return (
    <div role="radiogroup" aria-label="Ulangan audio" className="flex flex-col gap-2">
      <p className="font-display text-[14px] font-semibold text-[var(--pudar)]">Ulangan audio</p>
      <div className="grid grid-cols-2 gap-2">
        {ULANG_SERATUS.map((n) => {
          const dipilih = s.ulangSeratus === n;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={dipilih}
              onClick={() => s.tetapkanUlangSeratus(n)}
              className="font-display min-h-[48px] px-2 rounded-[4px] border text-[15px] font-semibold cursor-pointer rx-focus-ring"
              style={{
                backgroundColor: dipilih ? 'var(--aktif)' : 'var(--kad)',
                color: dipilih ? 'var(--atas-aktif)' : 'var(--dakwat)',
                borderColor: dipilih ? 'var(--utama)' : 'var(--garis)',
              }}
            >
              {n === 10 ? '10 kali dahulu' : '100 kali'}
            </button>
          );
        })}
      </div>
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

  const peratus = Math.min(100, Math.round((kini / sasaran) * 100));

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
        color: selesai ? 'var(--pudar)' : 'var(--atas-aktif)',
        borderColor: selesai ? 'var(--garis)' : 'var(--utama)',
      }}
      className="relative overflow-hidden w-full min-h-[104px] rounded-[8px] px-5 py-4 flex flex-col items-center justify-center text-center border transition-transform duration-150 active:scale-[0.99] disabled:cursor-default cursor-pointer select-none rx-focus-ring"
    >
      {!selesai && (
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-1 transition-[width] duration-150"
          style={{
            width: `${peratus}%`,
            backgroundColor: 'var(--utama)',
          }}
        />
      )}

      {selesai ? (
        <span className="font-display text-[22px] sm:text-[24px] leading-snug font-bold">
          Cukup {sasaran} kali
        </span>
      ) : (
        <>
          {nama && <span className="font-display text-[16px] font-bold mb-0.5">{nama}</span>}
          <span className="font-display text-[28px] leading-tight font-bold tabular-nums">
            {k} / {daripada}
          </span>
          <span className="text-[15px] font-medium opacity-80 mt-0.5">
            Tekan setiap kali selesai baca
          </span>
        </>
      )}
    </button>
  );
}
