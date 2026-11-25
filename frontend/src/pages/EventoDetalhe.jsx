import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Check, ExternalLink, MapPin, Pencil, Tag, Trash2, UserPlus, X } from 'lucide-react';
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
  const { isAdmin, recarregarUsuario } = useAuth();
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
      await recarregarUsuario(); // sem nenhum evento, o painel deixa de aparecer
      navigate('/painel/eventos');
    } catch (err) {
      toastErro(err);
    }
  };

  const voltar = (
    <Link to="/painel/eventos" className="mb-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:text-ink">
      <ArrowLeft size={15} /> Meus eventos
    </Link>
  );

  if (evento.carregando && !evento.dados) return <Carregando texto="Carregando evento..." />;
  if (!evento.dados)
    return (
      <div className="rounded-2xl border border-line bg-white">
        <EmptyState
          titulo="Evento não encontrado"
          descricao={evento.erro?.message}
          acao={
            <Link to="/painel/eventos" className="text-sm font-semibold text-brand-600">
              Voltar para eventos
            </Link>
          }
        />
      </div>
    );

  const ev = evento.dados;
  const bloqueio = bloqueioInscricao(ev);
  const pad = (n) => String(n ?? 0).padStart(2, '0');

  const colunas = [
    {
      chave: 'participante',
      titulo: 'Participante',
      render: (i) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-600">
            {iniciais(i.participante?.nome)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{i.participante?.nome || '(participante removido)'}</p>
            <p className="truncate font-mono text-[11px] text-ink-subtle">{i.participante?.email}</p>
          </div>
        </div>
      ),
    },
    { chave: 'curso', titulo: 'Curso', className: 'hidden md:table-cell', render: (i) => i.participante?.curso || '—' },
    {
      chave: 'dataInscricao',
      titulo: 'Inscrito em',
      className: 'hidden sm:table-cell whitespace-nowrap font-mono text-xs',
      render: (i) => formatarDataHora(i.dataInscricao),
    },
    {
      chave: 'status',
      titulo: 'Situação',
      render: (i) => (
        <div className="flex flex-wrap gap-1.5">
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
              className="text-alpine-danger hover:bg-alpine-danger-soft hover:text-alpine-danger"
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
            <Button
              variante="secundario"
              icone={Trash2}
              className="border-alpine-danger/30 bg-alpine-danger-soft text-alpine-danger hover:bg-alpine-danger hover:text-white"
              onClick={excluir}
            >
              Excluir
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          titulo="Informações"
          acoes={
            <Link to={`/eventos/${ev._id}`} className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand-600 hover:text-brand-700">
              Ver página pública <ExternalLink size={14} />
            </Link>
          }
          className="lg:col-span-2"
        >
          <div className="mb-4 flex flex-wrap gap-2">
            <Badge cor="brand">{CATEGORIAS[ev.categoria]}</Badge>
            <Badge cor={COR_STATUS[ev.status]} className="font-mono text-[11px] uppercase">
              ● {STATUS_EVENTO[ev.status]}
            </Badge>
          </div>
          {ev.descricao ? (
            <p className="text-sm leading-relaxed text-ink-muted">{ev.descricao}</p>
          ) : (
            <p className="text-sm text-ink-subtle italic">Sem descrição.</p>
          )}
          <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
            <div className="flex gap-3">
              <CalendarDays size={18} className="mt-0.5 shrink-0 text-brand-600" />
              <div>
                <dt className="font-mono text-[10px] font-semibold tracking-[0.06em] text-ink-subtle uppercase">Data</dt>
                <dd className="mt-0.5 text-sm font-semibold text-ink first-letter:uppercase">{formatarDataLonga(ev.data)}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-brand-600" />
              <div>
                <dt className="font-mono text-[10px] font-semibold tracking-[0.06em] text-ink-subtle uppercase">Local</dt>
                <dd className="mt-0.5 text-sm font-semibold text-ink">{ev.local || 'A definir'}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Tag size={18} className="mt-0.5 shrink-0 text-brand-600" />
              <div>
                <dt className="font-mono text-[10px] font-semibold tracking-[0.06em] text-ink-subtle uppercase">Categoria</dt>
                <dd className="mt-0.5 text-sm font-semibold text-ink">{CATEGORIAS[ev.categoria]}</dd>
              </div>
            </div>
          </dl>
        </Card>

        <div className="space-y-6">
          <Card titulo="Vagas">
            <ProgressBar ocupadas={ev.vagasOcupadas} total={ev.vagas} />
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-[10px] bg-surface py-2.5">
                <p className="font-mono text-lg font-bold text-ink">{pad(ev.vagas)}</p>
                <p className="text-[11px] font-medium text-ink-muted">Total</p>
              </div>
              <div className="rounded-[10px] bg-surface py-2.5">
                <p className="font-mono text-lg font-bold text-ink">{pad(ev.vagasOcupadas)}</p>
                <p className="text-[11px] font-medium text-ink-muted">Ocupadas</p>
              </div>
              <div className="rounded-[10px] bg-brand-50 py-2.5">
                <p className="font-mono text-lg font-bold text-brand-600">{pad(ev.vagasDisponiveis)}</p>
                <p className="text-[11px] font-semibold text-brand-600">Livres</p>
              </div>
            </div>
            {isAdmin && (
              <Button className="mt-4 w-full" icone={UserPlus} disabled={!!bloqueio} onClick={() => setInscrevendo(true)} title={bloqueio || undefined}>
                Inscrever participante
              </Button>
            )}
            {bloqueio && <p className="mt-3 text-center text-xs text-ink-subtle">Inscrições indisponíveis: {bloqueio.toLowerCase()}</p>}
          </Card>

          <Card titulo="Palestrantes">
            {ev.palestrantes?.length ? (
              <ul className="space-y-3">
                {ev.palestrantes.map((p) => (
                  <li key={p._id} className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-600">
                      {iniciais(p.nome)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{p.nome}</p>
                      <p className="truncate text-xs text-ink-muted">{p.area || p.email}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-muted">Nenhum palestrante vinculado.</p>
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
          <div className="inline-flex rounded-[10px] border border-line bg-surface p-0.5 text-xs" role="tablist">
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
                className={`cursor-pointer rounded-md px-3 py-1.5 font-semibold transition-colors ${
                  filtroStatus === valor ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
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
