"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { clsx } from "clsx";
import { Check, FileSpreadsheet, Download, Upload } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import { CAMPOS, faltantes, formatoDe, normalizar, type Campo, type Mapeo } from "@/lib/asistencia/importar/columnas";
import { procesarFilas, erroresACsv, type CodigoError } from "@/lib/asistencia/importar/procesar";
import type { OrdenFecha } from "@/lib/asistencia/importar/fechas";
import type { Hoja } from "@/lib/asistencia/importar/leer";
import type { PayloadImportacion, RespuestaAccion } from "@/lib/asistencia/acciones";
import { Indicador, MarcoTabla, campo, campoEnLinea, etiqueta, td, tdNum, th, thNum } from "./ui";
import { fechaHoraInstante } from "./formato";

type Ficha = { id: string; nombre: string; documento: string; codigoReloj: string | null };
type Resolucion = { accion: "asociar"; empleadoId: string } | { accion: "crear"; nombre: string; documento: string } | { accion: "omitir" };
type Resultado = { importadas: number; duplicadas: number; omitidas: number; creados: number };
type Confirmar = (p: PayloadImportacion) => Promise<RespuestaAccion<Resultado & { importacionId: string }>>;

const PASOS = ["archivo", "columnas", "personas", "revisar"] as const;
const MAX_BYTES = 10 * 1024 * 1024;
const letra = (i: number) => (i < 26 ? String.fromCharCode(65 + i) : `${String.fromCharCode(64 + Math.floor(i / 26))}${String.fromCharCode(65 + (i % 26))}`);

