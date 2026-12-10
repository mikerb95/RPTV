import { Aperture, Camera, Clapperboard, Drone, Film, Lightbulb, Megaphone, Mic, Monitor, Move, Newspaper, Radio, Warehouse, type LucideProps } from "lucide-react";

const ICONOS = {
  aperture: Aperture,
  camera: Camera,
  clapperboard: Clapperboard,
  drone: Drone,
  film: Film,
  lightbulb: Lightbulb,
  megaphone: Megaphone,
  mic: Mic,
  monitor: Monitor,
  move: Move,
  newspaper: Newspaper,
  radio: Radio,
  warehouse: Warehouse,
} as const;

export type NombreIcono = keyof typeof ICONOS;

/** Ícono Lucide de la identidad: 24 px, trazo 1,75, decorativo. */
export function Icono({ name, ...rest }: { name: NombreIcono } & LucideProps) {
  const Cmp = ICONOS[name];
  return <Cmp aria-hidden size={24} strokeWidth={1.75} {...rest} />;
}
