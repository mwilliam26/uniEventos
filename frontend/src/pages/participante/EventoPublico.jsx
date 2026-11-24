import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, CheckCircle2, MapPin, QrCode, Tag } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import EmptyState from '../../components/ui/EmptyState';
import { Carregando } from '../../components/ui/Spinner';
import BotaoInscricao from '../../components/BotaoInscricao';
import QrCodeModal from '../../components/QrCodeModal';
import { useAuth } from '../../hooks/useAuth';
import { useApi } from '../../hooks/useApi';
import { useConfirm } from '../../hooks/useConfirm';
import { useMinhasInscricoes } from '../../hooks/useMinhasInscricoes';
import { eventosService } from '../../services/eventosService';
import { CATEGORIAS, COR_STATUS, STATUS_EVENTO } from '../../utils/constantes';
import { formatarCodigo } from '../../utils/codigo';
import { formatarDataLonga, iniciais } from '../../utils/formatacao';

export default function EventoPublico() {
  const { id } = useParams();
  const confirmar = useConfirm();
  const { dados: evento, carregando, erro, recarregar } = useApi(() => eventosService.buscar(id), [id]);
  const minhas = useMinhasInscricoes();
  const { usuario } = useAuth();
  const [qrAberto, setQrAberto] = useState(false);

  if (carregando && !evento) return <Carregando texto="Carregando evento..." />;
  if (!evento)
    return (
      <div className="rounded-2xl border border-line bg-white">
        <EmptyState
          titulo="Evento não encontrado"
          descricao={erro?.message}
          acao={
            <Link to="/" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              Ver todos os eventos
            </Link>
          }
        />
      </div>
    );

  const inscricao = minhas.porEvento[evento._id];
  const futuro = new Date(evento.data) > new Date();
  const pad = (n) => String(n ?? 0).padStart(2, '0');

  const inscrever = async (ev) => {
    if (await minhas.inscrever(ev)) recarregar();
  };

  const cancelar = async () => {
    const ok = await confirmar({
      titulo: 'Cancelar inscrição',
      mensagem: `Deseja cancelar sua inscrição em "${evento.titulo}"? Sua vaga será liberada para outra pessoa.`,
      confirmarTexto: 'Cancelar inscrição',
    });
    if (ok && (await minhas.cancelar(evento))) recarregar();
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink">
          <ArrowLeft size={16} /> Todos os eventos
        </Link>
        <span className="font-mono text-[11px] font-medium tracking-[0.06em] text-ink-subtle uppercase">
          Evento · {CATEGORIAS[evento.categoria]}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-line bg-white p-6 sm:p-9">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <Badge cor="brand">{CATEGORIAS[evento.categoria]}</Badge>
                <Badge cor={COR_STATUS[evento.status]} className="font-mono text-[11px] uppercase">
                  ● {STATUS_EVENTO[evento.status]}
                </Badge>
              </div>
              <span className="font-mono text-[11px] font-medium tracking-[0.04em] text-ink-subtle uppercase">Presencial · Gratuito</span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl sm:leading-[42px]">{evento.titulo}</h1>
            {evento.organizador?.nome && <p className="mt-2 text-sm font-medium text-ink-muted">Organizado por {evento.organizador.nome}</p>}

            {evento.descricao ? (
              <p className="mt-5 text-[15px] leading-relaxed whitespace-pre-line text-ink-muted">{evento.descricao}</p>
            ) : (
              <p className="mt-5 text-sm text-ink-subtle italic">Sem descrição informada.</p>
            )}

            <dl className="mt-7 grid gap-5 border-t border-line pt-6 sm:grid-cols-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-50 text-brand-600">
                  <CalendarDays size={18} />
                </div>
                <div className="min-w-0">
                  <dt className="font-mono text-[10px] font-semibold tracking-[0.06em] text-ink-subtle uppercase">Quando</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-ink first-letter:uppercase">{formatarDataLonga(evento.data)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-50 text-brand-600">
                  <MapPin size={18} />
                </div>
                <div className="min-w-0">
                  <dt className="font-mono text-[10px] font-semibold tracking-[0.06em] text-ink-subtle uppercase">Onde</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-ink">{evento.local || 'A definir'}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-50 text-brand-600">
                  <Tag size={18} />
                </div>
                <div className="min-w-0">
                  <dt className="font-mono text-[10px] font-semibold tracking-[0.06em] text-ink-subtle uppercase">Categoria</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-ink">{CATEGORIAS[evento.categoria]}</dd>
                </div>
              </div>
            </dl>
          </section>

          <Card
            titulo="Palestrantes"
            acoes={
              evento.palestrantes?.length > 0 && (
                <span className="font-mono text-[11px] font-semibold text-ink-subtle uppercase">
                  {pad(evento.palestrantes.length)} {evento.palestrantes.length === 1 ? 'convidado(a)' : 'convidados'}
                </span>
              )
            }
          >
            {evento.palestrantes?.length ? (
              <ul className="space-y-3">
                {evento.palestrantes.map((p) => (
                  <li key={p._id} className="flex items-start gap-4 rounded-xl border border-line bg-surface p-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                      {iniciais(p.nome)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-ink">{p.nome}</p>
                        {p.area && (
                          <span className="rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-medium text-ink-muted">{p.area}</span>
                        )}
                      </div>
                      {p.bio && <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{p.bio}</p>}
                      {p.email && <p className="mt-1.5 font-mono text-xs text-ink-subtle">{p.email}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-muted">Palestrantes a confirmar.</p>
            )}
          </Card>
        </div>

        <div className="space-y-5 lg:sticky lg:top-24">
          <Card
            titulo="Inscrição"
            acoes={<span className="font-mono text-[11px] font-semibold text-brand-600 uppercase">Gratuita</span>}
          >
            {inscricao && (
              <div className="mb-5 flex items-center gap-3 rounded-[10px] border border-brand-200 bg-brand-50 px-4 py-3">
                <CheckCircle2 size={20} className="shrink-0 text-brand-600" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-brand-600">Você está inscrito(a)</p>
                  {inscricao.codigo && <p className="font-mono text-xs text-ink-muted">Código: {formatarCodigo(inscricao.codigo)}</p>}
                </div>
              </div>
            )}

            <ProgressBar ocupadas={evento.vagasOcupadas} total={evento.vagas} />

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-[10px] bg-surface py-2.5">
                <p className="font-mono text-lg font-bold text-ink">{pad(evento.vagas)}</p>
                <p className="text-[11px] font-medium text-ink-muted">Total</p>
              </div>
              <div className="rounded-[10px] bg-surface py-2.5">
                <p className="font-mono text-lg font-bold text-ink">{pad(evento.vagasOcupadas)}</p>
                <p className="text-[11px] font-medium text-ink-muted">Ocupadas</p>
              </div>
              <div className="rounded-[10px] bg-brand-50 py-2.5">
                <p className="font-mono text-lg font-bold text-brand-600">{pad(evento.vagasDisponiveis)}</p>
                <p className="text-[11px] font-semibold text-brand-600">Livres</p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              {inscricao ? (
                <Button icone={QrCode} tamanho="lg" className="w-full" onClick={() => setQrAberto(true)}>
                  Ver meu QR code
                </Button>
              ) : (
                <BotaoInscricao
                  evento={evento}
                  inscricao={inscricao}
                  processando={minhas.processando === evento._id}
                  aoInscrever={inscrever}
                  className="h-11 w-full"
                />
              )}

              {inscricao && (
                <Link
                  to="/minhas-inscricoes"
                  className="flex h-10 w-full items-center justify-center rounded-[10px] border border-line-strong bg-white text-sm font-semibold text-ink transition-colors hover:bg-surface"
                >
                  Ver minhas inscrições
                </Link>
              )}

              {inscricao && futuro && (
                <Button
                  variante="fantasma"
                  className="w-full text-alpine-danger hover:bg-alpine-danger-soft hover:text-alpine-danger"
                  carregando={minhas.processando === evento._id}
                  onClick={cancelar}
                >
                  Cancelar minha inscrição
                </Button>
              )}
            </div>
          </Card>

          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <p className="font-mono text-[11px] font-semibold tracking-[0.06em] text-brand-600 uppercase">Check-in no dia do evento</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
              Apresente seu QR code na tela do celular ou baixado em PNG na entrada do local. A equipe valida sua presença em segundos.
            </p>
          </section>
        </div>
      </div>

      <QrCodeModal inscricao={qrAberto ? inscricao : null} nomeParticipante={usuario?.nome} aoFechar={() => setQrAberto(false)} />
      {/* Ingresso com confete logo após a inscrição */}
      <QrCodeModal inscricao={minhas.ingressoNovo} nomeParticipante={usuario?.nome} comemorar aoFechar={minhas.fecharIngressoNovo} />
    </>
  );
}
