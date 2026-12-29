import React from 'react';
import {
  ArrowLeft,
  BookCheck,
  BookOpen,
  ChevronRight,
  Gauge,
  Heart,
  Home,
  Square,
  Volume2,
} from 'lucide-react';
import type { Tab } from '../lib/laluan';
import { Item } from '../lib/kandungan';
import { Keluaran } from '../lib/kemaskini';
import { Pemain } from '../lib/pemain';
import { Simpanan } from '../lib/simpanan';

export type TabUtama = Tab;

interface TopBarProps {
  aktif: TabUtama | 'tetapan';
  pergiUtama: () => void;
  pergiTab: (tab: TabUtama) => void;
  pergiTetapan: () => void;
}

/** Bar navigasi atas tiga zon: jenama satu baris, 4 pautan ringkas, 1 butang tindakan utama. */
export function TopBar({ aktif, pergiUtama, pergiTab, pergiTetapan }: TopBarProps) {
  const pautan: Array<{ id: TabUtama; label: string }> = [
    { id: 'utama', label: 'Utama' },
    { id: 'semua', label: 'Semua Doa' },
    { id: 'kegemaran', label: 'Kegemaran' },
    { id: 'hafazan', label: 'Hafazan' },
  ];

  return (
    <header className="sticky top-0 z-30 w-full backdrop-blur-md bg-[var(--latar)]/90 border-b border-[var(--garis)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={pergiUtama}
          className="font-display inline-flex items-center gap-2.5 text-[19px] font-bold tracking-tight text-[var(--dakwat)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--utama)]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 32 32"
            className="w-7 h-7 shrink-0"
          >
            <path
              d="M16 3L27 6.8V15.8C27 22.3 22.4 26.9 16 29.5C9.6 26.9 5 22.3 5 15.8V6.8L16 3Z"
              fill="var(--utama)"
            />
            <path
              d="M18.6 10.4A5.8 5.8 0 1 0 18.6 21.2A4.8 4.8 0 1 1 18.6 10.4Z"
              fill="var(--atas-utama)"
            />
            <circle cx="20.4" cy="15.8" r="1.4" fill="var(--aktif)" />
          </svg>
          <span>Perisai Muslim</span>
        </button>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-[15px] font-display font-medium"
        >
          {pautan.map((item) => {
            const dipilih = aktif === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => pergiTab(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--utama)] ${
                  dipilih
                    ? 'text-[var(--utama)] font-semibold'
                    : 'text-[var(--pudar)] hover:text-[var(--dakwat)]'
                }`}
              >
                {item.label}
                {dipilih && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[var(--utama)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={pergiTetapan}
            style={{
              backgroundColor: aktif === 'tetapan' ? 'var(--lembut)' : 'var(--utama)',
              color: aktif === 'tetapan' ? 'var(--dakwat)' : 'var(--atas-utama)',
            }}
            className="font-display px-4 py-2 min-h-[42px] rounded-[4px] text-[14px] font-semibold whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 cursor-pointer rx-focus-ring"
          >
            Tetapan
          </button>
        </div>
      </div>
    </header>
  );
}

/** Bar navigasi bawah ringkas untuk telefon sahaja. */
export function MobileBottomNav({
  aktif,
  pergiTab,
}: {
  aktif: TabUtama | null;
  pergiTab: (tab: TabUtama) => void;
}) {
  const item: Array<{ id: TabUtama; label: string; ikon: (aktif: boolean) => React.ReactNode }> = [
    {
      id: 'utama',
      label: 'Utama',
      ikon: (a) => <Home className="w-5 h-5" strokeWidth={a ? 2.25 : 1.75} />,
    },
    {
      id: 'semua',
      label: 'Semua Doa',
      ikon: (a) => <BookOpen className="w-5 h-5" strokeWidth={a ? 2.25 : 1.75} />,
    },
    {
      id: 'kegemaran',
      label: 'Kegemaran',
      ikon: (a) => (
        <Heart
          className={`w-5 h-5 ${a ? 'fill-current' : ''}`}
          strokeWidth={a ? 2.1 : 1.75}
        />
      ),
    },
    {
      id: 'hafazan',
      label: 'Hafazan',
      ikon: (a) => <BookCheck className="w-5 h-5" strokeWidth={a ? 2.25 : 1.75} />,
    },
  ];

  return (
    <nav
      aria-label="Navigasi mudah alih"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 backdrop-blur-md bg-[var(--kad)]/92 border-t border-[var(--garis)] grid grid-cols-4 items-center"
    >
      {item.map((t) => {
        const dipilih = aktif === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => pergiTab(t.id)}
            aria-current={dipilih ? 'page' : undefined}
            className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-display font-medium whitespace-nowrap transition-colors cursor-pointer ${
              dipilih ? 'text-[var(--utama)] font-semibold' : 'text-[var(--pudar)]'
            }`}
          >
            {t.ikon(dipilih)}
            <span>{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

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
        backgroundColor: hidup ? 'transparent' : 'var(--latar)',
        color: hidup ? 'var(--dakwat)' : 'color-mix(in srgb, var(--pudar) 50%, transparent)',
        border: '1px solid var(--garis)',
      };

  return (
    <button
      type="button"
      onClick={tekan}
      disabled={!hidup}
      aria-label={ariaLabel}
      style={style}
      className={`font-display min-h-[50px] rounded-[4px] px-5 py-2.5 inline-flex items-center justify-center gap-2.5 text-[15px] sm:text-[16px] leading-snug font-semibold whitespace-nowrap shrink-0 transition-all duration-150 hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed cursor-pointer select-none rx-focus-ring ${className}`}
    >
      {ikon && <span className="shrink-0 inline-flex items-center">{ikon}</span>}
      <span>{teks}</span>
    </button>
  );
}

interface HalamanProps {
  kembali: () => void;
  saiz: Simpanan | null;
  tajukBar?: string;
  maju?: number;
  bawah?: React.ReactNode;
  maxWidthClass?: string;
  children: React.ReactNode;
}

/** Bar bacaan dan tetapan yang kemas: Kembali, tajuk ringkas, A−, A+, serta garis kemajuan. */
export function Halaman({
  kembali,
  saiz,
  tajukBar,
  maju,
  bawah,
  maxWidthClass = 'max-w-4xl',
  children,
}: HalamanProps) {
  return (
    <div className="min-h-screen flex flex-col pb-14 md:pb-0 bg-[var(--latar)] text-[var(--dakwat)]">
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[var(--latar)]/90">
        <div
          className={`${maxWidthClass} mx-auto w-full px-4 sm:px-6 h-14 flex items-center justify-between gap-3`}
        >
          <Butang
            teks="Kembali"
            tekan={kembali}
            ikon={<ArrowLeft className="w-4 h-4" strokeWidth={2.25} />}
            penuh={false}
            className="min-h-[42px] px-3.5 text-[14px]"
          />

          {tajukBar && (
            <span className="flex-1 text-center font-display text-[14px] sm:text-[15px] font-semibold text-[var(--pudar)] truncate">
              {tajukBar}
            </span>
          )}

          <div className="flex items-center justify-end shrink-0 min-w-[42px]">
            {saiz && <ButangSaiz s={saiz} />}
          </div>
        </div>
        <div
          className="w-full relative overflow-hidden"
          style={{
            height: maju !== undefined ? '4px' : '1px',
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

      <main className={`flex-1 w-full ${maxWidthClass} mx-auto`}>{children}</main>

      {bawah && (
        <div className="sticky bottom-14 md:bottom-0 z-30 w-full backdrop-blur-md bg-[var(--kad)]/92 border-t border-[var(--garis)]">
          <div className={`${maxWidthClass} mx-auto w-full`}>{bawah}</div>
        </div>
      )}
    </div>
  );
}

export function ButangSaiz({ s }: { s: Simpanan }) {
  return (
    <div className="inline-flex items-center p-1 rounded-[5px] bg-[var(--lembut)] border border-[var(--garis)] gap-1">
      <button
        type="button"
        onClick={() => s.ubahSaiz(-1)}
        disabled={!s.bolehKecil}
        aria-label="Kecilkan tulisan"
        className="font-display min-w-[46px] min-h-[40px] px-3 rounded-[4px] text-[15px] font-semibold whitespace-nowrap shrink-0 bg-[var(--kad)] text-[var(--dakwat)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-opacity rx-focus-ring"
      >
        A−
      </button>
      <button
        type="button"
        onClick={() => s.ubahSaiz(1)}
        disabled={!s.bolehBesar}
        aria-label="Besarkan tulisan"
        className="font-display min-w-[46px] min-h-[40px] px-3 rounded-[4px] text-[15px] font-semibold whitespace-nowrap shrink-0 bg-[var(--kad)] text-[var(--dakwat)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-opacity rx-focus-ring"
      >
        A+
      </button>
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
    <p className="w-full bg-[var(--lembut)] text-[var(--dakwat)] border border-[var(--garis)] rounded-[8px] px-4 py-3 text-[16px] sm:text-[17px] leading-relaxed">
      Rakaman doa ini menyebut lafaz pagi. Untuk petang, ikut tulisan di atas.
    </p>
  );
}

export function DuaButang({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">{children}</div>;
}

export function BarAudio({ p, s }: { p: Pemain; s: Simpanan }) {
  if (p.ralat) {
    return (
      <div className="w-full px-4 py-3.5 text-[16px] leading-relaxed text-[var(--ralat)] font-medium">
        Rakaman tidak dapat dimainkan. Cuba tekan Dengar sekali lagi.
      </div>
    );
  }
  if (p.idSemasa === null) return null;

  return (
    <div className="w-full px-4 py-3">
      <DuaButang>
        <Butang
          teks="Berhenti"
          tekan={() => p.henti()}
          ikon={<Square className="w-4 h-4 fill-current" />}
          className="w-full min-h-[48px]"
        />
        <ButangKelajuan p={p} s={s} className="w-full min-h-[48px]" />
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
      teks={s.perlahan ? 'Kelajuan: Perlahan' : 'Kelajuan: Biasa'}
      tekan={() => {
        s.tetapkanPerlahan(!s.perlahan);
        p.kemasKiniKelajuan();
      }}
      ikon={<Gauge className="w-5 h-5" strokeWidth={1.9} />}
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
          <Square className="w-4 h-4 fill-current" />
        ) : (
          <Volume2 className="w-5 h-5" strokeWidth={2} />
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
      className={`w-full rounded-[8px] overflow-hidden bg-[var(--kad)] ${className}`}
      style={{
        border: `${tebal}px solid ${sempadan}`,
        boxShadow: 'var(--rx-shadow-card)',
      }}
    >
      {children}
    </div>
  );
}

export function Petak({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="w-10 h-10 rounded-[4px] flex items-center justify-center shrink-0"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--utama) 14%, transparent)',
        color: 'var(--utama)',
      }}
    >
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
      className={`w-full min-h-[68px] px-4 py-3 flex items-center gap-3.5 text-left ${className}`}
    >
      {ikon && <Petak>{ikon}</Petak>}
      {kiri}
      <div className="flex-1 min-w-0">
        <div className="font-display text-[17px] leading-snug font-semibold text-[var(--dakwat)]">
          {teks}
        </div>
        {nota && (
          <div className="text-[15px] leading-relaxed text-[var(--pudar)] mt-0.5">{nota}</div>
        )}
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
      className="w-full text-left cursor-pointer hover:bg-black/[0.025] dark:hover:bg-white/[0.03] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--utama)]"
    >
      <IsiBaris
        teks={teks}
        nota={nota}
        ikon={ikon}
        kiri={kiri}
        kanan={<ChevronRight className="w-5 h-5 shrink-0 text-[var(--pudar)]" strokeWidth={2.25} />}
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
      className="w-full text-left cursor-pointer hover:bg-black/[0.025] dark:hover:bg-white/[0.03] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--utama)]"
    >
      <IsiBaris
        teks={teks}
        nota={hidup ? 'Hidup' : 'Padam'}
        ikon={ikon}
        kanan={
          <span
            aria-hidden="true"
            className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-150"
            style={{
              backgroundColor: hidup ? 'var(--utama)' : 'var(--lembut)',
              borderColor: hidup ? 'var(--utama)' : 'var(--garis)',
            }}
          >
            <span
              className="inline-block h-5 w-5 rounded-full transition-transform duration-150"
              style={{
                backgroundColor: hidup ? 'var(--atas-utama)' : 'var(--pudar)',
                transform: hidup ? 'translateX(22px)' : 'translateX(3px)',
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
      className="w-full text-left cursor-pointer transition-colors duration-150 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--utama)]"
      style={{
        backgroundColor: dipilih ? 'var(--lembut)' : 'var(--kad)',
      }}
    >
      <IsiBaris
        teks={teks}
        kanan={
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
            style={{
              borderColor: dipilih ? 'var(--utama)' : 'var(--pudar)',
            }}
          >
            {dipilih && (
              <span
                className="w-2.5 h-2.5 rounded-full"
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
    <Kad sempadan="var(--aktif)" tebal={2}>
      <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="font-display text-[17px] font-bold text-[var(--dakwat)]">
            Ada versi baharu: {k.versi}
          </div>
          <p className="text-[15px] leading-relaxed text-[var(--pudar)]">
            Tekan Muat turun. Apabila siap, buka fail itu dan tekan Kemas kini. Doa kegemaran dan
            kemajuan tidak hilang.
          </p>
        </div>
        <a
          href={k.pautan}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            backgroundColor: 'var(--utama)',
            color: 'var(--atas-utama)',
          }}
          className="font-display min-h-[46px] rounded-[4px] px-5 py-2.5 inline-flex items-center justify-center text-[15px] font-semibold whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 rx-focus-ring"
        >
          Muat turun
        </a>
      </div>
    </Kad>
  );
}
