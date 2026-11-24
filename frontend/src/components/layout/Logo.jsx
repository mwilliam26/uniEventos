import { CalendarDays } from 'lucide-react';

export default function Logo({ subtitulo = 'Eventos acadêmicos', tag, invertido = false }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${
          invertido ? 'bg-white text-brand-600' : 'bg-brand-600 text-white'
        }`}
      >
        <CalendarDays size={19} strokeWidth={2.2} />
      </div>
      <div className="flex flex-col leading-tight">
        <div className="flex items-baseline gap-2.5">
          <span className={`text-[17px] font-extrabold tracking-[-0.03em] ${invertido ? 'text-white' : 'text-ink'}`}>UniEventos</span>
          {tag && (
            <span
              className={`hidden border-l pl-2.5 font-mono text-[11px] font-medium tracking-[0.06em] uppercase sm:inline ${
                invertido ? 'border-white/25 text-brand-200' : 'border-line text-ink-subtle'
              }`}
            >
              {tag}
            </span>
          )}
        </div>
        {subtitulo && (
          <span
            className={`mt-0.5 font-mono text-[10px] font-semibold tracking-[0.06em] uppercase ${
              invertido ? 'text-brand-200' : 'text-ink-subtle'
            }`}
          >
            {subtitulo}
          </span>
        )}
      </div>
    </div>
  );
}
