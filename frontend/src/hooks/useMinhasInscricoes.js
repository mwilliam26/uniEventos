import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { meService } from '../services/meService';
import { useAuth } from './useAuth';
import { toastErro, toastSucesso } from '../utils/notificacoes';

/**
 * Inscrições confirmadas do participante logado, indexadas por evento,
 * e as ações de inscrever/cancelar. Visitante é levado ao login.
 */
export function useMinhasInscricoes() {
  const { usuario, isParticipante } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [porEvento, setPorEvento] = useState({});
  const [processando, setProcessando] = useState(null); // id do evento em processamento

  const recarregar = useCallback(async () => {
    if (!isParticipante) return setPorEvento({});
    try {
      const r = await meService.inscricoes({ status: 'confirmada', limit: 100 });
      setPorEvento(Object.fromEntries(r.dados.filter((i) => i.evento).map((i) => [i.evento._id, i])));
    } catch (err) {
      toastErro(err);
    }
  }, [isParticipante]);

  useEffect(() => {
    recarregar();
  }, [recarregar, usuario]);

  /** Inscreve no evento. Retorna true se deu certo. */
  const inscrever = async (evento) => {
    if (!usuario) {
      navigate(`/login?redirect=${encodeURIComponent(pathname)}`);
      return false;
    }
    setProcessando(evento._id);
    try {
      await meService.inscrever(evento._id);
      toastSucesso(`Inscrição confirmada em "${evento.titulo}"!`);
      await recarregar();
      return true;
    } catch (err) {
      toastErro(err); // vagas esgotadas, duplicada, evento indisponível...
      return false;
    } finally {
      setProcessando(null);
    }
  };

  /** Cancela a inscrição do participante no evento. Retorna true se deu certo. */
  const cancelar = async (evento) => {
    const inscricao = porEvento[evento._id];
    if (!inscricao) return false;
    setProcessando(evento._id);
    try {
      await meService.cancelar(inscricao._id);
      toastSucesso('Inscrição cancelada. A vaga foi liberada.');
      await recarregar();
      return true;
    } catch (err) {
      toastErro(err);
      return false;
    } finally {
      setProcessando(null);
    }
  };

  return { porEvento, inscrever, cancelar, processando, recarregar };
}
