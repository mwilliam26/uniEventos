import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Check, MapPin, Pencil, Tag, Trash2, UserPlus, X } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import Table from '../components/ui/Table';
import EmptyState from '../components/ui/EmptyState';
import { Carregando } from '../components/ui/Spinner';
import EventoFormModal from '../components/EventoFormModal';
import InscreverModal from '../components/InscreverModal';
import { useApi } from '../hooks/useApi';
import { useConfirm } from '../hooks/useConfirm';
import { useAuth } from '../hooks/useAuth';
import { eventosService } from '../services/eventosService';
import { inscricoesService } from '../services/inscricoesService';
import { CATEGORIAS, COR_STATUS, STATUS_EVENTO, STATUS_INSCRICAO } from '../utils/constantes';
import { formatarDataHora, formatarDataLonga, iniciais } from '../utils/formatacao';
import { toastErro, toastSucesso } from '../utils/notificacoes';

/** Motivo pelo qual o evento não aceita inscrições (ou null) */
function bloqueioInscricao(evento) {
  if (evento.status === 'cancelado') return 'Evento cancelado';
  if (evento.status === 'encerrado') return 'Evento encerrado';
  if (new Date(evento.data) < new Date()) return 'A data do evento já passou';
  if (evento.vagasDisponiveis === 0) return 'Vagas esgotadas';
  return null;
}

