/** Barra de ocupação de vagas: evergreen < 70%, âmbar < 100%, crimson = lotado */
export default function ProgressBar({ ocupadas = 0, total = 0, compacto = false }) {
  const pct = total > 0 ? Math.min((ocupadas / total) * 100, 100) : 0;
  const disponiveis = Math.max(total - ocupadas, 0);
  const cor = pct >= 100 ? 'bg-alpine-danger' : pct >= 70 ? 'bg-alpine-warn' : 'bg-brand-600';
  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div>
      {!compacto && (
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-mono font-semibold text-ink">
            {pad(ocupadas)}/{pad(total)} vagas
          </span>
          <span className={disponiveis === 0 ? 'font-semibold text-alpine-danger' : 'font-medium text-brand-600'}>
            {disponiveis === 0 ? 'Lotado' : `${disponiveis} livres`}
          </span>
        </div>
      )}
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-surface-hover"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${ocupadas} de ${total} vagas ocupadas`}
      >
        <div className={`h-full rounded-full transition-all ${cor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
