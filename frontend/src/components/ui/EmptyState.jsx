import { Inbox } from 'lucide-react';

export default function EmptyState({ titulo = 'Nada por aqui', descricao, icone: Icone = Inbox, acao }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-full border border-line bg-surface text-ink-subtle">
        <Icone size={22} />
      </div>
      <p className="text-sm font-bold text-ink">{titulo}</p>
      {descricao && <p className="mt-1 max-w-sm text-sm text-ink-muted">{descricao}</p>}
      {acao && <div className="mt-5">{acao}</div>}
    </div>
  );
}
