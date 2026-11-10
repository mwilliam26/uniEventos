import { useEffect, useMemo, useState } from 'react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Input, { Select } from './ui/Input';
import { participantesService } from '../services/participantesService';
import { eventosService } from '../services/eventosService';
import { inscricoesService } from '../services/inscricoesService';
import { formatarDataHora } from '../utils/formatacao';
import { toastErro, toastSucesso } from '../utils/notificacoes';
import { Search } from 'lucide-react';

/**
 * Inscreve um participante em um evento.
 * Se "evento" for informado, o evento fica fixo; senão o usuário escolhe.
 * As regras (vagas, duplicidade, evento indisponível) são validadas pela API
 * e exibidas em toast.
 */
export default function InscreverModal({ aberto, evento, aoFechar, aoInscrever }) {
  const [participantes, setParticipantes] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [busca, setBusca] = useState('');
  const [participanteId, setParticipanteId] = useState('');
  const [eventoId, setEventoId] = useState('');
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    setBusca('');
    setParticipanteId('');
    setEventoId(evento?._id || '');
    setErros({});
    participantesService
      .listar({ limit: 100, sort: 'nome' })
      .then((r) => setParticipantes(r.dados))
      .catch(toastErro);
    if (!evento) {
      eventosService
        .listar({ limit: 100, sort: 'data', status: 'aberto' })
        .then((r) => setEventos(r.dados))
        .catch(toastErro);
    }
  }, [aberto, evento]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return participantes;
    return participantes.filter((p) => p.nome.toLowerCase().includes(termo) || p.email.toLowerCase().includes(termo));
  }, [busca, participantes]);

  const inscrever = async (e) => {
    e.preventDefault();
    const novos = {};
    if (!participanteId) novos.participante = 'Selecione um participante';
    if (!eventoId) novos.evento = 'Selecione um evento';
    setErros(novos);
    if (Object.keys(novos).length) return;

    setEnviando(true);
    try {
      const inscricao = await inscricoesService.criar({ participante: participanteId, evento: eventoId });
      toastSucesso(`${inscricao.participante?.nome || 'Participante'} inscrito(a) com sucesso!`);
      aoInscrever?.(inscricao);
    } catch (err) {
      toastErro(err);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo={evento ? `Inscrever em "${evento.titulo}"` : 'Nova inscrição'}
      rodape={
        <>
          <Button variante="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button type="submit" form="form-inscricao" carregando={enviando}>
            Inscrever
          </Button>
        </>
      }
    >
      <form id="form-inscricao" onSubmit={inscrever} className="space-y-4" noValidate>
        {!evento && (
          <Select
            label="Evento"
            obrigatorio
            placeholder="Selecione um evento aberto"
            value={eventoId}
            onChange={(e) => setEventoId(e.target.value)}
            erro={erros.evento}
            opcoes={eventos.map((ev) => ({
              value: ev._id,
              label: `${ev.titulo} — ${formatarDataHora(ev.data)} (${ev.vagasDisponiveis ?? '?'} vagas)`,
            }))}
          />
        )}

        <div>
          <Input
            label="Participante"
            obrigatorio
            icone={Search}
            placeholder="Buscar por nome ou e-mail..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <div
            className={`mt-2 max-h-60 overflow-y-auto rounded-lg border ${erros.participante ? 'border-red-400' : 'border-slate-200'}`}
            role="listbox"
            aria-label="Participantes"
          >
            {filtrados.length === 0 ? (
              <p className="p-4 text-center text-sm text-slate-500">Nenhum participante encontrado.</p>
            ) : (
              filtrados.map((p) => (
                <label
                  key={p._id}
                  className={`flex cursor-pointer items-center gap-3 border-b border-slate-100 px-3 py-2 last:border-0 ${
                    participanteId === p._id ? 'bg-brand-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="participante"
                    className="accent-brand-600"
                    checked={participanteId === p._id}
                    onChange={() => {
                      setParticipanteId(p._id);
                      setErros((er) => ({ ...er, participante: undefined }));
                    }}
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-slate-800">{p.nome}</span>
                    <span className="block truncate text-xs text-slate-500">
                      {p.email}
                      {p.curso && ` · ${p.curso}`}
                    </span>
                  </span>
                </label>
              ))
            )}
          </div>
          {erros.participante && <p className="mt-1 text-xs text-red-600">{erros.participante}</p>}
        </div>
      </form>
    </Modal>
  );
}
