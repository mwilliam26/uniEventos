/** Contêiner branco com borda. "titulo" e "acoes" são opcionais. */
export default function Card({ titulo, subtitulo, acoes, children, className = '', semPadding = false }) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {(titulo || acoes) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            {titulo && <h2 className="text-base font-semibold text-slate-900">{titulo}</h2>}
            {subtitulo && <p className="mt-0.5 text-sm text-slate-500">{subtitulo}</p>}
          </div>
          {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
        </header>
      )}
      <div className={semPadding ? '' : 'p-5'}>{children}</div>
    </section>
  );
}

/** Card de indicador numérico do dashboard */
export function StatCard({ titulo, valor, icone: Icone, cor = 'brand', descricao }) {
  const cores = {
    brand: 'bg-brand-50 text-brand-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    sky: 'bg-sky-50 text-sky-600',
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{titulo}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{valor}</p>
        </div>
        {Icone && (
          <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${cores[cor]}`}>
            <Icone size={22} />
          </div>
        )}
      </div>
      {descricao && <p className="mt-3 text-xs text-slate-500">{descricao}</p>}
    </div>
  );
}
