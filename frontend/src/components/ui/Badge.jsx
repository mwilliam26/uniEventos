const CORES = {
  green: 'bg-brand-50 text-brand-600 ring-brand-200',
  red: 'bg-alpine-danger-soft text-alpine-danger ring-alpine-danger/20',
  slate: 'bg-surface text-ink-muted ring-line',
  brand: 'bg-brand-50 text-brand-600 ring-brand-200',
  amber: 'bg-alpine-warn-soft text-alpine-warn ring-alpine-warn/20',
  sky: 'bg-alpine-info-soft text-alpine-info ring-alpine-info/20',
};

export default function Badge({ cor = 'slate', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${CORES[cor] || CORES.slate} ${className}`}
    >
      {children}
    </span>
  );
}
