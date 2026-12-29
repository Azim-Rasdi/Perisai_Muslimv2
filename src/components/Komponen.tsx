import React from 'react';
import { ArrowLeft, ChevronRight, Play, X } from 'lucide-react';
import { Item } from '../lib/kandungan';
import { Keluaran } from '../lib/kemaskini';
import { Pemain } from '../lib/pemain';
import { Simpanan } from '../lib/simpanan';

interface ButangProps {
  teks: string;
  tekan: () => void;
  className?: string;
  ikon?: React.ReactNode;
  penuh?: boolean;
  hidup?: boolean;
  latar?: string;
  warnaTeks?: string;
  ariaLabel?: string;
}

export function Butang({
  teks,
  tekan,
  className = '',
  ikon,
  penuh = true,
  hidup = true,
  latar = 'var(--utama)',
  warnaTeks = 'var(--atas-utama)',
  ariaLabel,
}: ButangProps) {
  const style: React.CSSProperties = penuh
    ? {
        backgroundColor: hidup ? latar : 'var(--lembut)',
        color: hidup ? warnaTeks : 'var(--pudar)',
      }
    : {
        backgroundColor: hidup ? 'var(--lembut)' : 'var(--latar)',
        color: hidup ? 'var(--atas-lembut)' : 'color-mix(in srgb, var(--pudar) 50%, transparent)',
        border: `1px solid ${hidup ? 'color-mix(in srgb, var(--atas-lembut) 45%, transparent)' : 'var(--garis)'}`,
      };

  return (
    <button
      type="button"
      onClick={tekan}
      disabled={!hidup}
      aria-label={ariaLabel}
      style={style}
      className={`min-h-[60px] rounded-[4px] px-3.5 py-2.5 inline-flex items-center justify-center gap-2 text-[20px] leading-[26px] font-bold transition-transform active:scale-[0.98] disabled:cursor-not-allowed cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--utama)] ${className}`}
    >
      {ikon && <span className="shrink-0 inline-flex items-center">{ikon}</span>}
      <span>{teks}</span>
    </button>
  );
}

interface HalamanProps {
  kembali: () => void;
  saiz: Simpanan | null;
  maju?: number;
  bawah?: React.ReactNode;
  children: React.ReactNode;
}

/** Bar atas yang sentiasa kelihatan: Kembali, A−, A+. maju (0–1) dipaparkan sebagai garis kemajuan di bawahnya. */
export function Halaman({ kembali, saiz, maju, bawah, children }: HalamanProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--latar)] text-[var(--dakwat)]">
      <header className="sticky top-0 z-30 bg-[var(--latar)]">
        <div className="max-w-3xl mx-auto w-full px-3 py-2 flex items-center gap-2">
          <Butang
            teks="Kembali"
            tekan={kembali}
            ikon={<ArrowLeft className="w-7 h-7 hidden sm:block" strokeWidth={2.25} />}
            penuh={false}
          />
          <div className="flex-1" />
          {saiz && <ButangSaiz s={saiz} />}
        </div>
        <div
          className="w-full relative overflow-hidden"
          style={{
            height: maju !== undefined ? '5px' : '1px',
            backgroundColor: 'var(--garis)',
          }}
        >
          {maju !== undefined && (
            <div
              className="h-full transition-[width] duration-150"
              style={{
                width: `${Math.max(0, Math.min(1, maju)) * 100}%`,
                backgroundColor: 'var(--utama)',
              }}
            />
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto">{children}</main>

      {bawah && (
        <div className="sticky bottom-0 z-30 w-full bg-[var(--lembut)] border-t border-[var(--garis)]">
          <div className="max-w-3xl mx-auto w-full">{bawah}</div>
        </div>
      )}
    </div>
  );
}

export function ButangSaiz({ s }: { s: Simpanan }) {
  return (
    <div className="flex items-center gap-2">
      <Butang
        teks="A−"
        tekan={() => s.ubahSaiz(-1)}
        className="min-w-[64px]"
        penuh={false}
        hidup={s.bolehKecil}
        ariaLabel="Kecilkan tulisan"
      />
      <Butang
        teks="A+"
        tekan={() => s.ubahSaiz(1)}
        className="min-w-[64px]"
        penuh={false}
        hidup={s.bolehBesar}
        ariaLabel="Besarkan tulisan"
      />
    </div>
  );
}

