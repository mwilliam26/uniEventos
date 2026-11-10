import { CalendarDays } from 'lucide-react';

export default function Logo({ subtitulo = 'Eventos acadêmicos' }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
        <CalendarDays size={20} />
      </div>
      <div className="leading-tight">
        <p className="text-base font-semibold text-slate-900">UniEventos</p>
        {subtitulo && <p className="text-xs text-slate-500">{subtitulo}</p>}
      </div>
    </div>
  );
}
