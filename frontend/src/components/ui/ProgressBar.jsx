/** Barra de ocupação de vagas: verde < 70%, âmbar < 100%, vermelho = lotado */
export default function ProgressBar({ ocupadas = 0, total = 0, compacto = false }) {
  const pct = total > 0 ? Math.min((ocupadas / total) * 100, 100) : 0;
  const disponiveis = Math.max(total - ocupadas, 0);
  const cor = pct >= 100 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div>
      {!compacto && (
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-slate-600">
            <strong className="text-slate-900">{ocupadas}</strong> de {total} vagas ocupadas
          </span>
          <span className={disponiveis === 0 ? 'font-semibold text-red-600' : 'text-slate-500'}>
            {disponiveis === 0 ? 'Esgotado' : `${disponiveis} disponíveis`}
          </span>
        </div>
      )}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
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
