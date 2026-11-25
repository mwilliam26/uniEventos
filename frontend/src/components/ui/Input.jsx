import { useId } from 'react';
import { ChevronDown } from 'lucide-react';

const base =
  'block w-full rounded-[10px] border bg-white px-3.5 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:outline-none focus:ring-2 disabled:bg-surface disabled:text-ink-muted disabled:border-line';
const estado = (erro) =>
  erro
    ? 'border-alpine-danger focus:border-alpine-danger focus:ring-alpine-danger/20'
    : 'border-line-strong focus:border-brand-600 focus:ring-brand-100';

/** Envolve o campo com rótulo, mensagem de erro e ajuda */
function Campo({ id, label, erro, ajuda, obrigatorio, className = '', children }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-ink">
          {label}
          {obrigatorio && <span className="ml-0.5 text-alpine-danger">*</span>}
        </label>
      )}
      {children}
      {erro ? (
        <p className="mt-1 text-xs font-medium text-alpine-danger" role="alert">
          {erro}
        </p>
      ) : ajuda ? (
        <p className="mt-1 text-xs text-ink-subtle">{ajuda}</p>
      ) : null}
    </div>
  );
}

export default function Input({ label, erro, ajuda, obrigatorio, className, icone: Icone, ...props }) {
  const id = useId();
  return (
    <Campo id={id} label={label} erro={erro} ajuda={ajuda} obrigatorio={obrigatorio} className={className}>
      <div className="relative">
        {Icone && <Icone size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-subtle" />}
        <input
          id={id}
          aria-invalid={!!erro}
          className={`${base} ${estado(erro)} h-11 ${Icone ? 'pl-10' : ''}`}
          {...props}
        />
      </div>
    </Campo>
  );
}

export function Select({ label, erro, ajuda, obrigatorio, className, opcoes = [], placeholder, ...props }) {
  const id = useId();
  return (
    <Campo id={id} label={label} erro={erro} ajuda={ajuda} obrigatorio={obrigatorio} className={className}>
      <div className="relative">
        <select id={id} aria-invalid={!!erro} className={`${base} ${estado(erro)} h-11 appearance-none pr-10 font-medium`} {...props}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {opcoes.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-muted" />
      </div>
    </Campo>
  );
}

export function Textarea({ label, erro, ajuda, obrigatorio, className, ...props }) {
  const id = useId();
  return (
    <Campo id={id} label={label} erro={erro} ajuda={ajuda} obrigatorio={obrigatorio} className={className}>
      <textarea id={id} aria-invalid={!!erro} rows={3} className={`${base} ${estado(erro)} py-2.5 leading-relaxed`} {...props} />
    </Campo>
  );
}
