import { Loader2 } from 'lucide-react';

export default function Spinner({ tamanho = 20, className = '' }) {
  return <Loader2 size={tamanho} className={`animate-spin ${className}`} aria-hidden="true" />;
}

/** Bloco de carregamento centralizado para páginas e seções */
export function Carregando({ texto = 'Carregando...' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500" role="status">
      <Spinner className="text-brand-600" />
      {texto}
    </div>
  );
}
