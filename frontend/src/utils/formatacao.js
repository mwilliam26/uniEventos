const dataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const dataLonga = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatarDataHora = (iso) => (iso ? dataHora.format(new Date(iso)) : '—');
export const formatarDataLonga = (iso) => (iso ? dataLonga.format(new Date(iso)) : '—');

/** ISO -> valor para <input type="datetime-local"> (no fuso local) */
export function paraInputDataHora(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

/** Valor de <input type="datetime-local"> -> ISO (UTC) */
export const deInputDataHora = (valor) => (valor ? new Date(valor).toISOString() : undefined);

export const formatarPercentual = (n) => `${Number(n || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;

export const iniciais = (nome = '') =>
  nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
