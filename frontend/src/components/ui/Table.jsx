import { Carregando } from './Spinner';
import EmptyState from './EmptyState';

/**
 * Tabela genérica Alpine.
 * colunas: [{ chave, titulo, render?(item), className? }]
 */
export default function Table({ colunas, dados = [], carregando, vazio = 'Nenhum registro encontrado', chave = '_id' }) {
  if (carregando && !dados.length) return <Carregando />;
  if (!dados.length) return <EmptyState titulo={vazio} />;

  return (
    <div className={`overflow-x-auto transition-opacity ${carregando ? 'opacity-60' : ''}`}>
      <table className="min-w-full divide-y divide-line text-sm">
        <thead className="bg-surface">
          <tr>
            {colunas.map((c) => (
              <th
                key={c.chave}
                scope="col"
                className={`px-5 py-3 text-left font-mono text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap text-ink-subtle uppercase ${c.className || ''}`}
              >
                {c.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line bg-white">
          {dados.map((item) => (
            <tr key={item[chave]} className="transition-colors hover:bg-surface/70">
              {colunas.map((c) => (
                <td key={c.chave} className={`px-5 py-3.5 align-middle text-ink-muted ${c.className || ''}`}>
                  {c.render ? c.render(item) : (item[c.chave] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
