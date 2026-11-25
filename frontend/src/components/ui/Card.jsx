/** Contêiner branco com borda 1px Alpine. "titulo" e "acoes" são opcionais. */
export default function Card({ titulo, subtitulo, acoes, children, className = '', semPadding = false }) {
  return (
    <section className={`rounded-2xl border border-line bg-white ${className}`}>
      {(titulo || acoes) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div>
            {titulo && <h2 className="text-base font-bold tracking-[-0.015em] text-ink">{titulo}</h2>}
            {subtitulo && <p className="mt-0.5 text-xs text-ink-subtle">{subtitulo}</p>}
          </div>
          {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
        </header>
      )}
      <div className={semPadding ? '' : 'p-5 sm:p-6'}>{children}</div>
    </section>
  );
}

/** Card de indicador numérico do dashboard */
export function StatCard({ titulo, valor, icone: Icone, cor = 'brand', descricao, destaque = false }) {
  const cores = {
    brand: 'bg-brand-50 text-brand-600',
    green: 'bg-brand-50 text-brand-600',
    amber: 'bg-alpine-warn-soft text-alpine-warn',
    sky: 'bg-alpine-info-soft text-alpine-info',
  };

  if (destaque) {
    return (
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-600 bg-brand-600 p-5 text-white">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-brand-100 sm:text-sm">{titulo}</p>
          {Icone && (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/15 text-white">
              <Icone size={18} />
            </div>
          )}
        </div>
        <div>
          <p className="font-mono text-3xl font-bold tracking-tight text-white">{valor}</p>
          {descricao && <p className="mt-1.5 text-xs font-medium text-brand-100">{descricao}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-ink-muted sm:text-sm">{titulo}</p>
        {Icone && (
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${cores[cor] || cores.brand}`}>
            <Icone size={18} />
          </div>
        )}
      </div>
      <div>
        <p className="font-mono text-3xl font-bold tracking-tight text-ink">{valor}</p>
        {descricao && <p className="mt-1.5 text-xs font-medium text-ink-subtle">{descricao}</p>}
      </div>
    </div>
  );
}
