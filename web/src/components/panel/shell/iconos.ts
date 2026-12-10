import {
  CalendarClock,
  ChartColumn,
  Clock,
  FileUp,
  FingerprintPattern,
  Inbox,
  LayoutDashboard,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { IconoMenu } from "@/lib/auth/roles";

/** Icono de cada entrada del menú. Módulo neutro: lo usan el menú (cliente) y el inicio (servidor). */
export const ICONOS: Record<IconoMenu, LucideIcon> = {
  inicio: LayoutDashboard,
  asistencia: Clock,
  marcar: FingerprintPattern,
  importar: FileUp,
  empleados: Users,
  novedades: CalendarClock,
  reportes: ChartColumn,
  solicitudes: Inbox,
  configuracion: Settings,
};
