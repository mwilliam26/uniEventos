import { Link } from 'react-router-dom';
import { CheckCircle2, Settings, UserPlus } from 'lucide-react';
import Button from './ui/Button';
import { useAuth } from '../hooks/useAuth';

/** Por que o evento não aceita inscrição agora (ou null) */
export function motivoIndisponivel(evento) {
  if (evento.status === 'cancelado') return 'Evento cancelado';
  if (evento.status === 'encerrado') return 'Evento encerrado';
  if (new Date(evento.data) < new Date()) return 'Evento já realizado';
  if (evento.vagasDisponiveis === 0) return 'Vagas esgotadas';
  return null;
}

/**
 * Ação principal de um evento na área pública:
 * inscrever-se, "inscrito", indisponível ou (admin) gerenciar no painel.
 */
export default function BotaoInscricao({ evento, inscricao, processando, aoInscrever, className = '' }) {
  const { isAdmin } = useAuth();

  if (isAdmin) {
    return (
      <Link
        to={`/admin/eventos/${evento._id}`}
        className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 ${className}`}
      >
        <Settings size={16} /> Gerenciar no painel
      </Link>
    );
  }

  if (inscricao) {
    return (
      <span className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-50 px-4 text-sm font-medium text-emerald-700 ring-1 ring-emerald-600/20 ring-inset ${className}`}>
        <CheckCircle2 size={16} /> Você está inscrito(a)
      </span>
    );
  }

  const motivo = motivoIndisponivel(evento);
  if (motivo) {
    return (
      <Button variante="secundario" disabled className={className}>
        {motivo}
      </Button>
    );
  }

  return (
    <Button icone={UserPlus} carregando={processando} onClick={() => aoInscrever(evento)} className={className}>
      Inscrever-se
    </Button>
  );
}
