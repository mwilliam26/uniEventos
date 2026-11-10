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

/** Aparência de cada situação devolvida pela API */
const SITUACOES = {
  pode_validar: { cor: 'border-brand-200 bg-brand-50 text-brand-800', icone: ScanQrCode, titulo: 'Inscrição válida' },
  validada: { cor: 'border-emerald-200 bg-emerald-50 text-emerald-800', icone: CheckCircle2, titulo: 'Presença confirmada!' },
  ja_validada: { cor: 'border-amber-200 bg-amber-50 text-amber-800', icone: CircleAlert, titulo: 'Já validada' },
  cancelada: { cor: 'border-red-200 bg-red-50 text-red-800', icone: CircleX, titulo: 'Inscrição cancelada' },
  evento_cancelado: { cor: 'border-red-200 bg-red-50 text-red-800', icone: CircleX, titulo: 'Evento cancelado' },
};

const mesmoDia = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

export default function CheckIn() {
  const [params, setParams] = useSearchParams();
  const [digitado, setDigitado] = useState('');
  const [resultado, setResultado] = useState(null); // { situacao, mensagem, inscricao }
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
      // Atualiza o cartão com a situação real (ex.: já validada)
      inscricoesService.consultarCodigo(codigo).then(setResultado).catch(() => {});
    } finally {
      setValidando(false);
    }
  }, []);

  /** Consulta o código (lido ou digitado); no modo automático já valida */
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
        toastErro(err); // 404: QR code não encontrado
      } finally {
        setBuscando(false);
      }
    },
    [validar]
  );

  // Link aberto pela câmera do celular: /painel/check-in?codigo=XXXX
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
      <PageHeader titulo="Check-in" descricao="Valide a presença lendo o QR code da inscrição do participante" />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card titulo="Ler QR code">
            <LeitorQrCode aoLer={processar} pausado={buscando || validando} />
            <label className="mt-4 flex cursor-pointer items-start gap-2 text-sm text-slate-600">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-600" checked={automatico} onChange={(e) => setAutomatico(e.target.checked)} />
              <span>
                <strong className="font-medium text-slate-800">Confirmar automaticamente</strong> ao ler um QR code válido (ideal para filas)
              </span>
            </label>
          </Card>

          <Card titulo="Digitar código">
            <form onSubmit={buscarDigitado} className="flex gap-2">
              <Input
                className="flex-1"
                placeholder="Ex.: K7Q2-M9XD-4TPA"
                value={digitado}
                onChange={(e) => setDigitado(e.target.value)}
                aria-label="Código da inscrição"
                autoComplete="off"
              />
              <Button type="submit" icone={Search} carregando={buscando}>
                Buscar
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-6">
          <Card titulo="Resultado">
            {buscando && !resultado ? (
              <Carregando texto="Consultando inscrição..." />
            ) : !resultado ? (
              <EmptyState icone={ScanQrCode} titulo="Nenhuma inscrição lida" descricao="Ligue a câmera e aponte para o QR code do participante, ou digite o código." />
            ) : (
              <div className={buscando ? 'opacity-60' : ''}>
                <div className={`flex items-start gap-3 rounded-xl border p-4 ${visual.cor}`} role="status">
                  <IconeSituacao size={24} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">{visual.titulo}</p>
                    <p className="text-sm opacity-90">
                      {resultado.situacao === 'ja_validada' && insc.dataPresenca
                        ? `Presença registrada em ${formatarDataHora(insc.dataPresenca)}`
                        : resultado.mensagem}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700">
                    {iniciais(insc.participante?.nome)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold text-slate-900">{insc.participante?.nome || '(participante removido)'}</p>
                    <p className="truncate text-sm text-slate-500">
                      {insc.participante?.email}
                      {insc.participante?.curso && ` · ${insc.participante.curso}`}
                    </p>
                  </div>
                </div>

                {insc.evento && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-4">
                    <Link to={`/painel/eventos/${insc.evento._id}`} className="font-medium text-slate-900 hover:text-brand-600">
                      {insc.evento.titulo}
                    </Link>
                    <div className="mt-1.5 space-y-1 text-sm text-slate-500">
                      <p className="flex items-center gap-1.5 first-letter:uppercase">
                        <CalendarDays size={14} className="shrink-0" /> {formatarDataLonga(insc.evento.data)}
                      </p>
                      {insc.evento.local && (
                        <p className="flex items-center gap-1.5">
                          <MapPin size={14} className="shrink-0" /> {insc.evento.local}
                        </p>
                      )}
                    </div>
                    {!mesmoDia(insc.evento.data, new Date()) && resultado.situacao === 'pode_validar' && (
                      <p className="mt-3 flex items-start gap-1.5 text-xs font-medium text-amber-700">
                        <AlertTriangle size={14} className="mt-px shrink-0" /> Atenção: o evento não é hoje. Confira antes de confirmar.
                      </p>
                    )}
                  </div>
                )}

                <p className="mt-3 text-center font-mono text-sm tracking-widest text-slate-400">{formatarCodigo(insc.codigo)}</p>

                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  {resultado.situacao === 'pode_validar' && (
                    <Button icone={UserCheck} variante="sucesso" carregando={validando} onClick={() => validar(insc.codigo)} className="sm:flex-1">
                      Confirmar presença
                    </Button>
                  )}
                  <Button variante="secundario" onClick={proximo} className="sm:flex-1">
                    Ler próximo
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {historico.length > 0 && (
            <Card titulo="Check-ins desta sessão" acoes={<History size={18} className="text-slate-400" />}>
              <ul className="divide-y divide-slate-100">
                {historico.map((h) => (
                  <li key={h.id + h.quando.getTime()} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-800">{h.nome}</p>
                      <p className="truncate text-xs text-slate-500">{h.evento}</p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">{h.quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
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
