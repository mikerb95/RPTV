"use client";

import { useActionState, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { CircleCheck, KeyRound, LockKeyholeOpen, UserCog, UserPlus, WandSparkles } from "lucide-react";
import { Tabla, type FilaTabla } from "@/components/panel/ui/Tabla";
import { Insignia, type Tono } from "@/components/panel/ui/Insignia";
import { Dialogo } from "@/components/panel/ui/Dialogo";
import { Campo, controlClass } from "@/components/panel/ui/Campo";
import { ROLES } from "@/lib/auth/roles";
import type { Rol } from "@/lib/auth/guard";
import { crearCuenta, desbloquearCuenta, editarCuenta, restablecerClave, type EstadoCuenta } from "../acciones";
import type { FilaUsuario, OpcionEmpleado } from "../_datos";

const TONO_ROL: Record<Rol, Tono> = { admin: "acento", talento_humano: "uso", produccion: "disponible", empleado: "inactivo" };
const MIN_CLAVE = 12;

function generarClave() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint32Array(16));
  return Array.from(bytes, (b) => abc[b % abc.length]).join("");
}

function Mensaje({ estado, ok }: { estado: EstadoCuenta; ok: string }) {
  const t = useTranslations("panel.configuracion.usuarios.errores");
  return (
    <p aria-live="polite" className="min-h-5 text-[13px]">
      {estado.ok && (
        <span className="inline-flex items-center gap-1.5 text-estado-disponible">
          <CircleCheck aria-hidden size={15} />
          {ok}
        </span>
      )}
      {estado.error && <span className="font-medium text-estado-critico">{t(estado.error, { min: MIN_CLAVE })}</span>}
    </p>
  );
}

function CampoClave({ id, etiqueta, invalido }: { id: string; etiqueta: string; invalido?: boolean }) {
  const t = useTranslations("panel.configuracion.usuarios");
  const [valor, setValor] = useState("");
  return (
    <Campo id={id} etiqueta={etiqueta} ayuda={t("claveAyuda", { min: MIN_CLAVE })}>
      <div className="flex gap-2">
        <input
          id={id}
          name="password"
          type="text"
          autoComplete="new-password"
          spellCheck={false}
          required
          minLength={MIN_CLAVE}
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          aria-invalid={invalido || undefined}
          aria-describedby={`${id}-ayuda`}
          className={`${controlClass} font-mono`}
        />
        <button
          type="button"
          onClick={() => setValor(generarClave())}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-line-strong px-3 text-[13px] font-semibold hover:border-ink"
        >
          <WandSparkles aria-hidden size={15} />
          {t("generar")}
        </button>
      </div>
    </Campo>
  );
}

function SelectorEmpleado({ id, valor, empleados }: { id: string; valor: string | null | undefined; empleados: OpcionEmpleado[] }) {
  const t = useTranslations("panel.configuracion.usuarios");
  if (empleados.length === 0) {
    return (
      <Campo id={id} etiqueta={t("empleado")} ayuda={t("empleadoSinFichas")}>
        <input id={id} name="empleadoId" defaultValue={valor ?? ""} aria-describedby={`${id}-ayuda`} className={`${controlClass} font-mono text-[13px]`} />
      </Campo>
    );
  }
  return (
    <Campo id={id} etiqueta={t("empleado")} ayuda={t("empleadoAyuda")}>
      <select id={id} name="empleadoId" defaultValue={valor ?? ""} aria-describedby={`${id}-ayuda`} className={controlClass}>
        <option value="">{t("sinVinculo")}</option>
        {/* Ficha vinculada que ya no está en la lista (inactiva o borrada): se conserva para no perder el vínculo al guardar. */}
        {valor && !empleados.some((e) => e.id === valor) && <option value={valor}>{t("fichaInactiva")}</option>}
        {empleados.map((e) => (
          <option key={e.id} value={e.id}>
            {e.nombre} · {e.documento}
          </option>
        ))}
      </select>
    </Campo>
  );
}

