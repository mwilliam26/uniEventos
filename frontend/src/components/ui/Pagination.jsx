import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Gera a lista de páginas com reticências: 1 … 4 5 6 … 10 */
function paginasVisiveis(atual, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const paginas = new Set([1, total, atual - 1, atual, atual + 1]);
  const lista = [...paginas].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const resultado = [];
  lista.forEach((p, i) => {
    if (i > 0 && p - lista[i - 1] > 1) resultado.push('…' + p);
    resultado.push(p);
  });
  return resultado;
}

/** Paginação a partir da resposta da API: { total, page, limit, totalPaginas } */
export default function Pagination({ page, limit, total, totalPaginas, aoMudar }) {
  if (!total) return null;
  const inicio = (page - 1) * limit + 1;
  const fim = Math.min(page * limit, total);
  const btn =
    'inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-md px-2.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <nav className="flex flex-col items-center justify-between gap-3 sm:flex-row" aria-label="Paginação">
      <p className="text-[13px] font-medium text-ink-muted">
        Mostrando{' '}
        <span className="font-mono font-semibold text-ink">
          {inicio}–{fim}
        </span>{' '}
        de <span className="font-mono font-semibold text-ink">{total}</span>
      </p>
      {totalPaginas > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            className={`${btn} border border-line bg-white text-ink-muted hover:bg-surface hover:text-ink`}
            disabled={page <= 1}
            onClick={() => aoMudar(page - 1)}
            aria-label="Página anterior"
          >
            <ChevronLeft size={15} />
          </button>
          {paginasVisiveis(page, totalPaginas).map((p) =>
            typeof p === 'string' ? (
              <span key={p} className="px-1 font-mono text-xs text-ink-subtle">
                …
              </span>
            ) : (
              <button
                key={p}
                onClick={() => aoMudar(p)}
                aria-current={p === page ? 'page' : undefined}
                className={`${btn} font-mono ${
                  p === page ? 'bg-brand-600 text-white' : 'border border-line bg-white text-ink-muted hover:bg-surface hover:text-ink'
                }`}
              >
                {p}
              </button>
            )
          )}
          <button
            className={`${btn} border border-line bg-white text-ink-muted hover:bg-surface hover:text-ink`}
            disabled={page >= totalPaginas}
            onClick={() => aoMudar(page + 1)}
            aria-label="Próxima página"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </nav>
  );
}
