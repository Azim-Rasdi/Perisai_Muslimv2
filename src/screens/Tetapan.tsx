import { useState } from 'react';
import {
  BarisPergi,
  BarisPilihan,
  BarisSuis,
  Butang,
  GarisBaris,
  Halaman,
  IsiBaris,
  Kad,
  KadVersiBaharu,
  TeksArab,
} from '../components/Komponen';
import { Kemaskini, Semakan } from '../lib/kemaskini';
import {
  bolehMaklum,
  mintaKebenaranPemberitahuan,
  sokongPemberitahuan,
} from '../lib/peringatan';
import {
  ModPaparan,
  Simpanan,
  TAJUK_MOD,
  Tetap,
  Waktu,
  WAKTU_INFO,
  masaMelayu,
} from '../lib/simpanan';

interface TetapanProps {
  s: Simpanan;
  km: Kemaskini;
  kembali: () => void;
  tentang: () => void;
}

function TajukSeksyen({ teks }: { teks: string }) {
  return <h2 className="text-[28px] leading-[35px] font-bold text-[var(--utama)]">{teks}</h2>;
}

export function Tetapan({ s, km, kembali, tentang }: TetapanProps) {
  const [boleh, setBoleh] = useState(() => bolehMaklum());

  const ubahPeringatan = async (w: Waktu, t: Tetap) => {
    s.tetapkanPeringatan(w, t);
    if (t.hidup && !boleh && sokongPemberitahuan()) {
      const dibenar = await mintaKebenaranPemberitahuan();
      setBoleh(dibenar || bolehMaklum());
    }
  };

  const senaraiMod = [ModPaparan.CERAH, ModPaparan.GELAP, ModPaparan.TELEFON];
  const senaraiWaktu = [Waktu.PAGI, Waktu.PETANG, Waktu.TIDUR];

  const notaVersi =
    km.semakan === Semakan.SEDANG
      ? 'Sedang menyemak…'
      : km.semakan === Semakan.GAGAL
        ? 'Tidak dapat menyemak sekarang. Pastikan internet dihidupkan, kemudian cuba lagi.'
        : km.semakan === Semakan.TERKINI && km.baharu === null
          ? 'Ini versi terkini.'
          : null;

  return (
    <Halaman kembali={kembali} saiz={s}>
      <div className="p-4 pb-8 flex flex-col gap-4">
        <TajukSeksyen teks="Saiz tulisan" />
        <p className="text-[20px] leading-[29px] text-[var(--dakwat)]">
          Tekan A− atau A+ di atas. Beginilah rupa tulisan semasa membaca:
        </p>
        <Kad>
          <div className="p-3.5 flex flex-col gap-2">
            <TeksArab teks="بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ" skala={s.skala} />
            <p
              className="text-[var(--dakwat)]"
              style={{
                fontSize: `${18 * s.skala}px`,
                lineHeight: `${27 * s.skala}px`,
              }}
            >
              Dengan nama Allah
            </p>
          </div>
        </Kad>

        <TajukSeksyen teks="Mod paparan" />
        <Kad>
          {senaraiMod.map((m, i) => (
            <div key={m}>
              {i > 0 && <GarisBaris />}
              <BarisPilihan
                teks={TAJUK_MOD[m]}
                dipilih={s.mod === m}
                pilih={() => s.tetapkanMod(m)}
              />
            </div>
          ))}
        </Kad>

        <TajukSeksyen teks="Kelajuan rakaman" />
        <Kad>
          <BarisPilihan teks="Biasa" dipilih={!s.perlahan} pilih={() => s.tetapkanPerlahan(false)} />
          <GarisBaris />
          <BarisPilihan
            teks="Perlahan"
            dipilih={s.perlahan}
            pilih={() => s.tetapkanPerlahan(true)}
          />
        </Kad>

        <TajukSeksyen teks="Peringatan harian" />
        {!boleh && Object.values(s.peringatan).some((t) => t.hidup) && (
          <div className="flex flex-col gap-3">
            <p className="text-[20px] leading-[29px] text-[var(--ralat)]">
              Pelayar ini belum membenarkan pemberitahuan. Tekan butang di bawah atau benarkan
              pemberitahuan pada tetapan pelayar untuk Perisai Muslim.
            </p>
            <Butang
              teks="Benarkan pemberitahuan"
              tekan={async () => {
                const dibenar = await mintaKebenaranPemberitahuan();
                setBoleh(dibenar || bolehMaklum());
              }}
              className="w-full"
            />
          </div>
        )}
        <Kad>
          {senaraiWaktu.map((w, idx) => {
            const t = s.peringatan[w];
            const info = WAKTU_INFO[w];
            const geser = (d: number) =>
              ubahPeringatan(w, { ...t, minit: (t.minit + d + 1440) % 1440 });
            return (
              <div key={w}>
                {idx > 0 && <GarisBaris />}
                <BarisSuis
                  teks={info.tajuk}
                  hidup={t.hidup}
                  tukar={(hidup) => ubahPeringatan(w, { ...t, hidup })}
                />
                {t.hidup && (
                  <div className="px-3.5 pb-3.5 flex items-center gap-2">
                    <Butang
                      teks="−"
                      tekan={() => geser(-15)}
                      ariaLabel="Awalkan 15 minit"
                      penuh={false}
                      className="min-w-[60px]"
                    />
                    <span className="flex-1 text-center text-[20px] leading-[26px] font-bold tabular-nums text-[var(--dakwat)]">
                      {masaMelayu(t.minit)}
                    </span>
                    <Butang
                      teks="+"
                      tekan={() => geser(15)}
                      ariaLabel="Lewatkan 15 minit"
                      penuh={false}
                      className="min-w-[60px]"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </Kad>

        <TajukSeksyen teks="Versi" />
        {km.baharu && <KadVersiBaharu k={km.baharu} />}
        <Kad>
          <IsiBaris teks={`Versi ${km.versi}`} nota={notaVersi} />
          <GarisBaris />
          <BarisPergi teks="Semak versi baharu" tekan={() => void km.semak()} />
          <GarisBaris />
          <BarisPergi teks="Tentang aplikasi ini" tekan={tentang} />
        </Kad>
      </div>
    </Halaman>
  );
}

const PERENGGAN_TENTANG = [
  "Kandungan daripada buku Hisnul Muslim (Perisai Muslim) karangan Sa'id bin Ali bin Wahf Al-Qahtani.",
  'Terjemahan Melayu oleh Abdul Basit bin Abdul Rahman, disemak oleh Salehuddin dan Khairil Husaini. Diterbitkan sebagai wakaf lillahi ta\'ala.',
  'Bacaan oleh Hamad Ad-Duraihim.',
  'Beberapa kesalahan taip dalam teks digital terjemahan telah dibetulkan. Bilangan bagi zikir "La ilaha illallah wahdahu la syarika lah" pada waktu pagi dan petang ditulis sepuluh kali, mengikut teks Arab.',
  'Dalam Zikir Petang, enam doa menggunakan lafaz petang seperti nota buku asal. Maksudnya disesuaikan daripada terjemahan lafaz pagi.',
  'Teks Al-Quran telah disemak dengan teks Tanzil. Tulisan Arab: Scheherazade New. Tulisan Melayu: Andika.',
  'Membaca dan mendengar tidak memerlukan internet. Sekali sehari, jika ada internet, aplikasi ini menyemak versi baharu di GitHub. Kegemaran dan kemajuan disimpan dalam pelayar ini dan tidak dihantar.',
];

export function Tentang({ s, kembali }: { s: Simpanan; kembali: () => void }) {
  return (
    <Halaman kembali={kembali} saiz={s}>
      <div className="p-4 pb-8 flex flex-col gap-4">
        <TajukSeksyen teks="Tentang aplikasi ini" />
        {PERENGGAN_TENTANG.map((p, i) => (
          <p
            key={i}
            className="text-[var(--dakwat)]"
            style={{
              fontSize: `${18 * s.skala}px`,
              lineHeight: `${27 * s.skala}px`,
            }}
          >
            {p}
          </p>
        ))}
      </div>
    </Halaman>
  );
}