function FormCrear({ empleados }: { empleados: OpcionEmpleado[] }) {
  const t = useTranslations("panel.configuracion.usuarios");
  const tr = useTranslations("panel.roles");
  const [estado, enviar, pendiente] = useActionState<EstadoCuenta, FormData>(crearCuenta, {});
  const err = (c: string) => estado.campos?.includes(c) || undefined;
  const v = estado.valores;
  return (
    <form action={enviar} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="nu-nombre" etiqueta={t("nombre")}>
          <input id="nu-nombre" name="name" required autoComplete="off" defaultValue={v?.name} aria-invalid={err("name")} className={controlClass} />
        </Campo>
        <Campo id="nu-email" etiqueta={t("correo")}>
          <input id="nu-email" name="email" type="email" required autoComplete="off" spellCheck={false} defaultValue={v?.email} aria-invalid={err("email")} className={controlClass} />
        </Campo>
      </div>
      <Campo id="nu-rol" etiqueta={t("rol")} ayuda={t("rolAyuda")}>
        <select key={v?.rol} id="nu-rol" name="rol" defaultValue={v?.rol || "empleado"} aria-describedby="nu-rol-ayuda" className={controlClass}>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {tr(r)}
            </option>
          ))}
        </select>
      </Campo>
      <CampoClave id="nu-clave" etiqueta={t("claveTemporal")} invalido={err("password")} />
      <SelectorEmpleado key={v?.empleadoId} id="nu-empleado" valor={v?.empleadoId} empleados={empleados} />
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <button type="submit" disabled={pendiente} className="h-10 rounded-xs bg-accion px-5 text-[14px] font-semibold text-on-accion hover:bg-accion-hover disabled:opacity-60">
          {pendiente ? t("guardando") : t("crear")}
        </button>
        <Mensaje estado={estado} ok={t("creada")} />
      </div>
    </form>
  );
}

/** Aviso de cuenta bloqueada por intentos fallidos, con el botón para quitar el bloqueo. */
function Desbloqueo({ u }: { u: FilaUsuario }) {
  const t = useTranslations("panel.configuracion.usuarios");
  const f = useFormatter();
  const [estado, enviar, pendiente] = useActionState<EstadoCuenta, FormData>(desbloquearCuenta, {});
  if (!u.bloqueadoHasta) return null;
  if (estado.ok) {
    return (
      <p role="status" className="inline-flex items-center gap-1.5 rounded-sm bg-estado-disponible-fondo px-3 py-2 text-[13px] text-estado-disponible">
        <CircleCheck aria-hidden size={15} />
        {t("desbloqueada")}
      </p>
    );
  }
  return (
    <form action={enviar} className="flex flex-wrap items-center gap-3 rounded-sm bg-estado-critico-fondo px-3 py-2.5">
      <input type="hidden" name="id" value={u.id} />
      <p className="min-w-0 flex-1 text-[13px] text-estado-critico">
        {t("bloqueoTexto", { hora: f.dateTime(u.bloqueadoHasta, { timeStyle: "short" }) })}
      </p>
      <button
        type="submit"
        disabled={pendiente}
        className="inline-flex h-9 items-center gap-1.5 rounded-xs border border-line-strong bg-surface px-3 text-[13px] font-semibold hover:border-ink disabled:opacity-60"
      >
        <LockKeyholeOpen aria-hidden size={15} />
        {pendiente ? t("guardando") : t("desbloquear")}
      </button>
      {estado.error && (
        <p aria-live="polite" className="w-full text-[13px] font-medium text-estado-critico">
          {t(`errores.${estado.error}`, { min: MIN_CLAVE })}
        </p>
      )}
    </form>
  );
}

