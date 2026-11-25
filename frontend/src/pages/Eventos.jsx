import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, FilterX, MapPin, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input, { Select } from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import Pagination from '../components/ui/Pagination';
import EmptyState from '../components/ui/EmptyState';
import { Carregando } from '../components/ui/Spinner';
import EventoFormModal from '../components/EventoFormModal';
import { useApi } from '../hooks/useApi';
import { useDebounce } from '../hooks/useDebounce';
import { useConfirm } from '../hooks/useConfirm';
import { useAuth } from '../hooks/useAuth';
import { eventosService } from '../services/eventosService';
import { CATEGORIAS, COR_STATUS, STATUS_EVENTO, opcoes } from '../utils/constantes';
import { formatarDataHora } from '../utils/formatacao';
import { toastErro, toastSucesso } from '../utils/notificacoes';

const FILTROS_INICIAIS = { busca: '', categoria: '', status: '', local: '', dataInicio: '', dataFim: '' };

const ORDENACOES = [
  { value: 'data', label: 'Data (mais próximos)' },
  { value: '-data', label: 'Data (mais distantes)' },
  { value: 'titulo', label: 'Título (A–Z)' },
  { value: '-vagas', label: 'Mais vagas' },
  { value: '-createdAt', label: 'Cadastrados recentemente' },
];

