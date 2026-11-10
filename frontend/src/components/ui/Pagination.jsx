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
    'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <nav className="flex flex-col items-center justify-between gap-3 sm:flex-row" aria-label="Paginação">
      <p className="text-sm text-slate-500">
        Mostrando <strong className="text-slate-700">{inicio}</strong>–<strong className="text-slate-700">{fim}</strong> de{' '}
        <strong className="text-slate-700">{total}</strong>
      </p>
      {totalPaginas > 1 && (
        <div className="flex items-center gap-1">
          <button className={`${btn} text-slate-600 hover:bg-slate-100`} disabled={page <= 1} onClick={() => aoMudar(page - 1)} aria-label="Página anterior">
            <ChevronLeft size={16} />
          </button>
          {paginasVisiveis(page, totalPaginas).map((p) =>
            typeof p === 'string' ? (
              <span key={p} className="px-1 text-slate-400">
                …
              </span>
            ) : (
              <button
                key={p}
                onClick={() => aoMudar(p)}
                aria-current={p === page ? 'page' : undefined}
                className={`${btn} ${p === page ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                {p}
              </button>
            )
          )}
          <button
            className={`${btn} text-slate-600 hover:bg-slate-100`}
            disabled={page >= totalPaginas}
            onClick={() => aoMudar(page + 1)}
            aria-label="Próxima página"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </nav>
  );
}
