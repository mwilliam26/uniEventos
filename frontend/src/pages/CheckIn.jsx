import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CalendarDays, CheckCircle2, CircleAlert, CircleX, History, MapPin, ScanQrCode, Search, UserCheck } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import { Carregando } from '../components/ui/Spinner';
import LeitorQrCode from '../components/LeitorQrCode';
import { inscricoesService } from '../services/inscricoesService';
import { extrairCodigo, formatarCodigo } from '../utils/codigo';
import { formatarDataHora, formatarDataLonga, iniciais } from '../utils/formatacao';
import { toastErro, toastSucesso } from '../utils/notificacoes';

const SITUACOES = {
  pode_validar: { cor: 'border-brand-200 bg-brand-50 text-brand-600', icone: ScanQrCode, titulo: 'Inscrição válida' },
  validada: { cor: 'border-brand-200 bg-brand-50 text-brand-600', icone: CheckCircle2, titulo: 'Presença confirmada!' },
  ja_validada: { cor: 'border-alpine-warn/30 bg-alpine-warn-soft text-alpine-warn', icone: CircleAlert, titulo: 'Já validada' },
  cancelada: { cor: 'border-alpine-danger/30 bg-alpine-danger-soft text-alpine-danger', icone: CircleX, titulo: 'Inscrição cancelada' },
  evento_cancelado: { cor: 'border-alpine-danger/30 bg-alpine-danger-soft text-alpine-danger', icone: CircleX, titulo: 'Evento cancelado' },
};

const mesmoDia = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

