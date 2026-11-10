import { useId } from 'react';

const base =
  'block w-full rounded-lg border bg-white px-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-100';
const estado = (erro) =>
  erro ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-brand-500 focus:ring-brand-100';

/** Envolve o campo com rótulo, mensagem de erro e ajuda */
function Campo({ id, label, erro, ajuda, obrigatorio, className = '', children }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
          {label}
          {obrigatorio && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      {children}
      {erro ? (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {erro}
        </p>
      ) : ajuda ? (
        <p className="mt-1 text-xs text-slate-500">{ajuda}</p>
      ) : null}
    </div>
  );
}

export default function Input({ label, erro, ajuda, obrigatorio, className, icone: Icone, ...props }) {
  const id = useId();
  return (
    <Campo id={id} label={label} erro={erro} ajuda={ajuda} obrigatorio={obrigatorio} className={className}>
      <div className="relative">
        {Icone && <Icone size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />}
        <input
          id={id}
          aria-invalid={!!erro}
          className={`${base} ${estado(erro)} h-10 ${Icone ? 'pl-9' : ''}`}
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
      <select id={id} aria-invalid={!!erro} className={`${base} ${estado(erro)} h-10 pr-8`} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {opcoes.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Campo>
  );
}

export function Textarea({ label, erro, ajuda, obrigatorio, className, ...props }) {
  const id = useId();
  return (
    <Campo id={id} label={label} erro={erro} ajuda={ajuda} obrigatorio={obrigatorio} className={className}>
      <textarea id={id} aria-invalid={!!erro} rows={3} className={`${base} ${estado(erro)} py-2`} {...props} />
    </Campo>
  );
}