/** Teks Arab; bahagian dalam {…} ialah arahan atau riwayat, dipaparkan lebih kecil dan pudar. */
export function TeksArab({
  teks,
  skala,
  className = '',
}: {
  teks: string;
  skala: number;
  className?: string;
}) {
  const bahagian = teks.split('{');
  return (
    <p
      dir="rtl"
      lang="ar"
      className={`font-arab w-full text-right m-0 ${className}`}
      style={{
        fontSize: `${30 * skala}px`,
        lineHeight: `${57 * skala}px`,
      }}
    >
      {bahagian.map((b, i) => {
        if (i === 0) return <React.Fragment key={i}>{b}</React.Fragment>;
        const tutup = b.indexOf('}');
        if (tutup === -1) return <React.Fragment key={i}>{b}</React.Fragment>;
        const arahan = b.slice(0, tutup);
        const baki = b.slice(tutup + 1);
        return (
          <React.Fragment key={i}>
            <span style={{ color: 'var(--pudar)', fontSize: '0.78em' }}>{arahan}</span>
            {baki}
          </React.Fragment>
        );
      })}
    </p>
  );
}

export function NotaRakaman({ item }: { item: Item }) {
  if (!item.gunaLafazPetang || !item.doa.adaAudio) return null;
  return (
    <p className="w-full bg-[var(--lembut)] text-[var(--dakwat)] rounded-lg p-3 text-[20px] leading-[29px]">
      Rakaman doa ini menyebut lafaz pagi. Untuk petang, ikut tulisan di atas.
    </p>
  );
}

