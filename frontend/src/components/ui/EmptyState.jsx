import { Inbox } from 'lucide-react';

export default function EmptyState({ titulo = 'Nada por aqui', descricao, icone: Icone = Inbox, acao }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Icone size={24} />
      </div>
      <p className="text-sm font-medium text-slate-700">{titulo}</p>
      {descricao && <p className="mt-1 max-w-sm text-sm text-slate-500">{descricao}</p>}
      {acao && <div className="mt-4">{acao}</div>}
    </div>
  );
}
