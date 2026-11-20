import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, FilterX, MapPin, Search, Users } from 'lucide-react';
import Input, { Select } from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import { Carregando } from '../../components/ui/Spinner';
import BotaoInscricao from '../../components/BotaoInscricao';
import QrCodeModal from '../../components/QrCodeModal';
import { useApi } from '../../hooks/useApi';
import { useDebounce } from '../../hooks/useDebounce';
import { useAuth } from '../../hooks/useAuth';
import { useMinhasInscricoes } from '../../hooks/useMinhasInscricoes';
import { eventosService } from '../../services/eventosService';
import { CATEGORIAS, COR_STATUS, STATUS_EVENTO, opcoes } from '../../utils/constantes';
import { formatarDataLonga } from '../../utils/formatacao';

/** Catálogo público: visitantes navegam; participantes se inscrevem com um clique */
export default function Catalogo() {
  const { usuario } = useAuth();
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('');
  const [aba, setAba] = useState('proximos');
  const [page, setPage] = useState(1);
  const buscaDebounced = useDebounce(busca);
  const minhas = useMinhasInscricoes();

  // Calculado uma vez: "próximos" = abertos a partir de agora
  const agora = useMemo(() => new Date().toISOString(), []);

  useEffect(() => setPage(1), [buscaDebounced, categoria, aba]);

  const { dados, carregando, recarregar } = useApi(
    () =>
      eventosService.listar({
        page,
        limit: 9,
        busca: buscaDebounced,
        categoria,
        ...(aba === 'proximos' ? { status: 'aberto', dataInicio: agora, sort: 'data' } : { sort: '-data' }),
      }),
    [page, buscaDebounced, categoria, aba, agora]
  );

  const temFiltro = busca || categoria;

  return (
    <>
      <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 px-6 py-10 text-white shadow-sm sm:px-10">
        <p className="text-sm font-medium text-brand-100">UniEventos</p>
        <h1 className="mt-1 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Palestras, minicursos e workshops da universidade</h1>
        <p className="mt-3 max-w-xl text-brand-100">
          {usuario
            ? `Olá, ${usuario.nome.split(' ')[0]}! Escolha um evento e garanta sua vaga.`
            : 'Crie sua conta gratuita e inscreva-se nos eventos em poucos cliques.'}
        </p>
        {!usuario && (
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/cadastro" className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-brand-700 shadow-sm hover:bg-brand-50">
              Criar conta
            </Link>
            <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">
              Já tenho conta
            </Link>
          </div>
        )}
      </section>

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-white p-0.5 text-sm shadow-sm" role="tablist">
          {[
            ['proximos', 'Próximos eventos'],
            ['todos', 'Todos'],
          ].map(([valor, rotulo]) => (
            <button
              key={valor}
              role="tab"
              aria-selected={aba === valor}
              onClick={() => setAba(valor)}
              className={`rounded-md px-4 py-1.5 font-medium transition-colors ${aba === valor ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {rotulo}
            </button>
          ))}
        </div>
        <div className="grid flex-1 gap-3 sm:grid-cols-[1fr_220px]">
          <Input icone={Search} placeholder="Buscar evento..." value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar evento" />
          <Select placeholder="Todas as categorias" opcoes={opcoes(CATEGORIAS)} value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Categoria" />
        </div>
      </div>

      {carregando && !dados ? (
        <Carregando texto="Carregando eventos..." />
      ) : !dados?.dados.length ? (
        <div className="rounded-xl border border-slate-200 bg-white">
          <EmptyState
            icone={CalendarDays}
            titulo={temFiltro ? 'Nenhum evento encontrado' : 'Nenhum evento disponível no momento'}
            descricao={temFiltro ? 'Tente outra busca ou categoria.' : 'Volte em breve: novos eventos são publicados com frequência.'}
            acao={
              temFiltro && (
                <Button
                  variante="secundario"
                  icone={FilterX}
                  onClick={() => {
                    setBusca('');
                    setCategoria('');
                  }}
                >
                  Limpar filtros
                </Button>
              )
            }
          />
        </div>
      ) : (
        <>
          <div className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${carregando ? 'opacity-60' : ''}`}>
            {dados.dados.map((evento) => (
              <article key={evento._id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
                <div className="mb-3 flex flex-wrap gap-2">
                  <Badge cor="brand">{CATEGORIAS[evento.categoria]}</Badge>
                  {evento.status !== 'aberto' && <Badge cor={COR_STATUS[evento.status]}>{STATUS_EVENTO[evento.status]}</Badge>}
                </div>
                <Link to={`/eventos/${evento._id}`} className="group">
                  <h2 className="line-clamp-2 text-lg font-semibold text-slate-900 group-hover:text-brand-600">{evento.titulo}</h2>
                </Link>
                {evento.organizador?.nome && <p className="mt-1 text-xs text-slate-400">por {evento.organizador.nome}</p>}
                {evento.descricao && <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">{evento.descricao}</p>}
                <dl className="mt-4 space-y-1.5 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <CalendarDays size={15} className="shrink-0 text-slate-400" />
                    <dd className="first-letter:uppercase">{formatarDataLonga(evento.data)}</dd>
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
                <div className="mt-auto flex flex-col gap-2 pt-5 sm:flex-row sm:items-center">
                  <BotaoInscricao
                    evento={evento}
                    inscricao={minhas.porEvento[evento._id]}
                    processando={minhas.processando === evento._id}
                    aoInscrever={async (ev) => (await minhas.inscrever(ev)) && recarregar()}
                    className="sm:flex-1"
                  />
                  <Link to={`/eventos/${evento._id}`} className="text-center text-sm font-medium text-brand-600 hover:text-brand-700 sm:px-2">
                    Detalhes
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-8">
            <Pagination {...dados} aoMudar={setPage} />
          </div>
        </>
      )}

      {/* Ingresso com confete logo após a inscrição */}
      <QrCodeModal inscricao={minhas.ingressoNovo} nomeParticipante={usuario?.nome} comemorar aoFechar={minhas.fecharIngressoNovo} />
    </>
  );
}
