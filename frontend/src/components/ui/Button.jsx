import Spinner from './Spinner';

const VARIANTES = {
  primario: 'bg-brand-600 text-white hover:bg-brand-700 focus-visible:ring-brand-600',
  secundario: 'bg-white text-ink border border-line-strong hover:bg-surface focus-visible:ring-brand-600',
  escuro: 'bg-ink text-white hover:bg-brand-900/90 focus-visible:ring-ink',
  perigo: 'bg-alpine-danger text-white hover:bg-alpine-danger/90 focus-visible:ring-alpine-danger',
  sucesso: 'bg-brand-600 text-white hover:bg-brand-700 focus-visible:ring-brand-600',
  fantasma: 'text-ink-muted hover:bg-surface-hover hover:text-ink focus-visible:ring-brand-600',
};

const TAMANHOS = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-[10px]',
  lg: 'h-11 px-5 text-sm gap-2 rounded-[10px]',
  icone: 'h-8 w-8 justify-center rounded-lg',
};

/** Botão padrão. Use "carregando" para desabilitar e exibir spinner. */
export default function Button({
  variante = 'primario',
  tamanho = 'md',
  carregando = false,
  icone: Icone,
  className = '',
  children,
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || carregando}
      className={`inline-flex cursor-pointer items-center justify-center font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-55 ${VARIANTES[variante] || VARIANTES.primario} ${TAMANHOS[tamanho] || TAMANHOS.md} ${className}`}
      {...props}
    >
      {carregando ? <Spinner tamanho={16} /> : Icone ? <Icone size={tamanho === 'sm' ? 14 : 16} /> : null}
      {children}
    </button>
  );
}
