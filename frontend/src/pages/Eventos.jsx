import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge cor="brand">{CATEGORIAS[evento.categoria]}</Badge>
        <Badge cor={COR_STATUS[evento.status]}>{STATUS_EVENTO[evento.status]}</Badge>
      </div>

      <Link to={`/admin/eventos/${evento._id}`} className="group">
        <h3 className="line-clamp-2 text-base font-semibold text-slate-900 group-hover:text-brand-600">{evento.titulo}</h3>
      </Link>

      <dl className="mt-3 space-y-1.5 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <CalendarDays size={15} className="shrink-0 text-slate-400" />
          <dd>{formatarDataHora(evento.data)}</dd>
        </div>
        {evento.local && (
          <div className="flex items-center gap-2">
            <MapPin size={15} className="shrink-0 text-slate-400" />
            <dd className="truncate">{evento.local}</dd>
          </div>
        )}
        {evento.palestrantes?.length > 0 && (
          <div className="flex items-center gap-2">
            <Users size={15} className="shrink-0 text-slate-400" />
            <dd className="truncate">{evento.palestrantes.map((p) => p.nome).join(', ')}</dd>
          </div>
        )}
      </dl>

      <div className="mt-4">
        <ProgressBar ocupadas={evento.vagasOcupadas} total={evento.vagas} />
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4">
        <Link
          to={`/admin/eventos/${evento._id}`}
          className="mr-auto text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          Ver detalhes →
        </Link>
        <Button variante="fantasma" tamanho="icone" icone={Pencil} onClick={() => aoEditar(evento)} aria-label="Editar evento" title="Editar" />
        <Button
          variante="fantasma"
          tamanho="icone"
          icone={Trash2}
          className="hover:bg-red-50 hover:text-red-600"
          onClick={() => aoExcluir(evento)}
          aria-label="Excluir evento"
          title="Excluir"
        />
      </div>
    </article>
  );
}

export default function Eventos() {
  const confirmar = useConfirm();
  const [filtros, setFiltros] = useState(FILTROS_INICIAIS);
  const [sort, setSort] = useState('data');
  const [page, setPage] = useState(1);
  const [editando, setEditando] = useState(null);

  // Campos de texto aguardam o usuário parar de digitar
  const busca = useDebounce(filtros.busca);
  const local = useDebounce(filtros.local);
  const { categoria, status, dataInicio, dataFim } = filtros;

  useEffect(() => setPage(1), [busca, local, categoria, status, dataInicio, dataFim, sort]);

  const periodoInvalido = dataInicio && dataFim && dataInicio > dataFim;

  const { dados, carregando, recarregar } = useApi(
    () =>
      periodoInvalido
        ? Promise.resolve(null)
        : eventosService.listar({ page, limit: 9, sort, busca, local, categoria, status, dataInicio, dataFim }),
    [page, sort, busca, local, categoria, status, dataInicio, dataFim]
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
      if (dados?.dados.length === 1 && page > 1) setPage(page - 1);
      else recarregar();
    } catch (err) {
      toastErro(err);
    }
  };

  return (
    <>
      <PageHeader
        titulo="Eventos"
        descricao="Palestras, minicursos, workshops e semanas de tecnologia"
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
            titulo={temFiltro ? 'Nenhum evento encontrado' : 'Nenhum evento cadastrado'}
            descricao={temFiltro ? 'Tente ajustar ou limpar os filtros.' : 'Crie o primeiro evento para começar.'}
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
          <div className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${carregando ? 'opacity-60' : ''}`}>
            {dados.dados.map((evento) => (
              <EventoCard key={evento._id} evento={evento} aoEditar={setEditando} aoExcluir={excluir} />
            ))}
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
        }}
      />
    </>
  );
}
