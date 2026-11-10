import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CalendarDays, CheckCircle2, ClipboardList, RefreshCw, Users } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card, { StatCard } from '../components/ui/Card';
import Button from '../components/ui/Button';
import ProgressBar from '../components/ui/ProgressBar';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import { Carregando } from '../components/ui/Spinner';
import { useApi } from '../hooks/useApi';
import { relatoriosService } from '../services/relatoriosService';
import { CATEGORIAS, COR_STATUS, STATUS_EVENTO } from '../utils/constantes';
import { formatarDataHora, formatarPercentual } from '../utils/formatacao';

const CORES_GRAFICO = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899'];

/**
 * Taxa de presença geral: considera só eventos que já aconteceram
 * (eventos futuros ainda não tiveram presença registrada).
 */
function taxaPresencaGeral(eventos = []) {
  const realizados = eventos.filter((e) => new Date(e.data) <= new Date() || e.status === 'encerrado');
  const inscritos = realizados.reduce((s, e) => s + e.inscritos, 0);
  const presentes = realizados.reduce((s, e) => s + e.presentes, 0);
  return { taxa: inscritos ? (presentes / inscritos) * 100 : 0, realizados: realizados.length, presentes, inscritos };
}

export default function Dashboard() {
  const { dados, carregando, erro, recarregar } = useApi(() => relatoriosService.resumo(5), []);

  if (carregando && !dados) return <Carregando texto="Carregando indicadores..." />;
  if (erro && !dados)
    return (
      <EmptyState
        titulo="Não foi possível carregar o dashboard"
        descricao={erro.message}
        acao={
          <Button icone={RefreshCw} onClick={recarregar}>
            Tentar novamente
          </Button>
        }
      />
    );

  const { totais, eventosPorCategoria, eventosMaisConcorridos, taxaPresencaPorEvento } = dados;

  // Primeiro acesso: ainda não organiza nenhum evento
  if (totais.eventos === 0) {
    return (
      <EmptyState
        icone={CalendarDays}
        titulo="Bem-vindo(a) ao seu painel de organizador!"
        descricao="Aqui você cria eventos, acompanha inscrições, faz o check-in por QR code e vê os relatórios. Comece criando seu primeiro evento."
        acao={
          <Link to="/painel/eventos?novo=1" className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white shadow-sm hover:bg-brand-700">
            Criar meu primeiro evento
          </Link>
        }
      />
    );
  }
  const presenca = taxaPresencaGeral(taxaPresencaPorEvento);
  const grafico = eventosPorCategoria.map((c) => ({ nome: CATEGORIAS[c.categoria] || c.categoria, total: c.total }));

  return (
    <>
      <PageHeader
        titulo="Dashboard"
        descricao="Números dos eventos que você organiza"
        acoes={
          <Button variante="secundario" icone={RefreshCw} onClick={recarregar} carregando={carregando}>
            Atualizar
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard titulo="Eventos" valor={totais.eventos} icone={CalendarDays} />
        <StatCard titulo="Participantes inscritos" valor={totais.participantes} icone={Users} cor="sky" />
        <StatCard
          titulo="Inscrições confirmadas"
          valor={totais.inscricoes.confirmadas}
          icone={ClipboardList}
          cor="amber"
          descricao={`${totais.inscricoes.canceladas} cancelada(s)`}
        />
        <StatCard
          titulo="Taxa de presença"
          valor={formatarPercentual(presenca.taxa)}
          icone={CheckCircle2}
          cor="green"
          descricao={
            presenca.realizados
              ? `${presenca.presentes} de ${presenca.inscritos} inscritos em ${presenca.realizados} evento(s) realizado(s)`
              : 'Nenhum evento realizado ainda'
          }
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card titulo="Eventos por categoria" className="lg:col-span-3">
          {grafico.length === 0 ? (
            <EmptyState titulo="Nenhum evento cadastrado" />
          ) : (
            // Barras horizontais: nomes longos de categoria cabem sem sobrepor
            <div style={{ height: Math.max(grafico.length * 52, 160) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={grafico} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={false} />
                  <YAxis
                    type="category"
                    dataKey="nome"
                    width={150}
                    tick={{ fontSize: 13, fill: '#334155' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#f1f5f9' }}
                    formatter={(v) => [v, 'Eventos']}
                    contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
                  />
                  <Bar dataKey="total" radius={[0, 6, 6, 0]} maxBarSize={28}>
                    {grafico.map((_, i) => (
                      <Cell key={i} fill={CORES_GRAFICO[i % CORES_GRAFICO.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card titulo="Mais concorridos" subtitulo="Por ocupação das vagas" className="lg:col-span-2">
          {eventosMaisConcorridos.length === 0 ? (
            <EmptyState titulo="Sem eventos" />
          ) : (
            <ul className="space-y-4">
              {eventosMaisConcorridos.map((e) => (
                <li key={e.eventoId}>
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <Link to={`/painel/eventos/${e.eventoId}`} className="text-sm font-medium text-slate-800 hover:text-brand-600">
                      {e.titulo}
                    </Link>
                    <span className="shrink-0 text-xs font-semibold text-slate-600">{formatarPercentual(e.ocupacaoPercentual)}</span>
                  </div>
                  <ProgressBar ocupadas={e.inscritos} total={e.vagas} compacto />
                  <p className="mt-1 text-xs text-slate-500">
                    {e.inscritos}/{e.vagas} vagas · {formatarDataHora(e.data)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card titulo="Taxa de presença por evento" className="mt-6" semPadding>
        {taxaPresencaPorEvento.length === 0 ? (
          <EmptyState titulo="Nenhum evento com inscrições" />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Evento</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Inscritos</th>
                  <th className="px-4 py-3 text-right">Presentes</th>
                  <th className="w-48 px-4 py-3">Presença</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {taxaPresencaPorEvento.map((e) => (
                  <tr key={e.eventoId} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <Link to={`/painel/eventos/${e.eventoId}`} className="font-medium text-slate-800 hover:text-brand-600">
                        {e.titulo}
                      </Link>
                      <p className="text-xs text-slate-500">{formatarDataHora(e.data)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge cor={COR_STATUS[e.status]}>{STATUS_EVENTO[e.status]}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">{e.inscritos}</td>
                    <td className="px-4 py-3 text-right">{e.presentes}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${e.taxaPresencaPercentual}%` }} />
                        </div>
                        <span className="w-12 text-right text-xs font-medium text-slate-600">{formatarPercentual(e.taxaPresencaPercentual)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
