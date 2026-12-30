/** Ikon kartun kategori: fail vektor di public/ikon, satu bagi setiap id KATEGORI. */
export function IkonKategori({ id, className = 'w-16 h-16' }: { id: string; className?: string }) {
  return (
    <img
      src={`/ikon/${id}.svg`}
      alt=""
      draggable={false}
      className={`shrink-0 select-none ${className}`}
    />
  );
}
