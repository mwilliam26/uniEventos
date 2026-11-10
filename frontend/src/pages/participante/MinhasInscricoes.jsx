import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, MapPin, QrCode, Ticket } from 'lucide-react';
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
import { COR_STATUS, STATUS_EVENTO, STATUS_INSCRICAO } from '../../utils/constantes';
import { formatarDataHora, formatarDataLonga } from '../../utils/formatacao';
import { toastErro, toastSucesso } from '../../utils/notificacoes';

const ABAS = [
  ['confirmada', 'Confirmadas'],
  ['cancelada', 'Canceladas'],
  ['', 'Todas'],
];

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
      <PageHeader titulo="Minhas inscrições" descricao="Acompanhe os eventos em que você está inscrito(a)" />

      <div className="mb-5 inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-sm shadow-sm" role="tablist">
        {ABAS.map(([valor, rotulo]) => (
          <button
            key={rotulo}
            role="tab"
            aria-selected={status === valor}
            onClick={() => setStatus(valor)}
            className={`rounded-md px-4 py-1.5 font-medium transition-colors ${status === valor ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            {rotulo}
          </button>
        ))}
      </div>

      {carregando && !dados ? (
        <Carregando texto="Carregando suas inscrições..." />
      ) : !dados?.dados.length ? (
        <div className="rounded-xl border border-slate-200 bg-white">
          <EmptyState
            icone={Ticket}
            titulo={status === 'cancelada' ? 'Nenhuma inscrição cancelada' : 'Você ainda não tem inscrições'}
            descricao={status === 'cancelada' ? undefined : 'Explore os eventos disponíveis e garanta sua vaga.'}
            acao={
              status !== 'cancelada' && (
                <Link to="/" className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white shadow-sm hover:bg-brand-700">
                  Ver eventos
                </Link>
              )
            }
          />
        </div>
      ) : (
        <>
          <ul className={`space-y-3 ${carregando ? 'opacity-60' : ''}`}>
            {dados.dados.map((i) => {
              const ev = i.evento;
              const futuro = ev && new Date(ev.data) > new Date();
              return (
                <li key={i._id} className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap gap-2">
                      <Badge cor={COR_STATUS[i.status]}>{STATUS_INSCRICAO[i.status]}</Badge>
                      {ev && ev.status !== 'aberto' && <Badge cor={COR_STATUS[ev.status]}>Evento {STATUS_EVENTO[ev.status].toLowerCase()}</Badge>}
                      {i.status === 'confirmada' && i.presenca && (
                        <Badge cor="sky">
                          <CheckCircle2 size={12} className="mr-1" /> Presença confirmada
                        </Badge>
                      )}
                    </div>
                    {ev ? (
                      <Link to={`/eventos/${ev._id}`} className="text-base font-semibold text-slate-900 hover:text-brand-600">
                        {ev.titulo}
                      </Link>
                    ) : (
                      <p className="font-semibold text-slate-500">(evento removido)</p>
                    )}
                    {ev && (
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
                        <span className="flex items-center gap-1.5 first-letter:uppercase">
                          <CalendarDays size={14} /> {formatarDataLonga(ev.data)}
                        </span>
                        {ev.local && (
                          <span className="flex items-center gap-1.5">
                            <MapPin size={14} /> {ev.local}
                          </span>
                        )}
                      </div>
                    )}
                    <p className="mt-1 text-xs text-slate-400">Inscrição em {formatarDataHora(i.dataInscricao)}</p>
                  </div>
                  {i.status === 'confirmada' && (
                    <div className="flex flex-col gap-2 sm:items-end">
                      <Button icone={QrCode} onClick={() => setQrAberto(i)}>
                        QR code
                      </Button>
                      {futuro && (
                        <Button
                          variante="fantasma"
                          tamanho="sm"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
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
