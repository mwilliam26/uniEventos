import { Carregando } from './Spinner';
import EmptyState from './EmptyState';

/**
 * Tabela genérica.
 * colunas: [{ chave, titulo, render?(item), className? }]
 */
export default function Table({ colunas, dados = [], carregando, vazio = 'Nenhum registro encontrado', chave = '_id' }) {
  if (carregando && !dados.length) return <Carregando />;
  if (!dados.length) return <EmptyState titulo={vazio} />;

  return (
    <div className={`overflow-x-auto transition-opacity ${carregando ? 'opacity-60' : ''}`}>
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            {colunas.map((c) => (
              <th
                key={c.chave}
                scope="col"
                className={`px-4 py-3 text-left text-xs font-semibold tracking-wide whitespace-nowrap text-slate-500 uppercase ${c.className || ''}`}
              >
                {c.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {dados.map((item) => (
            <tr key={item[chave]} className="hover:bg-slate-50/70">
              {colunas.map((c) => (
                <td key={c.chave} className={`px-4 py-3 align-middle text-slate-700 ${c.className || ''}`}>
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