export default function CheckIn() {
  const [params, setParams] = useSearchParams();
  const [digitado, setDigitado] = useState('');
  const [resultado, setResultado] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [validando, setValidando] = useState(false);
  const [automatico, setAutomatico] = useState(false);
  const [historico, setHistorico] = useState([]);
  const automaticoRef = useRef(automatico);
  automaticoRef.current = automatico;

  const registrarHistorico = (inscricao) =>
    setHistorico((h) => [{ id: inscricao._id, nome: inscricao.participante?.nome, evento: inscricao.evento?.titulo, quando: new Date() }, ...h].slice(0, 8));

  const validar = useCallback(async (codigo) => {
    setValidando(true);
    try {
      const r = await inscricoesService.validarCodigo(codigo);
      setResultado(r);
      registrarHistorico(r.inscricao);
      toastSucesso(r.mensagem);
    } catch (err) {
      toastErro(err);
      inscricoesService.consultarCodigo(codigo).then(setResultado).catch(() => {});
    } finally {
      setValidando(false);
    }
  }, []);

  const processar = useCallback(
    async (texto) => {
      const codigo = extrairCodigo(texto);
      if (!codigo) {
        toastErro({ message: 'QR code ou código inválido. O código tem 12 caracteres (ex.: K7Q2-M9XD-4TPA).' });
        return;
      }
      setBuscando(true);
      try {
        const r = await inscricoesService.consultarCodigo(codigo);
        setResultado(r);
        if (automaticoRef.current && r.situacao === 'pode_validar') await validar(codigo);
      } catch (err) {
        setResultado(null);
        toastErro(err);
      } finally {
        setBuscando(false);
      }
    },
    [validar]
  );

  useEffect(() => {
    const codigo = params.get('codigo');
    if (codigo) {
      processar(codigo);
      setParams({}, { replace: true });
    }
  }, [params, processar, setParams]);

  const buscarDigitado = (e) => {
    e.preventDefault();
    processar(digitado);
  };

  const proximo = () => {
    setResultado(null);
    setDigitado('');
  };

  const insc = resultado?.inscricao;
  const visual = resultado && SITUACOES[resultado.situacao];
  const IconeSituacao = visual?.icone;

  return (
    <>
      <PageHeader
        eyebrow="Portaria · Validação ao Vivo"
        titulo="Check-in (QR code)"
        descricao="Valide a presença lendo o QR code pela câmera ou digitando o código de 12 caracteres."
        acoes={
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 font-mono text-[11px] font-bold text-brand-600 uppercase">
            <span className="h-2 w-2 rounded-full bg-brand-600" />
            Pronto para validar
          </span>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="space-y-6">
          <Card titulo="Ler QR code">
            <LeitorQrCode aoLer={processar} pausado={buscando || validando} />
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-[10px] border border-line bg-surface p-3.5 text-sm text-ink-muted">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded accent-brand-600"
                checked={automatico}
                onChange={(e) => setAutomatico(e.target.checked)}
              />
              <span>
                <strong className="block font-semibold text-ink">Confirmar automaticamente</strong>
                <span className="text-xs text-ink-muted">Registra a presença ao ler um QR code válido (ideal para filas).</span>
              </span>
            </label>
          </Card>

          <Card titulo="Digitar código manualmente">
            <form onSubmit={buscarDigitado} className="flex gap-2.5">
              <Input
                className="flex-1 font-mono"
                placeholder="Ex.: K7Q2-M9XD-4TPA"
                value={digitado}
                onChange={(e) => setDigitado(e.target.value)}
                aria-label="Código da inscrição"
                autoComplete="off"
              />
              <Button type="submit" variante="escuro" tamanho="lg" icone={Search} carregando={buscando}>
                Buscar
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-6">
          <Card
            titulo="Resultado da leitura"
            acoes={insc?.codigo && <span className="font-mono text-xs font-semibold text-ink-subtle">{formatarCodigo(insc.codigo)}</span>}
          >
            {buscando && !resultado ? (
              <Carregando texto="Consultando inscrição..." />
            ) : !resultado ? (
              <EmptyState icone={ScanQrCode} titulo="Nenhuma inscrição lida" descricao="Ligue a câmera e aponte para o QR code do participante, ou digite o código." />
            ) : (
              <div className={buscando ? 'opacity-60' : ''}>
                <div className={`flex items-start gap-3 rounded-[10px] border p-4 ${visual.cor}`} role="status">
                  <IconeSituacao size={22} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold">{visual.titulo}</p>
                    <p className="text-sm text-ink-muted">
                      {resultado.situacao === 'ja_validada' && insc.dataPresenca
                        ? `Presença registrada em ${formatarDataHora(insc.dataPresenca)}`
                        : resultado.mensagem}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                    {iniciais(insc.participante?.nome)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-lg font-bold tracking-[-0.02em] text-ink">{insc.participante?.nome || '(participante removido)'}</p>
                    <p className="truncate text-[13px] text-ink-muted">
                      {insc.participante?.email}
                      {insc.participante?.curso && ` · ${insc.participante.curso}`}
                    </p>
                  </div>
                </div>

                {insc.evento && (
                  <div className="mt-4 rounded-[10px] border border-line bg-surface p-4">
                    <Link to={`/painel/eventos/${insc.evento._id}`} className="font-bold text-ink transition-colors hover:text-brand-600">
                      {insc.evento.titulo}
                    </Link>
                    <div className="mt-1.5 space-y-1 text-[13px] text-ink-muted">
                      <p className="flex items-center gap-1.5 first-letter:uppercase">
                        <CalendarDays size={14} className="shrink-0 text-ink-subtle" /> {formatarDataLonga(insc.evento.data)}
                      </p>
                      {insc.evento.local && (
                        <p className="flex items-center gap-1.5">
                          <MapPin size={14} className="shrink-0 text-ink-subtle" /> {insc.evento.local}
                        </p>
                      )}
                    </div>
                    {!mesmoDia(insc.evento.data, new Date()) && resultado.situacao === 'pode_validar' && (
                      <p className="mt-3 flex items-start gap-1.5 text-xs font-semibold text-alpine-warn">
                        <AlertTriangle size={14} className="mt-px shrink-0" /> Atenção: o evento não é hoje. Confira antes de confirmar.
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  {resultado.situacao === 'pode_validar' && (
                    <Button icone={UserCheck} variante="sucesso" tamanho="lg" carregando={validando} onClick={() => validar(insc.codigo)} className="sm:flex-1">
                      Confirmar presença
                    </Button>
                  )}
                  <Button variante={resultado.situacao === 'pode_validar' ? 'secundario' : 'escuro'} tamanho="lg" onClick={proximo} className="sm:flex-1">
                    Ler próximo ingresso
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {historico.length > 0 && (
            <Card
              titulo="Check-ins desta sessão"
              acoes={
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-brand-600 uppercase">
                  <History size={14} /> {String(historico.length).padStart(2, '0')} validado(s)
                </span>
              }
            >
              <ul className="divide-y divide-line">
                {historico.map((h) => (
                  <li key={h.id + h.quando.getTime()} className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{h.nome}</p>
                      <p className="truncate text-xs text-ink-subtle">{h.evento}</p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold text-brand-600">
                      {h.quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
