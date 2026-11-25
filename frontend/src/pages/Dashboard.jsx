import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CalendarDays, CheckCircle2, ClipboardList, Plus, RefreshCw, Users } from 'lucide-react';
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

/* Paleta Alpine derivada da cena para o gráfico de barras */
const CORES_GRAFICO = ['#0f6248', '#1d6fa5', '#2d8a6b', '#b45309', '#4f615b'];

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
      <div className="rounded-2xl border border-line bg-white">
        <EmptyState
          titulo="Não foi possível carregar o dashboard"
          descricao={erro.message}
          acao={
            <Button icone={RefreshCw} onClick={recarregar}>
              Tentar novamente
            </Button>
          }
        />
      </div>
    );

  const { totais, eventosPorCategoria, eventosMaisConcorridos, taxaPresencaPorEvento } = dados;

  if (totais.eventos === 0) {
    return (
      <div className="rounded-2xl border border-line bg-white">
        <EmptyState
          icone={CalendarDays}
          titulo="Bem-vindo(a) ao seu painel de organizador!"
          descricao="Aqui você cria eventos, acompanha inscrições, faz o check-in por QR code e vê os relatórios. Comece criando seu primeiro evento."
          acao={
            <Link
              to="/painel/eventos?novo=1"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              <Plus size={16} /> Criar meu primeiro evento
            </Link>
          }
        />
      </div>
    );
  }

  const presenca = taxaPresencaGeral(taxaPresencaPorEvento);
  const grafico = eventosPorCategoria.map((c) => ({ nome: CATEGORIAS[c.categoria] || c.categoria, total: c.total }));
  const pad = (n) => String(n ?? 0).padStart(2, '0');

  return (
    <>
      <PageHeader
        eyebrow="Visão Geral · 2026"
        titulo="Dashboard"
        descricao="Números consolidados dos eventos que você organiza."
        acoes={
          <>
            <Button variante="secundario" icone={RefreshCw} onClick={recarregar} carregando={carregando}>
              Atualizar
            </Button>
            <Link
              to="/painel/eventos?novo=1"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              <Plus size={16} /> Novo evento
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard titulo="Eventos" valor={pad(totais.eventos)} icone={CalendarDays} descricao="Cadastrados no painel" />
        <StatCard titulo="Participantes inscritos" valor={pad(totais.participantes)} icone={Users} cor="sky" descricao="Pessoas únicas" />
        <StatCard
          titulo="Inscrições confirmadas"
          valor={pad(totais.inscricoes.confirmadas)}
          icone={ClipboardList}
          cor="amber"
          descricao={`${totais.inscricoes.canceladas} cancelada(s)`}
        />
        <StatCard
          titulo="Taxa de presença"
          valor={formatarPercentual(presenca.taxa)}
          icone={CheckCircle2}
          destaque
          descricao={
            presenca.realizados
              ? `${presenca.presentes} de ${presenca.inscritos} em ${presenca.realizados} evento(s) realizado(s)`
              : 'Nenhum evento realizado ainda'
          }
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card
          titulo="Eventos por categoria"
          subtitulo={`Distribuição dos ${totais.eventos} evento(s) cadastrado(s)`}
          acoes={<span className="font-mono text-[11px] font-semibold text-ink-subtle uppercase">{grafico.length} categorias</span>}
          className="lg:col-span-3"
        >
          {grafico.length === 0 ? (
            <EmptyState titulo="Nenhum evento cadastrado" />
          ) : (
            <div style={{ height: Math.max(grafico.length * 52, 170) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={grafico} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#dce4e0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#73857f', fontFamily: 'JetBrains Mono' }} tickLine={false} axisLine={false} />
                  <YAxis
                    type="category"
                    dataKey="nome"
                    width={150}
                    tick={{ fontSize: 13, fill: '#0c1b17', fontWeight: 600 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#f5f7f6' }}
                    formatter={(v) => [v, 'Eventos']}
                    contentStyle={{ borderRadius: 10, border: '1px solid #dce4e0', fontSize: 13, color: '#0c1b17' }}
                  />
                  <Bar dataKey="total" radius={[0, 6, 6, 0]} maxBarSize={26}>
                    {grafico.map((_, i) => (
                      <Cell key={i} fill={CORES_GRAFICO[i % CORES_GRAFICO.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card titulo="Mais concorridos" subtitulo="Por ocupação percentual das vagas" className="lg:col-span-2">
          {eventosMaisConcorridos.length === 0 ? (
            <EmptyState titulo="Sem eventos" />
          ) : (
            <ul className="space-y-4">
              {eventosMaisConcorridos.map((e) => (
                <li key={e.eventoId}>
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <Link to={`/painel/eventos/${e.eventoId}`} className="text-[13px] font-semibold text-ink transition-colors hover:text-brand-600">
                      {e.titulo}
                    </Link>
                    <span
                      className={`shrink-0 font-mono text-xs font-bold ${
                        e.ocupacaoPercentual >= 100 ? 'text-alpine-danger' : 'text-brand-600'
                      }`}
                    >
                      {formatarPercentual(e.ocupacaoPercentual)}
                    </span>
                  </div>
                  <ProgressBar ocupadas={e.inscritos} total={e.vagas} compacto />
                  <p className="mt-1 font-mono text-[11px] text-ink-subtle">
                    {e.inscritos}/{e.vagas} vagas · {formatarDataHora(e.data)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card
        titulo="Taxa de presença por evento"
        acoes={
          taxaPresencaPorEvento.length > 0 && (
            <span className="font-mono text-[11px] font-semibold text-ink-subtle uppercase">
              {taxaPresencaPorEvento.length} evento(s) com inscrições
            </span>
          )
        }
        className="mt-6"
        semPadding
      >
        {taxaPresencaPorEvento.length === 0 ? (
          <EmptyState titulo="Nenhum evento com inscrições" />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-line text-sm">
              <thead className="bg-surface text-left font-mono text-[11px] font-semibold tracking-[0.06em] text-ink-subtle uppercase">
                <tr>
                  <th className="px-5 py-3">Evento</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Inscritos</th>
                  <th className="px-5 py-3 text-right">Presentes</th>
                  <th className="w-52 px-5 py-3">Presença</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-white">
                {taxaPresencaPorEvento.map((e) => (
                  <tr key={e.eventoId} className="transition-colors hover:bg-surface/70">
                    <td className="px-5 py-3.5">
                      <Link to={`/painel/eventos/${e.eventoId}`} className="font-semibold text-ink transition-colors hover:text-brand-600">
                        {e.titulo}
                      </Link>
                      <p className="font-mono text-[11px] text-ink-subtle">{formatarDataHora(e.data)}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge cor={COR_STATUS[e.status]}>{STATUS_EVENTO[e.status]}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-ink">{pad(e.inscritos)}</td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-brand-600">{pad(e.presentes)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-hover">
                          <div className="h-full rounded-full bg-brand-600" style={{ width: `${e.taxaPresencaPercentual}%` }} />
                        </div>
                        <span className="w-12 text-right font-mono text-xs font-bold text-ink">
                          {formatarPercentual(e.taxaPresencaPercentual)}
                        </span>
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