function FormEditar({ u, esYo, empleados }: { u: FilaUsuario; esYo: boolean; empleados: OpcionEmpleado[] }) {
  const t = useTranslations("panel.configuracion.usuarios");
  const tr = useTranslations("panel.roles");
  const [estado, enviar, pendiente] = useActionState<EstadoCuenta, FormData>(editarCuenta, {});
  const [estadoClave, enviarClave, pendienteClave] = useActionState<EstadoCuenta, FormData>(restablecerClave, {});
  const err = (c: string) => estado.campos?.includes(c) || undefined;
  // Tras un error se conserva lo que se escribió; si no, los datos actuales de la cuenta.
  const v = estado.error ? estado.valores : undefined;
  return (
    <div className="flex flex-col gap-6">
      <Desbloqueo u={u} />
      <form action={enviar} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={u.id} />
        {esYo && <p className="rounded-sm bg-estado-alerta-fondo px-3 py-2 text-[13px] text-estado-alerta">{t("aviso.propio")}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="eu-nombre" etiqueta={t("nombre")}>
            <input key={v?.name} id="eu-nombre" name="name" required autoComplete="off" defaultValue={v?.name ?? u.name} aria-invalid={err("name")} className={controlClass} />
          </Campo>
          <Campo id="eu-email" etiqueta={t("correo")} ayuda={t("correoAyuda")}>
            <input
              key={v?.email}
              id="eu-email"
              name="email"
              type="email"
              required
              autoComplete="off"
              spellCheck={false}
              defaultValue={v?.email ?? u.email}
              aria-invalid={err("email")}
              aria-describedby="eu-email-ayuda"
              className={controlClass}
            />
          </Campo>
          <Campo id="eu-rol" etiqueta={t("rol")}>
            <select id="eu-rol" name="rol" defaultValue={u.rol} className={controlClass}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {tr(r)}
                </option>
              ))}
            </select>
          </Campo>
          <Campo id="eu-activo" etiqueta={t("estado")}>
            <select id="eu-activo" name="activo" defaultValue={u.activo ? "si" : "no"} className={controlClass}>
              <option value="si">{t("activa")}</option>
              <option value="no">{t("inactiva")}</option>
            </select>
          </Campo>
        </div>
        <SelectorEmpleado id="eu-empleado" valor={u.empleadoId} empleados={empleados} />
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pendiente} className="h-10 rounded-xs bg-accion px-5 text-[14px] font-semibold text-on-accion hover:bg-accion-hover disabled:opacity-60">
            {pendiente ? t("guardando") : t("guardar")}
          </button>
          <Mensaje estado={estado} ok={t("guardado")} />
        </div>
      </form>

      <form action={enviarClave} className="flex flex-col gap-4 rounded-md border border-line p-4">
        <input type="hidden" name="id" value={u.id} />
        <div>
          <h3 className="flex items-center gap-2 text-[15px] font-semibold">
            <KeyRound aria-hidden size={16} className="text-destacado" />
            {t("restablecer")}
          </h3>
          <p className="mt-1 text-[13px] text-ink-muted">{t("restablecerTexto")}</p>
        </div>
        <CampoClave id="eu-clave" etiqueta={t("claveNueva")} invalido={estadoClave.campos?.includes("password")} />
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pendienteClave} className="h-10 rounded-xs border border-line-strong px-4 text-[14px] font-semibold hover:border-ink disabled:opacity-60">
            {pendienteClave ? t("guardando") : t("asignarClave")}
          </button>
          <Mensaje estado={estadoClave} ok={t("claveAsignada")} />
        </div>
      </form>
    </div>
  );
}

