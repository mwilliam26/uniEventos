import { Link } from 'react-router-dom';
import { Check, Settings, UserPlus } from 'lucide-react';
import Button from './ui/Button';
import { useAuth } from '../hooks/useAuth';

/** Por que o evento não aceita inscrição agora (ou null) */
export function motivoIndisponivel(evento) {
  if (evento.status === 'cancelado') return 'Cancelado';
  if (evento.status === 'encerrado') return 'Encerrado';
  if (new Date(evento.data) < new Date()) return 'Já realizado';
  if (evento.vagasDisponiveis === 0) return 'Vagas esgotadas';
  return null;
}

/**
 * Ação principal de um evento na área pública:
 * inscrever-se, "inscrito", indisponível ou (organizador do evento) gerenciar.
 */
export default function BotaoInscricao({ evento, inscricao, processando, aoInscrever, className = '' }) {
  const { usuario, isAdmin } = useAuth();
  const organizadorId = evento.organizador?._id ?? evento.organizador;
  const ehMeuEvento = usuario && (isAdmin || String(organizadorId) === String(usuario._id));

  // O organizador do evento (e o admin) gerenciam o evento em vez de se inscrever
  if (ehMeuEvento) {
    return (
      <Link
        to={`/painel/eventos/${evento._id}`}
        className={`inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-line-strong bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface ${className}`}
      >
        <Settings size={15} /> Gerenciar evento
      </Link>
    );
  }

  if (inscricao) {
    return (
      <span
        className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-brand-200 bg-brand-50 px-4 text-sm font-semibold text-brand-600 ${className}`}
      >
        <Check size={16} strokeWidth={2.5} /> Inscrito(a)
      </span>
    );
  }

  const motivo = motivoIndisponivel(evento);
  if (motivo) {
    return (
      <span
        className={`inline-flex h-10 cursor-not-allowed items-center justify-center rounded-[10px] border border-line bg-surface px-4 text-sm font-semibold text-ink-subtle ${className}`}
      >
        {motivo}
      </span>
    );
  }

  return (
    <Button icone={UserPlus} carregando={processando} onClick={() => aoInscrever(evento)} className={className}>
      Inscrever-se
    </Button>
  );
}
