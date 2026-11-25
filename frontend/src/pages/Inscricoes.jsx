import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus, ScanQrCode, X } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Select } from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Table from '../components/ui/Table';
import Pagination from '../components/ui/Pagination';
import InscreverModal from '../components/InscreverModal';
import { useApi } from '../hooks/useApi';
import { useConfirm } from '../hooks/useConfirm';
import { useAuth } from '../hooks/useAuth';
import { inscricoesService } from '../services/inscricoesService';
import { eventosService } from '../services/eventosService';
import { COR_STATUS, STATUS_INSCRICAO, opcoes } from '../utils/constantes';
import { formatarDataHora } from '../utils/formatacao';
import { toastErro, toastSucesso } from '../utils/notificacoes';

export default function Inscricoes() {
  const confirmar = useConfirm();
  const { isAdmin } = useAuth();
  const [evento, setEvento] = useState('');
  const [status, setStatus] = useState('');
  const [presenca, setPresenca] = useState('');
  const [sort, setSort] = useState('-dataInscricao');
  const [page, setPage] = useState(1);
  const [eventos, setEventos] = useState([]);
  const [novaAberta, setNovaAberta] = useState(false);
  const [processando, setProcessando] = useState(null);

  useEffect(() => {
    eventosService
      .listar({ limit: 100, sort: '-data', meus: isAdmin ? undefined : true })
      .then((r) => setEventos(r.dados))
      .catch(toastErro);
  }, [isAdmin]);

  useEffect(() => setPage(1), [evento, status, presenca, sort]);

  const { dados, carregando, recarregar } = useApi(
    () => inscricoesService.listar({ page, limit: 10, sort, evento, status, presenca }),
    [page, sort, evento, status, presenca]
  );

  const acao = async (id, fn, mensagem) => {
    setProcessando(id);
    try {
      await fn();
      toastSucesso(mensagem);
      recarregar();
    } catch (err) {
      toastErro(err);
    } finally {
      setProcessando(null);
    }
  };

  const cancelar = async (i) => {
    const ok = await confirmar({
      titulo: 'Cancelar inscrição',
      mensagem: `Cancelar a inscrição de "${i.participante?.nome}" em "${i.evento?.titulo}"? A vaga será liberada.`,
      confirmarTexto: 'Cancelar inscrição',
    });
    if (ok) acao(i._id, () => inscricoesService.cancelar(i._id), 'Inscrição cancelada. Vaga liberada!');
  };

  const colunas = [
    {
      chave: 'participante',
      titulo: 'Participante',
      render: (i) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{i.participante?.nome || '(removido)'}</p>
          <p className="truncate font-mono text-[11px] text-ink-subtle">{i.participante?.email}</p>
        </div>
      ),
    },
    {
      chave: 'evento',
      titulo: 'Evento',
      render: (i) =>
        i.evento ? (
          <div className="min-w-0">
            <Link to={`/painel/eventos/${i.evento._id}`} className="font-semibold text-ink transition-colors hover:text-brand-600">
              {i.evento.titulo}
            </Link>
            <p className="font-mono text-[11px] text-ink-subtle">{formatarDataHora(i.evento.data)}</p>
          </div>
        ) : (
          '(removido)'
        ),
    },
    {
      chave: 'dataInscricao',
      titulo: 'Inscrição',
      className: 'hidden md:table-cell whitespace-nowrap font-mono text-xs',
      render: (i) => formatarDataHora(i.dataInscricao),
    },
    {
      chave: 'status',
      titulo: 'Situação',
      render: (i) => (
        <div className="flex flex-wrap gap-1.5">
          <Badge cor={COR_STATUS[i.status]}>{STATUS_INSCRICAO[i.status]}</Badge>
          {i.status === 'confirmada' && <Badge cor={i.presenca ? 'sky' : 'slate'}>{i.presenca ? 'Presente' : 'Pendente'}</Badge>}
        </div>
      ),
    },
    {
      chave: 'acoes',
      titulo: <span className="sr-only">Ações</span>,
      className: 'text-right',
      render: (i) =>
        i.status === 'confirmada' ? (
          <div className="flex justify-end gap-2">
            <Button
              tamanho="sm"
              variante={i.presenca ? 'secundario' : 'sucesso'}
              icone={i.presenca ? X : Check}
              carregando={processando === i._id}
              onClick={() =>
                acao(i._id, () => inscricoesService.presenca(i._id, !i.presenca), i.presenca ? 'Presença removida' : 'Presença registrada')
              }
            >
              <span className="hidden sm:inline">{i.presenca ? 'Remover' : 'Presença'}</span>
            </Button>
            <Button
              tamanho="sm"
              variante="fantasma"
              className="text-alpine-danger hover:bg-alpine-danger-soft hover:text-alpine-danger"
              disabled={processando === i._id}
              onClick={() => cancelar(i)}
            >
              Cancelar
            </Button>
          </div>
        ) : (
          <span className="font-mono text-xs text-ink-subtle">—</span>
        ),
    },
  ];

  const temFiltro = evento || status || presenca;

  return (
    <>
      <PageHeader
        eyebrow={dados ? `Controle · ${String(dados.total).padStart(2, '0')} Registros` : 'Controle de Inscrições'}
        titulo="Inscrições"
        descricao={isAdmin ? 'Inscrições de todos os eventos da plataforma.' : 'Inscrições nos eventos que você organiza — confirme presenças ou libere vagas.'}
        acoes={
          <>
            <Link
              to="/painel/check-in"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-line-strong bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface"
            >
              <ScanQrCode size={16} /> Abrir Check-in QR
            </Link>
            {isAdmin && (
              <Button icone={Plus} onClick={() => setNovaAberta(true)}>
                Nova inscrição
              </Button>
            )}
          </>
        }
      />

      <Card semPadding>
        <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            placeholder="Todos os eventos"
            value={evento}
            onChange={(e) => setEvento(e.target.value)}
            opcoes={eventos.map((ev) => ({ value: ev._id, label: ev.titulo }))}
            aria-label="Evento"
          />
          <Select placeholder="Todas as situações" value={status} onChange={(e) => setStatus(e.target.value)} opcoes={opcoes(STATUS_INSCRICAO)} aria-label="Status" />
          <Select
            placeholder="Presença: todas"
            value={presenca}
            onChange={(e) => setPresenca(e.target.value)}
            opcoes={[
              { value: 'true', label: 'Presentes' },
              { value: 'false', label: 'Sem presença' },
            ]}
            aria-label="Presença"
          />
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            opcoes={[
              { value: '-dataInscricao', label: 'Mais recentes' },
              { value: 'dataInscricao', label: 'Mais antigas' },
              { value: 'status', label: 'Situação' },
            ]}
            aria-label="Ordenar por"
          />
        </div>

        <Table
          colunas={colunas}
          dados={dados?.dados}
          carregando={carregando}
          vazio={temFiltro ? 'Nenhuma inscrição para os filtros informados' : 'Nenhuma inscrição registrada'}
        />

        {dados && dados.total > 0 && (
          <div className="border-t border-line p-4">
            <Pagination {...dados} aoMudar={setPage} />
          </div>
        )}
      </Card>

      <InscreverModal
        aberto={novaAberta}
        aoFechar={() => setNovaAberta(false)}
        aoInscrever={() => {
          setNovaAberta(false);
          recarregar();
        }}
      />
    </>
  );
}
