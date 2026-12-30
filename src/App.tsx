import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Butang, NavBawah } from './components/Komponen';
import { Kandungan } from './lib/kandungan';
import { Kemaskini } from './lib/kemaskini';
import { LALUAN_TAB, Tab, tabAktif } from './lib/laluan';
import { Pemain } from './lib/pemain';
import { hantarPemberitahuan, susunPeringatan } from './lib/peringatan';
import { pasangSesiMedia } from './lib/sesiMedia';
import { ModPaparan, Simpanan, Waktu } from './lib/simpanan';
import { pasangButangUndur } from './lib/undur';
import { Bacaan } from './screens/Bacaan';
import { Hafazan } from './screens/Hafazan';
import { Senarai } from './screens/Senarai';
import { Tentang, Tetapan } from './screens/Tetapan';
import { Utama } from './screens/Utama';

interface LaluanMasuk {
  laluan: string;
  kegemaranSnapshot: number[];
}

function useMediaDark(): boolean {
  const [sistemGelap, setSistemGelap] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches,
  );

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setSistemGelap(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return sistemGelap;
}

export function App() {
  const [kandungan, setKandungan] = useState<Kandungan | null>(null);
  const [ralatMuat, setRalatMuat] = useState(false);

  const simpanan = useMemo(() => new Simpanan(), []);
  const pemain = useMemo(() => new Pemain(() => simpanan.kelajuan), [simpanan]);
  const kemaskini = useMemo(() => new Kemaskini(), []);

  const [, setTick] = useState(0);
  useEffect(() => {
    const u1 = simpanan.subscribe(() => setTick((t) => t + 1));
    const u2 = pemain.subscribe(() => setTick((t) => t + 1));
    const u3 = kemaskini.subscribe(() => setTick((t) => t + 1));
    return () => {
      u1();
      u2();
      u3();
    };
  }, [simpanan, pemain, kemaskini]);

  const sistemGelap = useMediaDark();
  const gelap =
    simpanan.mod === ModPaparan.GELAP
      ? true
      : simpanan.mod === ModPaparan.CERAH
        ? false
        : sistemGelap;

  useEffect(() => {
    const root = document.documentElement;
    if (gelap) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [gelap]);

  const muatKandungan = useCallback(async () => {
    setRalatMuat(false);
    try {
      const res = await fetch('/doa.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setKandungan(Kandungan.baca(json));
    } catch {
      setRalatMuat(true);
    }
  }, []);

  useEffect(() => {
    void muatKandungan();
  }, [muatKandungan]);

  useEffect(() => {
    simpanan.segarkanHari();
    void kemaskini.semakHarian();

    const onVis = () => {
      if (document.visibilityState === 'visible') {
        simpanan.segarkanHari();
        void kemaskini.semakHarian();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [simpanan, kemaskini]);

  useEffect(() => {
    if (!kandungan) return;
    return pasangSesiMedia(pemain, (id) => kandungan.tajukDoa(id));
  }, [kandungan, pemain]);

  const [timbunan, setTimbunan] = useState<LaluanMasuk[]>([
    { laluan: 'utama', kegemaranSnapshot: [] },
  ]);
  const timbunanRef = useRef(timbunan);
  timbunanRef.current = timbunan;
  const [peringatanAktif, setPeringatanAktif] = useState<Waktu | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!Array.isArray(window.history.state?.rxTimbunan)) {
      window.history.replaceState(
        { rxDepth: 0, rxTimbunan: [{ laluan: 'utama', kegemaranSnapshot: [] }] },
        '',
      );
    }
    const onPopState = (e: PopStateEvent) => {
      pemain.henti();
      const simpan = e.state?.rxTimbunan;
      if (Array.isArray(simpan) && simpan.length > 0) {
        setTimbunan(simpan);
      } else {
        const depth = typeof e.state?.rxDepth === 'number' ? e.state.rxDepth : 0;
        setTimbunan((prev) => prev.slice(0, Math.max(1, depth + 1)));
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [pemain]);

  const pergi = useCallback(
    (laluan: string) => {
      pemain.henti();
      // pushState mesti di luar setTimbunan: React boleh memanggil fungsi kemas kini dua kali.
      const next = [
        ...timbunanRef.current,
        { laluan, kegemaranSnapshot: [...simpanan.kegemaran] },
      ];
      timbunanRef.current = next;
      setTimbunan(next);
      if (typeof window !== 'undefined') {
        window.history.pushState({ rxDepth: next.length - 1, rxTimbunan: next }, '');
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [pemain, simpanan],
  );

  const pergiTab = useCallback(
    (tab: Tab) => {
      pemain.henti();
      const snapshot = [...simpanan.kegemaran];
      if (tab === 'utama') {
        const next: LaluanMasuk[] = [{ laluan: 'utama', kegemaranSnapshot: snapshot }];
        setTimbunan(next);
        if (typeof window !== 'undefined') {
          window.history.replaceState({ rxDepth: 0, rxTimbunan: next }, '');
        }
      } else {
        const laluan = LALUAN_TAB[tab];
        const kini = timbunanRef.current;
        const sudahDiSini = kini.length === 2 && kini[1].laluan === laluan;
        const next: LaluanMasuk[] = [
          { laluan: 'utama', kegemaranSnapshot: snapshot },
          { laluan, kegemaranSnapshot: snapshot },
        ];
        setTimbunan(next);
        if (typeof window !== 'undefined') {
          // Mengetuk tab yang sedang dibuka tidak menambah langkah undur.
          const keadaan = { rxDepth: 1, rxTimbunan: next };
          if (sudahDiSini) window.history.replaceState(keadaan, '');
          else window.history.pushState(keadaan, '');
        }
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [pemain, simpanan],
  );

  const kembali = useCallback(() => {
    pemain.henti();
    if (
      typeof window !== 'undefined' &&
      typeof window.history.state?.rxDepth === 'number' &&
      window.history.state.rxDepth > 0
    ) {
      window.history.back();
      return;
    }
    setTimbunan((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pemain]);

  const undurRef = useRef<() => boolean>(() => false);
  undurRef.current = () => {
    if (timbunan.length <= 1) return false;
    kembali();
    return true;
  };

  useEffect(() => pasangButangUndur(() => undurRef.current()), []);

  const pergiRef = useRef(pergi);
  pergiRef.current = pergi;

  useEffect(() => {
    return susunPeringatan(simpanan.peringatan, (w) => {
      setPeringatanAktif(w);
      hantarPemberitahuan(w, (kunci) => {
        pergiRef.current(`baca/${kunci}/0`);
      });
    });
  }, [simpanan.peringatan]);

  if (ralatMuat) {
    return (
      <div className="min-h-screen bg-[var(--latar)] text-[var(--dakwat)] flex items-center justify-center p-4">
        <div className="max-w-md w-full flex flex-col gap-4 text-center">
          <h1 className="font-display text-[28px] leading-tight font-bold text-[var(--utama)]">
            Perisai Muslim
          </h1>
          <p className="text-[18px] leading-relaxed">
            Kandungan doa tidak dapat dimuatkan sekarang.
          </p>
          <Butang teks="Cuba lagi" tekan={() => void muatKandungan()} className="w-full" />
        </div>
      </div>
    );
  }

  if (!kandungan) {
    return (
      <div className="min-h-screen bg-[var(--latar)] text-[var(--dakwat)] flex items-center justify-center p-4">
        <p className="font-display text-[17px] text-[var(--pudar)]">Memuatkan doa…</p>
      </div>
    );
  }

  const entriKini = timbunan[timbunan.length - 1];
  const bah = entriKini.laluan.split('/');
  const kunci = bah[1] ?? '';
  const sesi = bah.length > 1 ? kandungan.sesi(kunci, entriKini.kegemaranSnapshot) : null;

  const skrin = () => {
    if (bah[0] === 'baca' && sesi) {
      const mula = Number.parseInt(bah[2] ?? '0', 10) || 0;
      return (
        <Bacaan
          key={`${timbunan.length}-${entriKini.laluan}`}
          sesi={sesi}
          s={simpanan}
          p={pemain}
          mula={mula}
          kembali={kembali}
        />
      );
    }

    if (bah[0] === 'hafaz' && sesi) {
      return (
        <Hafazan
          key={`${timbunan.length}-${entriKini.laluan}`}
          sesi={sesi}
          s={simpanan}
          p={pemain}
          kembali={kembali}
        />
      );
    }

    if (bah[0] === 'semua') {
      return (
        <Senarai
          key="semua"
          k={kandungan}
          hafazan={null}
          kategoriId={null}
          buka={(sasaran) => pergi(`baca/${sasaran}/0`)}
          kembali={kembali}
        />
      );
    }

    if (bah[0] === 'kategori' && bah[1]) {
      return (
        <Senarai
          key={`kategori-${bah[1]}`}
          k={kandungan}
          hafazan={null}
          kategoriId={bah[1]}
          buka={(sasaran) => pergi(`baca/${sasaran}/0`)}
          kembali={kembali}
        />
      );
    }

    if (bah[0] === 'hafazan') {
      return (
        <Senarai
          key="hafazan"
          k={kandungan}
          hafazan={simpanan}
          kategoriId={null}
          buka={(sasaran) => pergi(`hafaz/${sasaran}`)}
          kembali={kembali}
        />
      );
    }

    if (bah[0] === 'tetapan') {
      return (
        <Tetapan
          s={simpanan}
          km={kemaskini}
          kembali={kembali}
          tentang={() => pergi('tentang')}
        />
      );
    }

    if (bah[0] === 'tentang') {
      return <Tentang s={simpanan} kembali={kembali} />;
    }

    return (
      <Utama
        k={kandungan}
        s={simpanan}
        km={kemaskini}
        gelap={gelap}
        pergi={pergi}
        peringatanAktif={peringatanAktif}
        tutupPeringatan={() => setPeringatanAktif(null)}
      />
    );
  };

  return (
    <>
      {skrin()}
      <NavBawah aktif={tabAktif(timbunan.map((t) => t.laluan))} pergiTab={pergiTab} />
    </>
  );
}

export default App;