export function Importador({ fichas, confirmar }: { fichas: Ficha[]; confirmar: Confirmar }) {
  const t = useTranslations("panel.asistencia.importar");
  const tc = useTranslations("panel.asistencia");
  const locale = useLocale();
  const [paso, setPaso] = useState(0);
  const [archivo, setArchivo] = useState<{ nombre: string; hash: string } | null>(null);
  const [hojas, setHojas] = useState<Hoja[]>([]);
  const [hojaIdx, setHojaIdx] = useState(0);
  const [encabezado, setEncabezado] = useState(0);
  const [mapeo, setMapeo] = useState<Mapeo>({});
  const [reconocido, setReconocido] = useState(false);
  const [orden, setOrden] = useState<OrdenFecha>("dmy");
  const [resoluciones, setResoluciones] = useState<Record<string, Resolucion>>({});
  const [leyendo, setLeyendo] = useState(false);
  const [errorArchivo, setErrorArchivo] = useState<string | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [enviando, iniciar] = useTransition();
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const primeraVez = useRef(true);

  useEffect(() => {
    if (primeraVez.current) {
      primeraVez.current = false;
      return;
    }
    tituloRef.current?.focus();
  }, [paso, resultado]);

  const filas = useMemo(() => hojas[hojaIdx]?.filas ?? [], [hojas, hojaIdx]);
  const porCodigo = useMemo(() => new Map(fichas.filter((f) => f.codigoReloj).map((f) => [f.codigoReloj!, f])), [fichas]);
  const lectura = useMemo(() => (filas.length && faltantes(mapeo).length === 0 ? procesarFilas(filas, encabezado, mapeo, orden) : null), [filas, encabezado, mapeo, orden]);
  const desconocidas = useMemo(() => (lectura?.personas ?? []).filter((p) => !porCodigo.has(p.codigo)), [lectura, porCodigo]);

  async function elegirArchivo(f: File | undefined) {
    if (!f) return;
    setErrorArchivo(null);
    if (f.size > MAX_BYTES) return setErrorArchivo(t("archivo.muyGrande"));
    setLeyendo(true);
    try {
      const datos = await f.arrayBuffer();
      const { leerLibro, hashArchivo } = await import("@/lib/asistencia/importar/leer");
      const { detectarEncabezado } = await import("@/lib/asistencia/importar/columnas");
      const libro = leerLibro(datos);
      let idx = libro.findIndex((h) => detectarEncabezado(h.filas));
      const det = idx >= 0 ? detectarEncabezado(libro[idx].filas) : null;
      if (idx < 0) idx = 0;
      setHojas(libro);
      setHojaIdx(idx);
      setEncabezado(det?.fila ?? 0);
      setMapeo(det?.mapeo ?? {});
      setReconocido(Boolean(det && faltantes(det.mapeo).length === 0));
      setArchivo({ nombre: f.name, hash: await hashArchivo(datos) });
      setResoluciones({});
      setPaso(1);
    } catch {
      setErrorArchivo(t("archivo.errorLectura"));
    } finally {
      setLeyendo(false);
    }
  }

  // Sugerencia inicial para personas desconocidas: asociar si el nombre coincide con una ficha, si no crear.
  function siguientePaso() {
    if (paso !== 1 || !lectura) return setPaso((p) => p + 1);
    if (lectura.personas.every((x) => porCodigo.has(x.codigo))) return setPaso(3);
    setResoluciones((prev) => {
      const sig = { ...prev };
      for (const p of desconocidas) {
        if (sig[p.codigo]) continue;
        const igual = p.nombre ? fichas.find((f) => normalizar(f.nombre) === normalizar(p.nombre)) : undefined;
        sig[p.codigo] = igual ? { accion: "asociar", empleadoId: igual.id } : { accion: "crear", nombre: p.nombre ?? "", documento: "" };
      }
      return sig;
    });
    setPaso(2);
  }

  const resolucionValida = (r: Resolucion | undefined) =>
    !!r && (r.accion === "omitir" || (r.accion === "asociar" && !!r.empleadoId) || (r.accion === "crear" && r.nombre.trim().length >= 2 && r.documento.trim().length >= 3));
  const pendientes = desconocidas.filter((p) => !resolucionValida(resoluciones[p.codigo])).length;
  // Dos personas no pueden ir a la misma ficha ni crear dos fichas con el mismo documento.
  const destinos = desconocidas.flatMap((p) => {
    const r = resoluciones[p.codigo];
    return r?.accion === "asociar" && r.empleadoId ? [`a:${r.empleadoId}`] : r?.accion === "crear" && r.documento.trim() ? [`c:${r.documento.trim()}`] : [];
  });
  const repetidas = destinos.length !== new Set(destinos).size;
  const omitidas = lectura ? lectura.marcaciones.filter((m) => resoluciones[m.codigo]?.accion === "omitir").length : 0;

  const textoError = (c: CodigoError) => t(`erroresFila.${c}`);
  function descargarErrores() {
    if (!lectura) return;
    const csv = erroresACsv(lectura.errores, [t("revisar.fila"), t("revisar.error"), t("revisar.valor")], textoError);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `errores-${archivo?.nombre.replace(/\.[^.]+$/, "") ?? "importacion"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function enviar() {
    if (!lectura || !archivo) return;
    setErrorEnvio(null);
    const tipos = { entrada: 0, salida: 1, desconocido: 2 } as const;
    const res: PayloadImportacion["resoluciones"] = {};
    for (const p of desconocidas) {
      const r = resoluciones[p.codigo];
      if (r) res[p.codigo] = r.accion === "crear" ? { ...r, nombre: r.nombre.trim(), documento: r.documento.trim() } : r;
    }
    const payload: PayloadImportacion = {
      nombreArchivo: archivo.nombre,
      hash: archivo.hash,
      formato: lectura.formato,
      filasLeidas: lectura.filasLeidas,
      duplicadasArchivo: lectura.duplicadas,
      errores: lectura.errores.slice(0, 5000).map((e) => ({ fila: e.fila, mensaje: `${textoError(e.codigo)}: ${e.valor}`.slice(0, 300) })),
      marcaciones: lectura.marcaciones.map((m) => [m.codigo, m.instante, tipos[m.tipo], m.dispositivo]),
      resoluciones: res,
    };
    iniciar(async () => {
      try {
        const r = await confirmar(payload);
        if (r.ok && r.datos) setResultado(r.datos);
        else if (!r.ok) setErrorEnvio(tc(`errores.${r.error}` as "errores.inesperado"));
      } catch {
        setErrorEnvio(tc("errores.inesperado"));
      }
    });
  }

  function reiniciar() {
    setPaso(0);
    setArchivo(null);
    setHojas([]);
    setResultado(null);
    setResoluciones({});
    setErrorEnvio(null);
  }

  if (resultado) {
    return (
      <section aria-labelledby="imp-resultado" className="rounded-md border border-line bg-surface-raised p-6">
        <h2 id="imp-resultado" ref={tituloRef} tabIndex={-1} className="flex items-center gap-2 text-xl font-semibold text-ink">
          <Check aria-hidden className="size-5 text-estado-disponible" /> {t("resultado.titulo")}
        </h2>
        <p role="status" className="mt-2 text-[15px] text-ink-muted">
          {t("resultado.texto", resultado)}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={reiniciar} className={buttonClass("secundario")}>
            {t("resultado.otra")}
          </button>
          <Link href="/panel/asistencia" className={buttonClass("primario")}>
            {t("resultado.verTablero")}
          </Link>
        </div>
      </section>
    );
  }

  const columnas = (filas[encabezado] ?? []).map((c, i) => `${letra(i)}: ${String(c ?? "").slice(0, 30)}`);
  const anchoMax = Math.max(columnas.length, ...filas.slice(encabezado, encabezado + 6).map((f) => f.length));
  const falta = faltantes(mapeo);
  const puedeSeguir = paso === 0 ? false : paso === 1 ? falta.length === 0 && (lectura?.marcaciones.length ?? 0) > 0 : paso === 2 ? pendientes === 0 && !repetidas : true;

  return (
    <div>
      <ol className="mb-6 grid grid-cols-4 gap-1 text-[13px]" aria-label={t("titulo")}>
        {PASOS.map((p, i) => (
          <li key={p} aria-current={i === paso ? "step" : undefined} className="flex flex-col gap-1.5">
            <span aria-hidden className={clsx("h-1 rounded-full", i < paso ? "bg-estado-disponible" : i === paso ? "bg-accion" : "bg-line")} />
            <span className={clsx("font-medium", i === paso ? "text-ink" : "text-ink-muted")}>
              <span className="tabular-nums">{i + 1}.</span> {t(`pasos.${p}`)}
              {i < paso && <span className="sr-only"> ✓</span>}
            </span>
          </li>
        ))}
      </ol>

      <section aria-labelledby="imp-paso" className="rounded-md border border-line bg-surface-raised p-4 md:p-6">
        <h2 id="imp-paso" ref={tituloRef} tabIndex={-1} className="mb-4 text-xl font-semibold text-ink">
          <span className="sr-only">{t("pasos.etiqueta", { n: paso + 1, total: PASOS.length, nombre: t(`pasos.${PASOS[paso]}`) })}: </span>
          {paso === 0 && t("pasos.archivo")}
          {paso === 1 && t("columnas.titulo")}
          {paso === 2 && t("personas.titulo")}
          {paso === 3 && t("revisar.titulo")}
        </h2>

        {paso === 0 && (
          <div>
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setArrastrando(true);
              }}
              onDragLeave={() => setArrastrando(false)}
              onDrop={(e) => {
                e.preventDefault();
                setArrastrando(false);
                elegirArchivo(e.dataTransfer.files[0]);
              }}
              className={clsx(
                "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-md border-2 border-dashed px-6 py-12 text-center transition-colors focus-within:outline-2 focus-within:outline-focus",
                arrastrando ? "border-accion bg-ambar-100/10" : "border-line-strong hover:border-ink-muted",
              )}
            >
              <FileSpreadsheet aria-hidden className="size-10 text-ink-muted" strokeWidth={1.4} />
              <span className="text-base font-semibold text-ink">{leyendo ? t("archivo.leyendo") : t("archivo.soltar")}</span>
              <span className={buttonClass("secundario")}>
                <Upload aria-hidden className="size-4" /> {t("archivo.elegir")}
              </span>
              <input type="file" accept=".xls,.xlsx,.csv,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only" disabled={leyendo} onChange={(e) => elegirArchivo(e.target.files?.[0])} aria-describedby="imp-formatos" />
            </label>
            <p id="imp-formatos" className="mt-3 text-[13px] text-ink-muted">
              {t("archivo.formatos")}
            </p>
            <p role="alert" className="mt-2 text-[14px] text-estado-critico">
              {errorArchivo}
            </p>
          </div>
        )}

        {paso === 1 && (
          <div>
            <p role="status" className={clsx("mb-4 rounded-sm px-3 py-2 text-[14px]", reconocido ? "bg-estado-disponible-fondo text-estado-disponible" : "bg-estado-alerta-fondo text-estado-alerta")}>
              {reconocido ? t("columnas.reconocido", { formato: t(`columnas.formatos.${formatoDe(mapeo)}`) }) : t("columnas.noReconocido")}
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              {hojas.length > 1 && (
                <div>
                  <label htmlFor="imp-hoja" className={etiqueta}>{t("archivo.hoja")}</label>
                  <select id="imp-hoja" className={campo} value={hojaIdx} onChange={(e) => setHojaIdx(Number(e.target.value))}>
                    {hojas.map((h, i) => (
                      <option key={h.nombre} value={i}>{h.nombre}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label htmlFor="imp-enc" className={etiqueta}>{t("columnas.filaEncabezado")}</label>
                <input id="imp-enc" type="number" min={1} max={Math.max(filas.length, 1)} className={clsx(campo, "tabular-nums")} value={encabezado + 1} onChange={(e) => setEncabezado(Math.max(0, Number(e.target.value) - 1))} />
              </div>
              <div>
                <label htmlFor="imp-orden" className={etiqueta}>{t("columnas.ordenFecha")}</label>
                <select id="imp-orden" className={campo} value={orden} onChange={(e) => setOrden(e.target.value as OrdenFecha)}>
                  <option value="dmy">{t("columnas.dmy")}</option>
                  <option value="mdy">{t("columnas.mdy")}</option>
                </select>
              </div>
            </div>
            <fieldset className="mt-5">
              <legend className="mb-2 text-[15px] font-semibold text-ink">{t("columnas.titulo")}</legend>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {CAMPOS.map((c: Campo) => (
                  <div key={c}>
                    <label htmlFor={`imp-c-${c}`} className={etiqueta}>{t(`columnas.campos.${c}`)}</label>
                    <select
                      id={`imp-c-${c}`}
                      className={campo}
                      value={mapeo[c] ?? ""}
                      onChange={(e) => {
                        const v = e.target.value;
                        setMapeo((m) => {
                          const n = { ...m };
                          if (v === "") delete n[c];
                          else n[c] = Number(v);
                          return n;
                        });
                      }}
                    >
                      <option value="">{t("columnas.sinColumna")}</option>
                      {columnas.map((nombre, i) => (
                        <option key={i} value={i}>{nombre}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </fieldset>
            {falta.length > 0 && (
              <p role="alert" className="mt-3 text-[14px] text-estado-critico">
                {t("columnas.faltan", { campos: falta.map((f) => t(`columnas.campos.${f}`)).join(", ") })}
              </p>
            )}
            {falta.length === 0 && lectura && lectura.marcaciones.length === 0 && (
              <p role="alert" className="mt-3 text-[14px] text-estado-critico">
                {t("columnas.sinValidas", { errores: lectura.errores.length })}
              </p>
            )}
            {lectura && lectura.marcaciones.length > 0 && (
              <p role="status" className="mt-3 text-[14px] text-ink-muted">
                {t("columnas.resumen", { n: lectura.marcaciones.length, personas: lectura.personas.length, errores: lectura.errores.length })}
              </p>
            )}
            <h3 className="mb-2 mt-6 text-[15px] font-semibold text-ink">{t("columnas.vistaPrevia")}</h3>
            <MarcoTabla etiqueta={t("columnas.vistaPrevia")}>
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr>
                    {Array.from({ length: anchoMax }, (_, i) => (
                      <th key={i} scope="col" className={th}>{letra(i)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filas.slice(encabezado, encabezado + 6).map((f, r) => (
                    <tr key={r} className={r === 0 ? "font-semibold" : undefined}>
                      {Array.from({ length: anchoMax }, (_, i) => (
                        <td key={i} className={clsx(td, "whitespace-nowrap tabular-nums")}>{String(f[i] ?? "")}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </MarcoTabla>
          </div>
        )}

        {paso === 2 && lectura && (
          <div>
            <p className="mb-4 max-w-3xl text-[15px] text-ink-muted">{t("personas.texto")}</p>
            <MarcoTabla etiqueta={t("personas.titulo")}>
              <table className="w-full min-w-[720px] border-collapse">
                <thead>
                  <tr>
                    <th scope="col" className={th}>{t("personas.codigo")}</th>
                    <th scope="col" className={th}>{t("personas.nombreArchivo")}</th>
                    <th scope="col" className={thNum}>{t("personas.marcaciones")}</th>
                    <th scope="col" className={th}>{t("personas.ficha")}</th>
                  </tr>
                </thead>
                <tbody>
                  {lectura.personas.map((p) => {
                    const conocida = porCodigo.get(p.codigo);
                    const r = resoluciones[p.codigo];
                    return (
                      <tr key={p.codigo}>
                        <td className={clsx(td, "tabular-nums")}>{p.codigo}</td>
                        <td className={td}>{p.nombre ?? "-"}</td>
                        <td className={tdNum}>{p.marcaciones}</td>
                        <td className={td}>
                          {conocida ? (
                            <span className="inline-flex items-center gap-1.5 text-estado-disponible">
                              <Check aria-hidden className="size-4" /> {conocida.nombre}
                            </span>
                          ) : (
                            <div className="flex flex-wrap items-start gap-2">
                              <label className="sr-only" htmlFor={`acc-${p.codigo}`}>{`${t("personas.accion")} (${p.codigo})`}</label>
                              <select
                                id={`acc-${p.codigo}`}
                                className={clsx(campoEnLinea, "py-1.5")}
                                value={r?.accion ?? "crear"}
                                onChange={(e) => {
                                  const a = e.target.value as Resolucion["accion"];
                                  setResoluciones((s) => ({ ...s, [p.codigo]: a === "asociar" ? { accion: "asociar", empleadoId: "" } : a === "crear" ? { accion: "crear", nombre: p.nombre ?? "", documento: "" } : { accion: "omitir" } }));
                                }}
                              >
                                <option value="asociar">{t("personas.asociar")}</option>
                                <option value="crear">{t("personas.crear")}</option>
                                <option value="omitir">{t("personas.omitir")}</option>
                              </select>
                              {r?.accion === "asociar" && (
                                <>
                                  <label className="sr-only" htmlFor={`fic-${p.codigo}`}>{t("personas.elegirFicha")}</label>
                                  <select id={`fic-${p.codigo}`} className={clsx(campoEnLinea, "py-1.5")} value={r.empleadoId} onChange={(e) => setResoluciones((s) => ({ ...s, [p.codigo]: { accion: "asociar", empleadoId: e.target.value } }))}>
                                    <option value="">{t("personas.elegirFicha")}</option>
                                    {fichas.filter((f) => !f.codigoReloj).map((f) => (
                                      <option key={f.id} value={f.id}>{f.nombre} ({f.documento})</option>
                                    ))}
                                  </select>
                                </>
                              )}
                              {r?.accion === "crear" && (
                                <>
                                  <label className="sr-only" htmlFor={`nom-${p.codigo}`}>{t("personas.nombreNuevo")}</label>
                                  <input id={`nom-${p.codigo}`} className={clsx(campoEnLinea, "w-48 py-1.5")} placeholder={t("personas.nombreNuevo")} value={r.nombre} onChange={(e) => setResoluciones((s) => ({ ...s, [p.codigo]: { ...r, nombre: e.target.value } }))} />
                                  <label className="sr-only" htmlFor={`doc-${p.codigo}`}>{t("personas.documento")}</label>
                                  <input id={`doc-${p.codigo}`} inputMode="numeric" className={clsx(campoEnLinea, "w-40 py-1.5 tabular-nums")} placeholder={t("personas.documento")} value={r.documento} onChange={(e) => setResoluciones((s) => ({ ...s, [p.codigo]: { ...r, documento: e.target.value } }))} />
                                </>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </MarcoTabla>
            {pendientes > 0 && (
              <p role="status" className="mt-3 text-[14px] text-estado-alerta">
                {t("personas.pendientes", { n: pendientes })}
              </p>
            )}
            {repetidas && (
              <p role="alert" className="mt-3 text-[14px] text-estado-critico">
                {t("personas.repetidas")}
              </p>
            )}
          </div>
        )}

        {paso === 3 && lectura && archivo && (
          <div>
            <dl className="mb-4 grid gap-1 text-[14px] sm:grid-cols-[auto_1fr] sm:gap-x-4">
              <dt className="text-ink-muted">{t("revisar.archivo")}</dt>
              <dd className="font-medium text-ink">{archivo.nombre}</dd>
              {lectura.desde !== null && lectura.hasta !== null && (
                <>
                  <dt className="text-ink-muted">{t("revisar.periodo")}</dt>
                  <dd className="tabular-nums text-ink">
                    {fechaHoraInstante(new Date(lectura.desde), locale)} - {fechaHoraInstante(new Date(lectura.hasta), locale)}
                  </dd>
                </>
              )}
            </dl>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              <Indicador etiqueta={t("revisar.leidas")} valor={lectura.filasLeidas} />
              <Indicador tono="disponible" etiqueta={t("revisar.validas")} valor={lectura.marcaciones.length - omitidas} />
              <Indicador tono="inactivo" etiqueta={t("revisar.duplicadas")} valor={lectura.duplicadas} />
              <Indicador tono="inactivo" etiqueta={t("revisar.omitidas")} valor={omitidas} />
              <Indicador tono={lectura.errores.length ? "critico" : "disponible"} etiqueta={t("revisar.errores")} valor={lectura.errores.length} />
            </div>
            {lectura.errores.length > 0 && (
              <details className="mt-4">
                <summary className="cursor-pointer text-[14px] font-medium text-enlace">{t("revisar.verErrores")}</summary>
                <div className="mt-3">
                  <button type="button" onClick={descargarErrores} className={clsx(buttonClass("secundario"), "mb-3 px-3 py-1.5")}>
                    <Download aria-hidden className="size-4" /> {t("revisar.descargarErrores")}
                  </button>
                  <MarcoTabla etiqueta={t("revisar.errores")}>
                    <table className="w-full border-collapse">
                      <thead>
                        <tr>
                          <th scope="col" className={thNum}>{t("revisar.fila")}</th>
                          <th scope="col" className={th}>{t("revisar.error")}</th>
                          <th scope="col" className={th}>{t("revisar.valor")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lectura.errores.slice(0, 100).map((e, i) => (
                          <tr key={i}>
                            <td className={tdNum}>{e.fila}</td>
                            <td className={td}>{textoError(e.codigo)}</td>
                            <td className={clsx(td, "font-mono text-[13px]")}>{e.valor}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </MarcoTabla>
                </div>
              </details>
            )}
            <p className="mt-4 text-[13px] text-ink-muted">{t("revisar.aviso")}</p>
            <p role="alert" className="mt-2 text-[14px] text-estado-critico">
              {errorEnvio}
            </p>
          </div>
        )}

        {paso > 0 && (
          <div className="mt-6 flex flex-wrap justify-between gap-2 border-t border-line pt-4">
            <button type="button" onClick={() => setPaso((p) => p - 1)} className={buttonClass("secundario")} disabled={enviando}>
              {t("anterior")}
            </button>
            {paso < 3 ? (
              <button type="button" onClick={siguientePaso} className={buttonClass("primario")} disabled={!puedeSeguir}>
                {t("siguiente")}
              </button>
            ) : (
              <button type="button" onClick={enviar} className={buttonClass("primario")} disabled={enviando || !lectura || lectura.marcaciones.length - omitidas === 0}>
                {enviando ? t("revisar.importando") : t("revisar.confirmar", { n: (lectura?.marcaciones.length ?? 0) - omitidas })}
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
