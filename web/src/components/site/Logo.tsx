import Image from "next/image";

/** Logo oficial: negativo en tema oscuro, positivo en claro (cambio por CSS, sin parpadeo). */
export function Logo({ height = 44, className = "", priority = false }: { height?: number; className?: string; priority?: boolean }) {
  const width = Math.round((height * 405) / 355);
  return (
    <span className={`inline-block ${className}`} style={{ height, width }}>
      <Image src="/brand/rptv-logo-negativo.png" alt="Rafael Poveda Televisión" width={width} height={height} priority={priority} className="logo-oscuro h-full w-auto" />
      <Image src="/brand/rptv-logo-positivo.png" alt="Rafael Poveda Televisión" width={width} height={height} priority={priority} className="logo-claro h-full w-auto" />
    </span>
  );
}
