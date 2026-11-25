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

/** Catálogo público Alpine: visitantes navegam; participantes se inscrevem com um clique */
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
  const lista = dados?.dados || [];
  const destaque = useMemo(() => lista.find((e) => e.status === 'aberto') || lista[0] || null, [lista]);
  const vagasLivres = useMemo(() => lista.reduce((s, e) => s + (e.status === 'aberto' ? Math.max((e.vagas || 0) - (e.vagasOcupadas || 0), 0) : 0), 0), [lista]);
  const pad = (n) => String(n).padStart(2, '0');

  return (
    <>
      {/* Hero Editorial Assimétrico */}
      <section className="mb-8 rounded-2xl border border-line bg-white p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-stretch lg:gap-12">
          <div className="flex flex-1 flex-col justify-between gap-7">
            <div>
              <div className="mb-4 flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-brand-600" />
                <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-brand-600 uppercase">
                  Agenda Acadêmica · Semestre 2026
                </span>
              </div>
              <h1 className="max-w-2xl text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-[42px] sm:leading-[48px]">
                Palestras, minicursos e workshops da universidade.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted">
                {usuario
                  ? `Olá, ${usuario.nome.split(' ')[0]}! Explore os encontros abertos no campus, garanta sua vaga em um clique e apresente seu ingresso QR na entrada.`
                  : 'Crie sua conta gratuita para se inscrever nos eventos em poucos cliques, emitir seu ingresso QR ou organizar seus próprios encontros.'}
              </p>
              {!usuario && (
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/cadastro"
                    className="inline-flex h-11 items-center rounded-[10px] bg-brand-600 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-700"
                  >
                    Criar conta gratuita
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex h-11 items-center rounded-[10px] border border-line-strong bg-white px-5 text-sm font-semibold text-ink transition-colors hover:bg-surface"
                  >
                    Já tenho conta
                  </Link>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-6 border-t border-line pt-5 sm:gap-8">
              <div>
                <p className="font-mono text-xl font-bold text-ink">{dados ? pad(dados.total || 0) : '—'}</p>
                <p className="text-xs font-medium text-ink-muted">{aba === 'proximos' ? 'Próximos eventos' : 'Eventos no catálogo'}</p>
              </div>
              <div className="h-8 w-px bg-line" />
              <div>
                <p className="font-mono text-xl font-bold text-ink">{dados ? vagasLivres : '—'}</p>
                <p className="text-xs font-medium text-ink-muted">Vagas livres listadas</p>
              </div>
              <div className="hidden h-8 w-px bg-line sm:block" />
              <div className="hidden sm:block">
                <p className="font-mono text-xl font-bold text-brand-600">QR</p>
                <p className="text-xs font-medium text-ink-muted">Check-in instantâneo</p>
              </div>
            </div>
          </div>

          {destaque && (
            <div className="flex w-full flex-col justify-between gap-6 rounded-2xl bg-brand-600 p-6 text-white lg:w-[400px] lg:shrink-0 lg:p-7">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-brand-200 uppercase">Em destaque · Próximo</span>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-white">{CATEGORIAS[destaque.categoria]}</span>
                </div>
                <h2 className="line-clamp-2 text-xl font-bold tracking-[-0.025em] text-white sm:text-2xl">{destaque.titulo}</h2>
                {destaque.descricao && <p className="line-clamp-3 text-sm leading-relaxed text-brand-100">{destaque.descricao}</p>}
              </div>

              <div className="space-y-4 border-t border-white/20 pt-4">
                <div className="flex items-center justify-between gap-2 font-mono text-xs text-brand-100">
                  <span className="truncate uppercase">{destaque.local || 'Campus principal'}</span>
                  <span className="shrink-0 font-semibold text-white">
                    {pad(destaque.vagasOcupadas || 0)}/{pad(destaque.vagas || 0)}
                  </span>
                </div>
                <Link
                  to={`/eventos/${destaque._id}`}
                  className="flex h-11 w-full items-center justify-center rounded-[10px] bg-white text-sm font-bold text-ink transition-colors hover:bg-brand-50"
                >
                  Ver detalhes e ingresso
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Barra de filtros */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex w-full shrink-0 rounded-[10px] border border-line bg-white p-1 text-sm sm:w-auto" role="tablist">
          {[
            ['proximos', 'Próximos eventos'],
            ['todos', 'Todos'],
          ].map(([valor, rotulo]) => (
            <button
              key={valor}
              role="tab"
              aria-selected={aba === valor}
              onClick={() => setAba(valor)}
              className={`flex-1 cursor-pointer rounded-md px-4 py-2 text-[13px] font-semibold transition-colors sm:flex-none ${
                aba === valor ? 'bg-ink text-white' : 'text-ink-muted hover:bg-surface hover:text-ink'
              }`}
            >
              {rotulo}
            </button>
          ))}
        </div>
        <div className="grid flex-1 gap-3 sm:grid-cols-[1fr_230px] lg:max-w-2xl">
          <Input icone={Search} placeholder="Buscar evento por título ou tema..." value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar evento" />
          <Select placeholder="Todas as categorias" opcoes={opcoes(CATEGORIAS)} value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Categoria" />
        </div>
      </div>

      {/* Grid de eventos */}
      {carregando && !dados ? (
        <Carregando texto="Carregando eventos..." />
      ) : !lista.length ? (
        <div className="rounded-2xl border border-line bg-white">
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
            {lista.map((evento) => {
              const inscricao = minhas.porEvento[evento._id];
              const esgotado = evento.status === 'aberto' && evento.vagasDisponiveis === 0;
              return (
                <article
                  key={evento._id}
                  className="flex flex-col justify-between gap-5 rounded-2xl border border-line bg-white p-6 transition-colors hover:border-line-strong"
                >
                  <div>
                    <div className="mb-3.5 flex items-center justify-between gap-2">
                      <Badge cor="brand">{CATEGORIAS[evento.categoria]}</Badge>
                      {inscricao ? (
                        <span className="font-mono text-[11px] font-semibold tracking-[0.04em] text-brand-600 uppercase">Inscrito</span>
                      ) : evento.status !== 'aberto' ? (
                        <Badge cor={COR_STATUS[evento.status]} className="font-mono text-[11px] uppercase">
                          {STATUS_EVENTO[evento.status]}
                        </Badge>
                      ) : esgotado ? (
                        <Badge cor="red" className="font-mono text-[11px] uppercase">
                          Esgotado
                        </Badge>
                      ) : (
                        <span className="font-mono text-[11px] font-semibold tracking-[0.04em] text-ink-subtle uppercase">Aberto</span>
                      )}
                    </div>

                    <Link to={`/eventos/${evento._id}`} className="group block">
                      <h2
                        className={`line-clamp-2 text-[19px] leading-[25px] font-bold tracking-[-0.02em] transition-colors group-hover:text-brand-600 ${
                          evento.status === 'cancelado' ? 'text-ink-muted' : 'text-ink'
                        }`}
                      >
                        {evento.titulo}
                      </h2>
                    </Link>
                    {evento.organizador?.nome && <p className="mt-1 text-xs font-medium text-ink-subtle">por {evento.organizador.nome}</p>}
                    {evento.descricao && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">{evento.descricao}</p>}

                    <dl className="mt-4 space-y-2 text-[13px] font-medium text-ink-muted">
                      <div className="flex items-center gap-2.5">
                        <CalendarDays size={15} className="shrink-0 text-ink-subtle" />
                        <dd className="first-letter:uppercase">{formatarDataLonga(evento.data)}</dd>
                      </div>
                      {evento.local && (
                        <div className="flex items-center gap-2.5">
                          <MapPin size={15} className="shrink-0 text-ink-subtle" />
                          <dd className="truncate">{evento.local}</dd>
                        </div>
                      )}
                      {evento.palestrantes?.length > 0 && (
                        <div className="flex items-center gap-2.5">
                          <Users size={15} className="shrink-0 text-ink-subtle" />
                          <dd className="truncate">{evento.palestrantes.map((p) => p.nome).join(', ')}</dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  <div className="space-y-4">
                    <ProgressBar ocupadas={evento.vagasOcupadas} total={evento.vagas} />
                    <div className="flex items-center gap-3 border-t border-line pt-4">
                      <BotaoInscricao
                        evento={evento}
                        inscricao={inscricao}
                        processando={minhas.processando === evento._id}
                        aoInscrever={async (ev) => (await minhas.inscrever(ev)) && recarregar()}
                        className="flex-1"
                      />
                      <Link to={`/eventos/${evento._id}`} className="px-2 text-[13px] font-semibold text-ink transition-colors hover:text-brand-600">
                        Detalhes
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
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