function EventoCard({ evento, aoEditar, aoExcluir }) {
  const esgotado = evento.status === 'aberto' && evento.vagasDisponiveis === 0;
  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-white p-5 transition-colors hover:border-line-strong">
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge cor="brand">{CATEGORIAS[evento.categoria]}</Badge>
          <Badge cor={esgotado ? 'red' : COR_STATUS[evento.status]}>{esgotado ? 'Esgotado' : STATUS_EVENTO[evento.status]}</Badge>
        </div>

        <Link to={`/painel/eventos/${evento._id}`} className="group block">
          <h3
            className={`line-clamp-2 text-[17px] leading-[23px] font-bold tracking-[-0.02em] transition-colors group-hover:text-brand-600 ${
              evento.status === 'cancelado' ? 'text-ink-muted' : 'text-ink'
            }`}
          >
            {evento.titulo}
          </h3>
        </Link>

        <dl className="mt-3 space-y-1.5 text-[13px] text-ink-muted">
          <div className="flex items-center gap-2">
            <CalendarDays size={14} className="shrink-0 text-ink-subtle" />
            <dd className="font-mono text-xs">{formatarDataHora(evento.data)}</dd>
          </div>
          {evento.local && (
            <div className="flex items-center gap-2">
              <MapPin size={14} className="shrink-0 text-ink-subtle" />
              <dd className="truncate">{evento.local}</dd>
            </div>
          )}
          {evento.palestrantes?.length > 0 && (
            <div className="flex items-center gap-2">
              <Users size={14} className="shrink-0 text-ink-subtle" />
              <dd className="truncate">{evento.palestrantes.map((p) => p.nome).join(', ')}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="space-y-4">
        <ProgressBar ocupadas={evento.vagasOcupadas} total={evento.vagas} />
        <div className="flex items-center gap-2 border-t border-line pt-3.5">
          <Link to={`/painel/eventos/${evento._id}`} className="mr-auto text-[13px] font-bold text-brand-600 transition-colors hover:text-brand-700">
            Ver detalhes →
          </Link>
          <Button
            variante="fantasma"
            tamanho="icone"
            icone={Pencil}
            className="bg-surface text-ink-muted hover:bg-surface-hover hover:text-ink"
            onClick={() => aoEditar(evento)}
            aria-label="Editar evento"
            title="Editar"
          />
          <Button
            variante="fantasma"
            tamanho="icone"
            icone={Trash2}
            className="bg-alpine-danger-soft text-alpine-danger hover:bg-alpine-danger hover:text-white"
            onClick={() => aoExcluir(evento)}
            aria-label="Excluir evento"
            title="Excluir"
          />
        </div>
      </div>
    </article>
  );
}

export default function Eventos() {
  const confirmar = useConfirm();
  const { isAdmin, recarregarUsuario } = useAuth();
  const [params, setParams] = useSearchParams();
  const [filtros, setFiltros] = useState(FILTROS_INICIAIS);
  const [sort, setSort] = useState('data');
  const [page, setPage] = useState(1);
  const [editando, setEditando] = useState(() => (params.get('novo') ? {} : null));

  useEffect(() => {
    if (params.get('novo')) setParams({}, { replace: true });
  }, [params, setParams]);

  const busca = useDebounce(filtros.busca);
  const local = useDebounce(filtros.local);
  const { categoria, status, dataInicio, dataFim } = filtros;

  useEffect(() => setPage(1), [busca, local, categoria, status, dataInicio, dataFim, sort]);

  const periodoInvalido = dataInicio && dataFim && dataInicio > dataFim;

  const { dados, carregando, recarregar } = useApi(
    () =>
      periodoInvalido
        ? Promise.resolve(null)
        : eventosService.listar({ page, limit: 9, sort, busca, local, categoria, status, dataInicio, dataFim, meus: isAdmin ? undefined : true }),
    [page, sort, busca, local, categoria, status, dataInicio, dataFim, isAdmin]
  );

  const alterar = (campo) => (e) => setFiltros((f) => ({ ...f, [campo]: e.target.value }));
  const temFiltro = Object.values(filtros).some(Boolean);

  const excluir = async (evento) => {
    const ok = await confirmar({
      titulo: 'Excluir evento',
      mensagem: `Tem certeza que deseja excluir "${evento.titulo}"? Eventos com inscrições confirmadas não podem ser excluídos.`,
      confirmarTexto: 'Excluir',
    });
    if (!ok) return;
    try {
      await eventosService.remover(evento._id);
      toastSucesso('Evento excluído');
      // Atualiza quantos eventos a pessoa organiza: sem nenhum, ela deixa de ter painel
      await recarregarUsuario();
      if (dados?.dados.length === 1 && page > 1) setPage(page - 1);
      else recarregar();
    } catch (err) {
      toastErro(err);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow={dados ? `Gestão · ${String(dados.total).padStart(2, '0')} Eventos` : 'Gestão de Eventos'}
        titulo={isAdmin ? 'Todos os eventos' : 'Meus eventos'}
        descricao={isAdmin ? 'Eventos de todos os organizadores da plataforma.' : 'Eventos que você organiza — edite detalhes, acompanhe vagas e gerencie inscritos.'}
        acoes={
          <Button icone={Plus} onClick={() => setEditando({})}>
            Novo evento
          </Button>
        }
      />

      <Card className="mb-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            className="sm:col-span-2"
            icone={Search}
            placeholder="Buscar pelo título..."
            value={filtros.busca}
            onChange={alterar('busca')}
            aria-label="Buscar pelo título"
          />
          <Select placeholder="Todas as categorias" opcoes={opcoes(CATEGORIAS)} value={categoria} onChange={alterar('categoria')} aria-label="Categoria" />
          <Select placeholder="Todos os status" opcoes={opcoes(STATUS_EVENTO)} value={status} onChange={alterar('status')} aria-label="Status" />
          <Input icone={MapPin} placeholder="Local" value={filtros.local} onChange={alterar('local')} aria-label="Local" />
          <Input type="date" value={dataInicio} onChange={alterar('dataInicio')} aria-label="Data inicial" title="De" />
          <Input
            type="date"
            value={dataFim}
            onChange={alterar('dataFim')}
            aria-label="Data final"
            title="Até"
            erro={periodoInvalido ? 'Data final antes da inicial' : undefined}
          />
          <Select opcoes={ORDENACOES} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar por" />
        </div>
        {temFiltro && (
          <div className="mt-3 flex justify-end">
            <Button variante="fantasma" tamanho="sm" icone={FilterX} onClick={() => setFiltros(FILTROS_INICIAIS)}>
              Limpar filtros
            </Button>
          </div>
        )}
      </Card>

      {carregando && !dados ? (
        <Carregando texto="Carregando eventos..." />
      ) : !dados?.dados.length ? (
        <Card>
          <EmptyState
            icone={CalendarDays}
            titulo={temFiltro ? 'Nenhum evento encontrado' : 'Você ainda não criou eventos'}
            descricao={temFiltro ? 'Tente ajustar ou limpar os filtros.' : 'Crie seu primeiro evento: ele aparece no site e as pessoas já podem se inscrever.'}
            acao={
              temFiltro ? (
                <Button variante="secundario" icone={FilterX} onClick={() => setFiltros(FILTROS_INICIAIS)}>
                  Limpar filtros
                </Button>
              ) : (
                <Button icone={Plus} onClick={() => setEditando({})}>
                  Novo evento
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <>
          <div className={`grid gap-5 sm:grid-cols-2 xl:grid-cols-3 ${carregando ? 'opacity-60' : ''}`}>
            {dados.dados.map((evento) => (
              <EventoCard key={evento._id} evento={evento} aoEditar={setEditando} aoExcluir={excluir} />
            ))}
            {!temFiltro && page === 1 && (
              <button
                type="button"
                onClick={() => setEditando({})}
                className="flex min-h-[240px] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-line-strong bg-surface p-6 text-center transition-colors hover:border-brand-600 hover:bg-brand-50/40"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                  <Plus size={22} />
                </div>
                <span className="text-[15px] font-bold text-ink">Criar novo evento</span>
                <span className="max-w-[220px] text-xs leading-relaxed text-ink-muted">
                  Publique uma palestra, workshop ou minicurso no catálogo público.
                </span>
              </button>
            )}
          </div>
          <div className="mt-6">
            <Pagination {...dados} aoMudar={setPage} />
          </div>
        </>
      )}

      <EventoFormModal
        aberto={editando !== null}
        evento={editando}
        aoFechar={() => setEditando(null)}
        aoSalvar={() => {
          setEditando(null);
          recarregar();
          recarregarUsuario();
        }}
      />
    </>
  );
}
