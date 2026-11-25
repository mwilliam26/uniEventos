import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, QrCode, Ticket } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import { Carregando } from '../../components/ui/Spinner';
import QrCodeModal from '../../components/QrCodeModal';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../hooks/useAuth';
import { useConfirm } from '../../hooks/useConfirm';
import { meService } from '../../services/meService';
import { formatarCodigo } from '../../utils/codigo';
import { COR_STATUS, STATUS_EVENTO, STATUS_INSCRICAO } from '../../utils/constantes';
import { formatarDataHora } from '../../utils/formatacao';
import { toastErro, toastSucesso } from '../../utils/notificacoes';

const ABAS = [
  ['confirmada', 'Confirmadas'],
  ['cancelada', 'Canceladas'],
  ['', 'Todas'],
];

const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

function BlocoData({ data, encerrado }) {
  const d = data ? new Date(data) : null;
  if (!d || Number.isNaN(d.getTime())) return null;
  const mes = MESES[d.getMonth()];
  const dia = String(d.getDate()).padStart(2, '0');
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return (
    <div
      className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-[10px] border font-mono ${
        encerrado ? 'border-line bg-surface' : 'border-brand-200 bg-brand-50'
      }`}
    >
      <span className={`text-[10px] font-bold tracking-[0.08em] ${encerrado ? 'text-ink-subtle' : 'text-brand-600'}`}>{mes}</span>
      <span className={`text-2xl leading-7 font-bold ${encerrado ? 'text-ink-muted' : 'text-ink'}`}>{dia}</span>
      <span className="text-[11px] font-medium text-ink-muted">{hora}</span>
    </div>
  );
}

export default function MinhasInscricoes() {
  const confirmar = useConfirm();
  const [status, setStatus] = useState('confirmada');
  const [page, setPage] = useState(1);
  const [processando, setProcessando] = useState(null);
  const [qrAberto, setQrAberto] = useState(null);
  const { usuario } = useAuth();

  useEffect(() => setPage(1), [status]);

  const { dados, carregando, recarregar } = useApi(() => meService.inscricoes({ status, page, limit: 10 }), [status, page]);

  const cancelar = async (i) => {
    const ok = await confirmar({
      titulo: 'Cancelar inscrição',
      mensagem: `Deseja cancelar sua inscrição em "${i.evento?.titulo}"? Sua vaga será liberada para outra pessoa.`,
      confirmarTexto: 'Cancelar inscrição',
    });
    if (!ok) return;
    setProcessando(i._id);
    try {
      await meService.cancelar(i._id);
      toastSucesso('Inscrição cancelada. A vaga foi liberada.');
      recarregar();
    } catch (err) {
      toastErro(err);
    } finally {
      setProcessando(null);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Área do Participante"
        titulo="Minhas inscrições"
        descricao="Acompanhe os eventos em que você está inscrito(a), baixe seus ingressos QR e acompanhe presenças."
        acoes={
          <div className="inline-flex w-full rounded-[10px] border border-line bg-white p-1 text-sm sm:w-auto" role="tablist">
            {ABAS.map(([valor, rotulo]) => (
              <button
                key={rotulo}
                role="tab"
                aria-selected={status === valor}
                onClick={() => setStatus(valor)}
                className={`flex-1 cursor-pointer rounded-md px-3.5 py-1.5 text-[13px] font-semibold transition-colors sm:flex-none ${
                  status === valor ? 'bg-ink text-white' : 'text-ink-muted hover:bg-surface hover:text-ink'
                }`}
              >
                {rotulo}
              </button>
            ))}
          </div>
        }
      />

      {carregando && !dados ? (
        <Carregando texto="Carregando suas inscrições..." />
      ) : !dados?.dados.length ? (
        <div className="rounded-2xl border border-line bg-white">
          <EmptyState
            icone={Ticket}
            titulo={status === 'cancelada' ? 'Nenhuma inscrição cancelada' : 'Você ainda não tem inscrições'}
            descricao={status === 'cancelada' ? undefined : 'Explore os eventos disponíveis e garanta sua vaga.'}
            acao={
              status !== 'cancelada' && (
                <Link
                  to="/"
                  className="inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                >
                  Ver eventos
                </Link>
              )
            }
          />
        </div>
      ) : (
        <>
          <ul className={`space-y-4 ${carregando ? 'opacity-60' : ''}`}>
            {dados.dados.map((i) => {
              const ev = i.evento;
              const futuro = ev && new Date(ev.data) > new Date();
              const encerrado = !futuro || ev?.status !== 'aberto';
              return (
                <li
                  key={i._id}
                  className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 transition-colors hover:border-line-strong sm:flex-row sm:items-center sm:px-7 sm:py-6"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center sm:gap-5">
                    {ev && <BlocoData data={ev.data} encerrado={encerrado} />}
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <Badge cor={COR_STATUS[i.status]}>{STATUS_INSCRICAO[i.status]}</Badge>
                        {i.status === 'confirmada' && i.presenca && (
                          <Badge cor="sky">
                            <CheckCircle2 size={12} className="mr-1" /> Presença confirmada
                          </Badge>
                        )}
                        {ev && ev.status !== 'aberto' && <Badge cor={COR_STATUS[ev.status]}>Evento {STATUS_EVENTO[ev.status].toLowerCase()}</Badge>}
                        {i.codigo && <span className="font-mono text-[11px] font-medium text-ink-subtle">CÓDIGO: {formatarCodigo(i.codigo)}</span>}
                      </div>

                      {ev ? (
                        <Link to={`/eventos/${ev._id}`} className="text-lg font-bold tracking-[-0.02em] text-ink transition-colors hover:text-brand-600">
                          {ev.titulo}
                        </Link>
                      ) : (
                        <p className="font-semibold text-ink-muted">(evento removido)</p>
                      )}

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-muted">
                        {ev?.local && (
                          <span className="flex items-center gap-1.5 font-medium">
                            <MapPin size={14} className="shrink-0 text-ink-subtle" /> {ev.local}
                          </span>
                        )}
                        <span className="text-xs text-ink-subtle">
                          {i.presenca && i.dataPresenca
                            ? `Check-in validado em ${formatarDataHora(i.dataPresenca)}`
                            : `Inscrição em ${formatarDataHora(i.dataInscricao)}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {i.status === 'confirmada' && (
                    <div className="flex flex-col gap-2 border-t border-line pt-4 sm:w-48 sm:shrink-0 sm:items-end sm:border-0 sm:pt-0">
                      <Button
                        variante={encerrado ? 'secundario' : 'primario'}
                        icone={QrCode}
                        onClick={() => setQrAberto(i)}
                        className="w-full sm:w-44"
                      >
                        {encerrado ? 'Ver comprovante' : 'Ver QR code'}
                      </Button>
                      {futuro && (
                        <Button
                          variante="fantasma"
                          tamanho="sm"
                          className="w-full text-alpine-danger hover:bg-alpine-danger-soft hover:text-alpine-danger sm:w-auto"
                          carregando={processando === i._id}
                          onClick={() => cancelar(i)}
                        >
                          Cancelar inscrição
                        </Button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-6">
            <Pagination {...dados} aoMudar={setPage} />
          </div>
        </>
      )}

      <QrCodeModal inscricao={qrAberto} nomeParticipante={usuario?.nome} aoFechar={() => setQrAberto(null)} />
    </>
  );
}
