/** Encabezado de página del panel: el único h1, entradilla y acciones a la derecha. Newsreader solo aquí, en título grande. */
export function EncabezadoPanel({ titulo, texto, children, migas }: { titulo: string; texto?: string; children?: React.ReactNode; migas?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {migas}
        <h1 className="font-titular text-3xl leading-tight tracking-[-0.01em] text-ink md:text-[40px]">{titulo}</h1>
        {texto && <p className="mt-1.5 max-w-2xl text-[15px] text-ink-muted">{texto}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}
