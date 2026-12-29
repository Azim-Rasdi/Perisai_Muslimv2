import React from 'react';

interface IkonProps {
  className?: string;
}

const S = '#2C2F3A';

export function IkonPagi({ className = 'w-11 h-11' }: IkonProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="18" fill="#B8ECE6" opacity="0.88" />
      <path d="M24 10V17M20 14L24 10L28 14" stroke="#009E9E" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 33C13 26.9 17.9 22 24 22C30.1 22 35 26.9 35 33H13Z" fill="#FFD15C" stroke={S} strokeWidth="2" strokeLinejoin="round" />
      <path d="M9 33H39" stroke={S} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M16 20L17.5 21.8M32 20L30.5 21.8M11 26.5L13.2 27.3M37 26.5L34.8 27.3" stroke={S} strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M9.5 23.5H17C18.1 23.5 19 22.6 19 21.5C19 20.4 18.1 19.5 17 19.5C16.8 18 15.5 17 14 17C12.4 17 11.1 18.2 11 19.8C9.8 19.9 8.8 20.8 8.8 22C8.8 22.8 9.1 23.5 9.5 23.5Z"
        fill="#FFFDF7"
        stroke={S}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M30.5 23H38.5C39.6 23 40.5 22.1 40.5 21C40.5 19.9 39.6 19 38.5 19C38.2 17.4 36.8 16.3 35.1 16.3C33.4 16.3 32 17.5 31.8 19.2C30.6 19.3 29.7 20.2 29.7 21.4C29.7 22.3 30 23 30.5 23Z"
        fill="#FFFDF7"
        stroke={S}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IkonPetang({ className = 'w-11 h-11' }: IkonProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path d="M8 33C8 24.2 15.2 17 24 17C32.8 17 40 24.2 40 33" fill="#FCE0DD" opacity="0.88" />
      <path d="M12 33C12 26.4 17.4 21 24 21C30.6 21 36 26.4 36 33" fill="#F9C0BA" opacity="0.92" />
      <path d="M15 33C15 28 19 24 24 24C29 24 33 28 33 33H15Z" fill="#F26B6B" stroke={S} strokeWidth="2.1" strokeLinejoin="round" />
      <path
        d="M7 34C9 32.5 11 35.5 13 34C15 32.5 17 35.5 19 34C21 32.5 23 35.5 25 34C27 32.5 29 35.5 31 34C33 32.5 35 35.5 37 34C39 32.5 40.5 34 41.5 34"
        stroke={S}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M21 38.5H27" stroke={S} strokeWidth="2" strokeLinecap="round" />
      <path d="M31 14L33.5 16L36 13" stroke={S} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IkonMalam({ className = 'w-11 h-11' }: IkonProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#C9D3FF" opacity="0.85" />
      <path
        d="M27.5 14C22.3 14.5 18.2 18.9 18.2 24.2C18.2 29.8 22.8 34.4 28.4 34.4C31.3 34.4 33.9 33.2 35.7 31.2C34.4 31.6 33 31.8 31.6 31.5C26.7 30.6 23.5 25.9 24.4 21C24.9 18.2 26.1 15.8 27.5 14Z"
        fill="#FFD15C"
        stroke={S}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M13 17L14 19.2L16.2 20L14 20.8L13 23L12 20.8L9.8 20L12 19.2L13 17Z" fill="#FFFDF7" stroke={S} strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="34" cy="15" r="2" fill="#FFFDF7" stroke={S} strokeWidth="1.5" />
      <path
        d="M11 33.5H22.5C24 33.5 25.2 32.3 25.2 30.8C25.2 29.3 24 28.1 22.5 28.1C22.1 26.1 20.3 24.7 18.2 24.7C15.9 24.7 14 26.4 13.8 28.6C12.2 28.8 11 30.1 11 31.7C11 32.4 11 33 11 33.5Z"
        fill="#FFFDF7"
        stroke={S}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const IKON_KATEGORI_MAP: Record<string, React.ReactNode> = {
  'pagi-petang': (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#D5F3EF" opacity="0.9" />
      <path d="M24 9V39" stroke={S} strokeWidth="2" strokeLinecap="round" />
      <path d="M24 12C17.4 12 12 17.4 12 24C12 30.6 17.4 36 24 36V12Z" fill="#FFD15C" stroke={S} strokeWidth="2" strokeLinejoin="round" />
      <path d="M24 12C30.6 12 36 17.4 36 24C36 30.6 30.6 36 24 36V12Z" fill="#5D7CF9" stroke={S} strokeWidth="2" strokeLinejoin="round" />
      <path d="M30 18.5C28.2 19.2 27 21 27 23.1C27 25.8 29.2 28 31.9 28C32.4 28 32.9 27.9 33.4 27.7C31.7 27 30.5 25.3 30.5 23.3C30.5 21.4 31.5 19.8 33 19C32.1 18.5 31 18.2 30 18.5Z" fill="#FFFDF7" />
      <circle cx="18" cy="24" r="3" fill="#FFFDF7" stroke={S} strokeWidth="1.6" />
    </svg>
  ),
  solat: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#CDEFD9" opacity="0.9" />
      <rect x="13" y="13" width="18" height="24" rx="2.5" fill="#4BAE78" stroke={S} strokeWidth="2" />
      <rect x="16.5" y="17" width="11" height="16" rx="1.5" fill="#FFFDF7" stroke={S} strokeWidth="1.6" />
      <path d="M16 10V13M22 10V13M28 10V13M16 37V40M22 37V40M28 37V40" stroke={S} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="33" cy="17" r="7.5" fill="#FFFDF7" stroke={S} strokeWidth="2" />
      <path d="M33 13.5V17L35.5 18.5" stroke="#F26B6B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  'memuji-allah': (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#FFE8B0" opacity="0.9" />
      <rect x="14" y="14" width="20" height="20" rx="2" fill="#FFD15C" stroke={S} strokeWidth="2" />
      <rect x="14" y="14" width="20" height="20" rx="2" transform="rotate(45 24 24)" fill="#FFD15C" stroke={S} strokeWidth="2" />
      <circle cx="24" cy="24" r="7" fill="#FFFDF7" stroke={S} strokeWidth="1.8" />
      <path d="M24 20.5L25.2 22.8L27.7 23.2L25.9 25L26.3 27.5L24 26.3L21.7 27.5L22.1 25L20.3 23.2L22.8 22.8L24 20.5Z" fill="#00A6A6" stroke={S} strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  ),
  'haji-umrah': (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#FFE7BA" opacity="0.9" />
      <rect x="13" y="15" width="22" height="22" rx="2" fill="#2E3440" stroke={S} strokeWidth="2" />
      <rect x="13" y="19.5" width="22" height="4" fill="#FFD15C" stroke={S} strokeWidth="1.6" />
      <rect x="21" y="27.5" width="6" height="9.5" rx="1" fill="#FFD15C" stroke={S} strokeWidth="1.6" />
      <circle cx="34" cy="14" r="5" fill="#88D8D0" stroke={S} strokeWidth="1.8" />
      <path d="M34 11.5V16.5M31.5 14H36.5" stroke="#FFFDF7" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  perjalanan: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#C7E3FF" opacity="0.92" />
      <path
        d="M36.5 14.5C35.2 13.2 32.8 14 30.2 16.5L25.5 21.2L14 17.8L11.8 20L20.5 25.2L16.5 29.2L13 28.5L11.2 30.3L15.7 32.3L17.7 36.8L19.5 35L18.8 31.5L22.8 27.5L28 36.2L30.2 34L26.8 22.5L31.5 17.8C34 15.2 37.8 15.8 36.5 14.5Z"
        fill="#FFFDF7"
        stroke={S}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M26 22L31.5 16.5" stroke="#3A86FF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  ),
  'suka-duka': (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#D5ECFF" opacity="0.9" />
      <circle cx="20" cy="18" r="6.5" fill="#FFD15C" stroke={S} strokeWidth="2" />
      <path
        d="M15 30H31.5C34 30 36 28 36 25.5C36 23 34 21 31.5 21C30.8 18 28.1 15.8 25 15.8C21.6 15.8 18.8 18.3 18.3 21.6C15.9 21.9 14 23.9 14 26.3C14 27.9 14.4 29.1 15 30Z"
        fill="#FFFDF7"
        stroke={S}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M19 34L17.5 37M25 34L23.5 37M31 34L29.5 37" stroke="#3A86FF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  ),
  alam: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#CBEFDB" opacity="0.92" />
      <path d="M9 33L18.5 16L27.5 33H9Z" fill="#A98467" stroke={S} strokeWidth="2" strokeLinejoin="round" />
      <path d="M21.5 33L29.5 20L38.5 33H21.5Z" fill="#8C6A52" stroke={S} strokeWidth="2" strokeLinejoin="round" />
      <path d="M15.4 21.5L18.5 16L21.5 21.5L19.5 20.5L18.5 21.8L17.4 20.5L15.4 21.5Z" fill="#FFFDF7" />
      <path d="M12 36H36" stroke="#5DB7DE" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  ),
  adab: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#FFE6C7" opacity="0.92" />
      <path
        d="M11 23L16 17H22L27 21.5C28 22.4 28 24 27 24.9C26.1 25.7 24.7 25.7 23.8 24.9L21 22.5L16.5 27L23.5 33.5C24.8 34.7 26.8 34.6 28 33.3L36.5 24.5L31.5 17H25.5"
        fill="#FFD1A3"
        stroke={S}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="34" cy="14" r="4.5" fill="#70C994" stroke={S} strokeWidth="1.8" />
      <path d="M32.2 14L33.5 15.3L36 12.8" stroke="#FFFDF7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  'rumah-keluarga': (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#FCE1DC" opacity="0.9" />
      <path d="M13 23V36H35V23" fill="#FFFDF7" stroke={S} strokeWidth="2" strokeLinejoin="round" />
      <path d="M10 24L24 12L38 24H10Z" fill="#F26B6B" stroke={S} strokeWidth="2" strokeLinejoin="round" />
      <rect x="21" y="27" width="6" height="9" rx="1" fill="#68C8C6" stroke={S} strokeWidth="1.8" />
      <rect x="16" y="27" width="3" height="3" fill="#FFD15C" stroke={S} strokeWidth="1.4" />
      <rect x="29" y="27" width="3" height="3" fill="#FFD15C" stroke={S} strokeWidth="1.4" />
    </svg>
  ),
  makanan: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#FFE6BD" opacity="0.92" />
      <path d="M11 24H37C37 31.2 31.2 37 24 37C16.8 37 11 31.2 11 24Z" fill="#FFFDF7" stroke={S} strokeWidth="2" strokeLinejoin="round" />
      <path d="M13 24C14 19 18 16 24 16C30 16 34 19 35 24" fill="#F4A261" stroke={S} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="20" cy="20" r="2.2" fill="#52B788" stroke={S} strokeWidth="1.4" />
      <circle cx="27" cy="20.5" r="2.2" fill="#F26B6B" stroke={S} strokeWidth="1.4" />
      <path d="M17 37H31" stroke={S} strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  'sakit-kematian': (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#FFE599" opacity="0.92" />
      <circle cx="11" cy="14" r="1.8" fill="#F26B6B" />
      <circle cx="37" cy="13" r="2.2" fill="#F4B400" />
      <circle cx="12" cy="34" r="1.8" fill="#F26B6B" />
      <path
        d="M24 35.5C24 35.5 13 28.5 13 20.8C13 17.2 15.8 14.5 19.2 14.5C21.4 14.5 23.2 15.7 24 17.3C24.8 15.7 26.6 14.5 28.8 14.5C32.2 14.5 35 17.2 35 20.8C35 28.5 24 35.5 24 35.5Z"
        fill="#F57E96"
        stroke={S}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M14 23.5H18.5L20.8 19L23.5 27.5L26 22L27.5 23.5H30.5" stroke={S} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="31" cy="23.5" r="1.8" fill={S} />
    </svg>
  ),
};

export function IkonKategori({ id, className = 'w-11 h-11' }: { id: string; className?: string }) {
  return (
    <div className={`shrink-0 flex items-center justify-center ${className}`}>
      {IKON_KATEGORI_MAP[id] ?? IKON_KATEGORI_MAP.solat}
    </div>
  );
}
