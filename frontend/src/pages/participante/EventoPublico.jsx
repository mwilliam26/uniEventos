import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, MapPin, QrCode, Tag } from 'lucide-react';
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
      <EmptyState
        titulo="Evento não encontrado"
        descricao={erro?.message}
        acao={
          <Link to="/" className="text-sm font-medium text-brand-600">
            Ver todos os eventos
          </Link>
        }
      />
    );

  const inscricao = minhas.porEvento[evento._id];
  const futuro = new Date(evento.data) > new Date();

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
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft size={16} /> Todos os eventos
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="mb-3 flex flex-wrap gap-2">
              <Badge cor="brand">{CATEGORIAS[evento.categoria]}</Badge>
              <Badge cor={COR_STATUS[evento.status]}>{STATUS_EVENTO[evento.status]}</Badge>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{evento.titulo}</h1>
            {evento.organizador?.nome && <p className="mt-1 text-sm text-slate-500">Organizado por {evento.organizador.nome}</p>}
            {evento.descricao ? (
              <p className="mt-4 leading-relaxed whitespace-pre-line text-slate-600">{evento.descricao}</p>
            ) : (
              <p className="mt-4 text-slate-400 italic">Sem descrição.</p>
            )}
            <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
              <div className="flex gap-3">
                <CalendarDays size={18} className="mt-0.5 shrink-0 text-brand-500" />
                <div>
                  <dt className="text-xs font-medium text-slate-500 uppercase">Quando</dt>
                  <dd className="text-sm text-slate-800 first-letter:uppercase">{formatarDataLonga(evento.data)}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-brand-500" />
                <div>
                  <dt className="text-xs font-medium text-slate-500 uppercase">Onde</dt>
                  <dd className="text-sm text-slate-800">{evento.local || 'A definir'}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Tag size={18} className="mt-0.5 shrink-0 text-brand-500" />
                <div>
                  <dt className="text-xs font-medium text-slate-500 uppercase">Categoria</dt>
                  <dd className="text-sm text-slate-800">{CATEGORIAS[evento.categoria]}</dd>
                </div>
              </div>
            </dl>
          </Card>

          <Card titulo="Palestrantes">
            {evento.palestrantes?.length ? (
              <ul className="grid gap-4 sm:grid-cols-2">
                {evento.palestrantes.map((p) => (
                  <li key={p._id} className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                      {iniciais(p.nome)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-800">{p.nome}</p>
                      {p.area && <p className="truncate text-sm text-slate-500">{p.area}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">Palestrantes a confirmar.</p>
            )}
          </Card>
        </div>

        <div>
          <Card titulo="Inscrição" className="lg:sticky lg:top-24">
            <ProgressBar ocupadas={evento.vagasOcupadas} total={evento.vagas} />
            <BotaoInscricao
              evento={evento}
              inscricao={inscricao}
              processando={minhas.processando === evento._id}
              aoInscrever={inscrever}
              className="mt-5 w-full"
            />
            {inscricao && (
              <Button icone={QrCode} variante="secundario" className="mt-2 w-full" onClick={() => setQrAberto(true)}>
                Ver meu QR code
              </Button>
            )}
            {inscricao && futuro && (
              <Button
                variante="fantasma"
                className="mt-2 w-full text-red-600 hover:bg-red-50 hover:text-red-700"
                carregando={minhas.processando === evento._id}
                onClick={cancelar}
              >
                Cancelar minha inscrição
              </Button>
            )}
            {inscricao && (
              <Link to="/minhas-inscricoes" className="mt-3 block text-center text-sm font-medium text-brand-600 hover:text-brand-700">
                Ver minhas inscrições
              </Link>
            )}
          </Card>
        </div>
      </div>

      <QrCodeModal inscricao={qrAberto ? inscricao : null} nomeParticipante={usuario?.nome} aoFechar={() => setQrAberto(false)} />
      {/* Ingresso com confete logo após a inscrição */}
      <QrCodeModal inscricao={minhas.ingressoNovo} nomeParticipante={usuario?.nome} comemorar aoFechar={minhas.fecharIngressoNovo} />
    </>
  );
}