/** Gestión de cuentas: lista con rol y estado, alta de cuentas y edición (rol, estado, vínculo, contraseña). */
export function UsuariosAdmin({ usuarios, yoId, empleados }: { usuarios: FilaUsuario[]; yoId: string; empleados: OpcionEmpleado[] }) {
  const t = useTranslations("panel.configuracion.usuarios");
  const tr = useTranslations("panel.roles");
  const f = useFormatter();
  const [creando, setCreando] = useState(false);
  const [editando, setEditando] = useState<FilaUsuario | null>(null);
  const nombresEmpleado = new Map(empleados.map((e) => [e.id, e.nombre]));

  const filas: FilaTabla[] = usuarios.map((u) => ({
    id: u.id,
    orden: { nombre: u.name, rol: ROLES.indexOf(u.rol), estado: u.activo ? 0 : 1, acceso: u.ultimoAcceso?.getTime() ?? null },
    celdas: {
      nombre: (
        <div className="min-w-[180px]">
          <p className="font-semibold">
            {u.name}
            {u.id === yoId && <span className="ml-2 text-[12px] font-normal text-ink-muted">({t("tu")})</span>}
          </p>
          <p className="truncate text-[13px] text-ink-muted">{u.email}</p>
        </div>
      ),
      rol: <Insignia tono={TONO_ROL[u.rol]}>{tr(u.rol)}</Insignia>,
      estado: (
        <div className="flex flex-wrap gap-1.5">
          {u.activo ? <Insignia tono="disponible">{t("activa")}</Insignia> : <Insignia tono="critico">{t("inactiva")}</Insignia>}
          {u.bloqueadoHasta && <Insignia tono="critico">{t("bloqueada")}</Insignia>}
          {u.debeCambiarClave && <Insignia tono="alerta">{t("claveTemporalPendiente")}</Insignia>}
        </div>
      ),
      empleado: u.empleadoId ? (
        <span className="text-[13px]">{nombresEmpleado.get(u.empleadoId) ?? t("vinculada")}</span>
      ) : (
        <span className="text-[13px] text-ink-muted">{t("sinVinculo")}</span>
      ),
      acceso: u.ultimoAcceso ? (
        <time dateTime={u.ultimoAcceso.toISOString()} className="whitespace-nowrap text-[13px] text-ink-muted">
          {f.dateTime(u.ultimoAcceso, { dateStyle: "medium", timeStyle: "short" })}
        </time>
      ) : (
        <span className="text-[13px] text-ink-muted">{t("nunca")}</span>
      ),
      acciones: (
        <button
          type="button"
          onClick={() => setEditando(u)}
          className="inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-[13px] font-semibold text-enlace hover:bg-surface-raised"
        >
          <UserCog aria-hidden size={15} />
          {t("editar")}
          <span className="sr-only">{u.name}</span>
        </button>
      ),
    },
  }));

  return (
    <section aria-labelledby="cfg-usuarios">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="cfg-usuarios" className="text-[19px] font-semibold">
            {t("titulo")}
          </h2>
          <p className="mt-0.5 text-[14px] text-ink-muted">{t("texto")}</p>
        </div>
        <button
          type="button"
          onClick={() => setCreando(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xs bg-accion px-4 text-[14px] font-semibold text-on-accion hover:bg-accion-hover"
        >
          <UserPlus aria-hidden size={16} />
          {t("nueva")}
        </button>
      </div>

      <Tabla
        titulo={t("titulo")}
        porPagina={20}
        columnas={[
          { clave: "nombre", titulo: t("col.nombre"), ordenable: true },
          { clave: "rol", titulo: t("col.rol"), ordenable: true },
          { clave: "estado", titulo: t("col.estado"), ordenable: true, ocultaEnMovil: true },
          { clave: "empleado", titulo: t("col.empleado"), ocultaEnMovil: true },
          { clave: "acceso", titulo: t("col.acceso"), ordenable: true, ocultaEnMovil: true },
          { clave: "acciones", titulo: t("col.acciones"), tituloOculto: true, alinear: "derecha" },
        ]}
        filas={filas}
      />

      <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {ROLES.map((r) => (
          <div key={r} className="rounded-md border border-line bg-surface-raised p-4">
            <Insignia tono={TONO_ROL[r]}>{tr(r)}</Insignia>
            <p className="mt-2 text-[13px] leading-snug text-ink-muted">{t(`permisos.${r}`)}</p>
          </div>
        ))}
      </div>

      <Dialogo abierto={creando} onCerrar={() => setCreando(false)} titulo={t("nueva")} descripcion={t("nuevaTexto")}>
        <FormCrear empleados={empleados} />
      </Dialogo>
      <Dialogo abierto={editando !== null} onCerrar={() => setEditando(null)} titulo={editando?.name ?? ""} descripcion={editando?.email}>
        {editando && <FormEditar key={editando.id} u={editando} esYo={editando.id === yoId} empleados={empleados} />}
      </Dialogo>
    </section>
  );
}