export default function EventoDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const confirmar = useConfirm();
  const { isAdmin } = useAuth();
  const [filtroStatus, setFiltroStatus] = useState('confirmada');
  const [editando, setEditando] = useState(false);
  const [inscrevendo, setInscrevendo] = useState(false);
  const [processando, setProcessando] = useState(null);

  const evento = useApi(() => eventosService.buscar(id), [id]);
  const inscritos = useApi(() => eventosService.inscritos(id, filtroStatus), [id, filtroStatus]);

  const recarregarTudo = () => {
    evento.recarregar();
    inscritos.recarregar();
  };

  /** Executa uma ação de inscrição mostrando loading só na linha clicada */
  const acao = async (inscricaoId, fn, mensagem) => {
    setProcessando(inscricaoId);
    try {
      await fn();
      toastSucesso(mensagem);
      recarregarTudo();
    } catch (err) {
      toastErro(err);
    } finally {
      setProcessando(null);
    }
  };

  const cancelar = async (i) => {
    const ok = await confirmar({
      titulo: 'Cancelar inscrição',
      mensagem: `Cancelar a inscrição de "${i.participante?.nome}"? A vaga será liberada.`,
      confirmarTexto: 'Cancelar inscrição',
    });
    if (ok) acao(i.inscricaoId, () => inscricoesService.cancelar(i.inscricaoId), 'Inscrição cancelada. Vaga liberada!');
  };

  const alternarPresenca = (i) =>
    acao(
      i.inscricaoId,
      () => inscricoesService.presenca(i.inscricaoId, !i.presenca),
      i.presenca ? 'Presença removida' : 'Presença registrada'
    );

  const excluir = async () => {
    const ok = await confirmar({
      titulo: 'Excluir evento',
      mensagem: `Tem certeza que deseja excluir "${evento.dados.titulo}"? Essa ação não pode ser desfeita.`,
      confirmarTexto: 'Excluir',
    });
    if (!ok) return;
    try {
      await eventosService.remover(id);
      toastSucesso('Evento excluído');
      navigate('/painel/eventos');
    } catch (err) {
      toastErro(err);
    }
  };

  const voltar = (
    <Link to="/painel/eventos" className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
      <ArrowLeft size={16} /> Eventos
    </Link>
  );

  if (evento.carregando && !evento.dados) return <Carregando texto="Carregando evento..." />;
  if (!evento.dados)
    return (
      <EmptyState
        titulo="Evento não encontrado"
        descricao={evento.erro?.message}
        acao={
          <Link to="/painel/eventos" className="text-sm font-medium text-brand-600">
            Voltar para eventos
          </Link>
        }
      />
    );

  const ev = evento.dados;
  const bloqueio = bloqueioInscricao(ev);

  const colunas = [
    {
      chave: 'participante',
      titulo: 'Participante',
      render: (i) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
            {iniciais(i.participante?.nome)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900">{i.participante?.nome || '(participante removido)'}</p>
            <p className="truncate text-xs text-slate-500">{i.participante?.email}</p>
          </div>
        </div>
      ),
    },
    { chave: 'curso', titulo: 'Curso', className: 'hidden md:table-cell', render: (i) => i.participante?.curso || '—' },
    { chave: 'dataInscricao', titulo: 'Inscrito em', className: 'hidden sm:table-cell whitespace-nowrap', render: (i) => formatarDataHora(i.dataInscricao) },
    {
      chave: 'status',
      titulo: 'Situação',
      render: (i) => (
        <div className="flex flex-wrap gap-1">
          <Badge cor={COR_STATUS[i.status]}>{STATUS_INSCRICAO[i.status]}</Badge>
          {i.status === 'confirmada' && <Badge cor={i.presenca ? 'sky' : 'slate'}>{i.presenca ? 'Presente' : 'Sem presença'}</Badge>}
        </div>
      ),
    },
    {
      chave: 'acoes',
      titulo: <span className="sr-only">Ações</span>,
      className: 'text-right',
      render: (i) =>
        i.status === 'confirmada' ? (
          <div className="flex justify-end gap-2">
            <Button
              tamanho="sm"
              variante={i.presenca ? 'secundario' : 'sucesso'}
              icone={i.presenca ? X : Check}
              carregando={processando === i.inscricaoId}
              onClick={() => alternarPresenca(i)}
            >
              {i.presenca ? 'Remover presença' : 'Marcar presença'}
            </Button>
            <Button
              tamanho="sm"
              variante="fantasma"
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
              disabled={processando === i.inscricaoId}
              onClick={() => cancelar(i)}
            >
              Cancelar
            </Button>
          </div>
        ) : null,
    },
  ];

  return (
    <>
      <PageHeader
        voltar={voltar}
        titulo={ev.titulo}
        acoes={
          <>
            <Button variante="secundario" icone={Pencil} onClick={() => setEditando(true)}>
              Editar
            </Button>
            <Button variante="secundario" icone={Trash2} className="text-red-600 hover:bg-red-50" onClick={excluir}>
              Excluir
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card titulo="Informações" className="lg:col-span-2">
          <div className="mb-4 flex flex-wrap gap-2">
            <Badge cor="brand">{CATEGORIAS[ev.categoria]}</Badge>
            <Badge cor={COR_STATUS[ev.status]}>{STATUS_EVENTO[ev.status]}</Badge>
          </div>
          {ev.descricao ? <p className="text-sm leading-relaxed text-slate-600">{ev.descricao}</p> : <p className="text-sm text-slate-400 italic">Sem descrição.</p>}
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="flex gap-3">
              <CalendarDays size={18} className="mt-0.5 shrink-0 text-brand-500" />
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Data</dt>
                <dd className="text-sm text-slate-800 first-letter:uppercase">{formatarDataLonga(ev.data)}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-brand-500" />
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Local</dt>
                <dd className="text-sm text-slate-800">{ev.local || 'A definir'}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Tag size={18} className="mt-0.5 shrink-0 text-brand-500" />
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Categoria</dt>
                <dd className="text-sm text-slate-800">{CATEGORIAS[ev.categoria]}</dd>
              </div>
            </div>
          </dl>
        </Card>

        <div className="space-y-6">
          <Card titulo="Vagas">
            <ProgressBar ocupadas={ev.vagasOcupadas} total={ev.vagas} />
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                ['Total', ev.vagas],
                ['Ocupadas', ev.vagasOcupadas],
                ['Livres', ev.vagasDisponiveis],
              ].map(([rotulo, valor]) => (
                <div key={rotulo} className="rounded-lg bg-slate-50 py-2">
                  <p className="text-lg font-semibold text-slate-900">{valor}</p>
                  <p className="text-xs text-slate-500">{rotulo}</p>
                </div>
              ))}
            </div>
            {/* Inscrição manual de outra pessoa: só o super admin (participantes se inscrevem pelo site) */}
            {isAdmin && (
              <Button className="mt-4 w-full" icone={UserPlus} disabled={!!bloqueio} onClick={() => setInscrevendo(true)} title={bloqueio || undefined}>
                Inscrever participante
              </Button>
            )}
            {bloqueio ? (
              <p className="mt-3 text-center text-xs text-slate-500">Inscrições indisponíveis: {bloqueio.toLowerCase()}</p>
            ) : (
              <Link to={`/eventos/${ev._id}`} className="mt-3 block text-center text-sm font-medium text-brand-600 hover:text-brand-700">
                Ver página pública do evento
              </Link>
            )}
          </Card>

          <Card titulo="Palestrantes">
            {ev.palestrantes?.length ? (
              <ul className="space-y-3">
                {ev.palestrantes.map((p) => (
                  <li key={p._id} className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                      {iniciais(p.nome)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">{p.nome}</p>
                      <p className="truncate text-xs text-slate-500">{p.area || p.email}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">Nenhum palestrante vinculado.</p>
            )}
          </Card>
        </div>
      </div>

      <Card
        titulo="Inscritos"
        subtitulo={inscritos.dados ? `${inscritos.dados.total} inscrição(ões)` : undefined}
        className="mt-6"
        semPadding
        acoes={
          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 text-sm" role="tablist">
            {[
              ['confirmada', 'Confirmadas'],
              ['cancelada', 'Canceladas'],
              ['todas', 'Todas'],
            ].map(([valor, rotulo]) => (
              <button
                key={valor}
                role="tab"
                aria-selected={filtroStatus === valor}
                onClick={() => setFiltroStatus(valor)}
                className={`rounded-md px-3 py-1 font-medium transition-colors ${
                  filtroStatus === valor ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {rotulo}
              </button>
            ))}
          </div>
        }
      >
        <Table
          colunas={colunas}
          chave="inscricaoId"
          dados={inscritos.dados?.inscritos}
          carregando={inscritos.carregando}
          vazio={filtroStatus === 'confirmada' ? 'Nenhum participante inscrito ainda' : 'Nenhuma inscrição nesta situação'}
        />
      </Card>

      <EventoFormModal
        aberto={editando}
        evento={ev}
        aoFechar={() => setEditando(false)}
        aoSalvar={() => {
          setEditando(false);
          recarregarTudo();
        }}
      />
      <InscreverModal
        aberto={inscrevendo}
        evento={ev}
        aoFechar={() => setInscrevendo(false)}
        aoInscrever={() => {
          setInscrevendo(false);
          setFiltroStatus('confirmada');
          recarregarTudo();
        }}
      />
    </>
  );
}