export function DuaButang({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 w-full">{children}</div>;
}

export function BarAudio({ p, s }: { p: Pemain; s: Simpanan }) {
  if (p.ralat) {
    return (
      <div className="w-full bg-[var(--lembut)] p-4 text-[20px] leading-[29px] text-[var(--dakwat)]">
        Rakaman tidak dapat dimainkan. Cuba tekan Dengar sekali lagi.
      </div>
    );
  }
  if (p.idSemasa === null) return null;

  return (
    <div className="w-full bg-[var(--lembut)] p-3">
      <DuaButang>
        <Butang
          teks="Berhenti"
          tekan={() => p.henti()}
          ikon={<X className="w-7 h-7" strokeWidth={2.25} />}
          className="w-full"
        />
        <ButangKelajuan p={p} s={s} className="w-full" />
      </DuaButang>
    </div>
  );
}

export function ButangKelajuan({
  p,
  s,
  className = '',
}: {
  p: Pemain;
  s: Simpanan;
  className?: string;
}) {
  return (
    <Butang
      teks={s.perlahan ? 'Biasa' : 'Perlahan'}
      tekan={() => {
        s.tetapkanPerlahan(!s.perlahan);
        p.kemasKiniKelajuan();
      }}
      className={className}
      penuh={false}
    />
  );
}

export function ButangDengar({
  p,
  id,
  className = '',
}: {
  p: Pemain;
  id: number;
  className?: string;
}) {
  const main = p.idSemasa === id;
  return (
    <Butang
      teks={main ? 'Berhenti' : 'Dengar'}
      tekan={() => {
        if (main) p.henti();
        else p.main([id]);
      }}
      className={className}
      ikon={
        main ? (
          <X className="w-7 h-7" strokeWidth={2.25} />
        ) : (
          <Play className="w-7 h-7 fill-current" strokeWidth={2} />
        )
      }
    />
  );
}

export function Kad({
  children,
  className = '',
  sempadan = 'var(--garis)',
  tebal = 1,
}: {
  children: React.ReactNode;
  className?: string;
  sempadan?: string;
  tebal?: number;
}) {
  return (
    <div
      className={`w-full rounded-2xl overflow-hidden bg-[var(--kad)] ${className}`}
      style={{ border: `${tebal}px solid ${sempadan}` }}
    >
      {children}
    </div>
  );
}

export function Petak({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-w-[48px] min-h-[48px] bg-[var(--lembut)] rounded-xl p-2 flex items-center justify-center shrink-0 text-[var(--atas-lembut)]">
      {children}
    </div>
  );
}

interface IsiBarisProps {
  teks: string;
  nota?: string | null;
  ikon?: React.ReactNode;
  kiri?: React.ReactNode;
  kanan?: React.ReactNode;
  className?: string;
}

export function IsiBaris({ teks, nota, ikon, kiri, kanan, className = '' }: IsiBarisProps) {
  return (
    <div
      className={`w-full min-h-[72px] px-3.5 py-2.5 flex items-center gap-3.5 text-left ${className}`}
    >
      {ikon && <Petak>{ikon}</Petak>}
      {kiri}
      <div className="flex-1 min-w-0">
        <div className="text-[20px] leading-[26px] font-bold text-[var(--dakwat)]">{teks}</div>
        {nota && <div className="text-[20px] leading-[29px] text-[var(--pudar)]">{nota}</div>}
      </div>
      {kanan}
    </div>
  );
}

export function BarisPergi({
  teks,
  tekan,
  ikon,
  nota,
  kiri,
}: {
  teks: string;
  tekan: () => void;
  ikon?: React.ReactNode;
  nota?: string | null;
  kiri?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={tekan}
      className="w-full text-left cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--utama)]"
    >
      <IsiBaris
        teks={teks}
        nota={nota}
        ikon={ikon}
        kiri={kiri}
        kanan={<ChevronRight className="w-8 h-8 shrink-0 text-[var(--pudar)]" strokeWidth={2.25} />}
      />
    </button>
  );
}

export function BarisSuis({
  teks,
  hidup,
  ikon,
  tukar,
}: {
  teks: string;
  hidup: boolean;
  ikon?: React.ReactNode;
  tukar: (baru: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={hidup}
      onClick={() => tukar(!hidup)}
      className="w-full text-left cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--utama)]"
    >
      <IsiBaris
        teks={teks}
        nota={hidup ? 'Hidup' : 'Padam'}
        ikon={ikon}
        kanan={
          <span
            aria-hidden="true"
            className="relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 transition-colors"
            style={{
              backgroundColor: hidup ? 'var(--utama)' : 'var(--latar)',
              borderColor: hidup ? 'var(--utama)' : 'var(--pudar)',
            }}
          >
            <span
              className="inline-block h-6 w-6 rounded-full transition-transform"
              style={{
                backgroundColor: hidup ? 'var(--atas-utama)' : 'var(--pudar)',
                transform: hidup ? 'translateX(24px)' : 'translateX(2px)',
              }}
            />
          </span>
        }
      />
    </button>
  );
}

export function BarisPilihan({
  teks,
  dipilih,
  pilih,
}: {
  teks: string;
  dipilih: boolean;
  pilih: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={dipilih}
      onClick={pilih}
      className="w-full text-left cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--utama)]"
      style={{
        backgroundColor: dipilih ? 'var(--lembut)' : 'var(--kad)',
      }}
    >
      <IsiBaris
        teks={teks}
        kanan={
          <span
            aria-hidden="true"
            className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0"
            style={{
              borderColor: dipilih ? 'var(--utama)' : 'var(--pudar)',
            }}
          >
            {dipilih && (
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: 'var(--utama)' }}
              />
            )}
          </span>
        }
      />
    </button>
  );
}

export function GarisBaris() {
  return <div className="w-full h-[1px] bg-[var(--garis)]" />;
}

export function KadVersiBaharu({ k }: { k: Keluaran }) {
  return (
    <Kad sempadan="var(--aktif)" tebal={3}>
      <div className="p-3.5 flex flex-col gap-3">
        <div className="text-[20px] leading-[26px] font-bold text-[var(--dakwat)]">
          Ada versi baharu: {k.versi}
        </div>
        <p className="text-[20px] leading-[29px] text-[var(--dakwat)]">
          Tekan Muat turun. Apabila siap, buka fail itu dan tekan Kemas kini. Doa kegemaran dan
          kemajuan tidak hilang.
        </p>
        <a
          href={k.pautan}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            backgroundColor: 'var(--utama)',
            color: 'var(--atas-utama)',
          }}
          className="w-full min-h-[60px] rounded-[4px] px-3.5 py-2.5 inline-flex items-center justify-center text-[20px] leading-[26px] font-bold transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--utama)]"
        >
          Muat turun
        </a>
      </div>
    </Kad>
  );
}
