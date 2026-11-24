import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const TAMANHOS = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' };

/** Janela modal. Fecha com ESC ou clicando fora. */
export default function Modal({ aberto, aoFechar, titulo, eyebrow, children, rodape, tamanho = 'md' }) {
  useEffect(() => {
    if (!aberto) return undefined;
    const onKey = (e) => e.key === 'Escape' && aoFechar?.();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [aberto, aoFechar]);

  if (!aberto) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink/70 backdrop-blur-[2px]" onClick={aoFechar} />
      <div
        className={`relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[20px] border border-line bg-white sm:rounded-[20px] ${TAMANHOS[tamanho]}`}
      >
        <header className="flex items-center justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            {eyebrow && <p className="mb-1 font-mono text-[11px] font-semibold tracking-[0.08em] text-brand-600 uppercase">{eyebrow}</p>}
            <h2 className="text-lg font-extrabold tracking-[-0.025em] text-ink sm:text-xl">{titulo}</h2>
          </div>
          <button
            type="button"
            onClick={aoFechar}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </header>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {rodape && <footer className="flex justify-end gap-2.5 border-t border-line bg-surface px-6 py-4">{rodape}</footer>}
      </div>
    </div>,
    document.body
  );
}
