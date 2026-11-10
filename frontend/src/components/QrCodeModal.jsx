import { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { CalendarDays, CheckCircle2, Download, MapPin } from 'lucide-react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Badge from './ui/Badge';
import { formatarCodigo, urlCheckin } from '../utils/codigo';
import { formatarDataHora, formatarDataLonga } from '../utils/formatacao';

/**
 * QR code de uma inscrição, para o participante apresentar na entrada.
 * inscricao: { codigo, status, presenca, dataPresenca, evento: { titulo, data, local } }
 */
export default function QrCodeModal({ inscricao, nomeParticipante, aoFechar }) {
  const canvasRef = useRef(null);
  const aberto = !!inscricao;
  const evento = inscricao?.evento;

  const baixar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    const nomeArquivo = (evento?.titulo || 'inscricao').normalize('NFD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase();
    link.download = `qrcode-${nomeArquivo}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo="QR code da inscrição"
      tamanho="sm"
      rodape={
        <>
          <Button variante="secundario" onClick={aoFechar}>
            Fechar
          </Button>
          <Button icone={Download} onClick={baixar}>
            Baixar imagem
          </Button>
        </>
      }
    >
      {inscricao && (
        <div className="text-center">
          <p className="text-sm text-slate-500">Apresente este QR code na entrada do evento</p>

          <div className="mx-auto mt-4 inline-block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <QRCodeCanvas
              ref={canvasRef}
              value={urlCheckin(inscricao.codigo)}
              size={232}
              level="M"
              marginSize={2}
              title={`QR code da inscrição ${formatarCodigo(inscricao.codigo)}`}
            />
          </div>

          <p className="mt-3 font-mono text-lg font-semibold tracking-widest text-slate-800" aria-label="Código da inscrição">
            {formatarCodigo(inscricao.codigo)}
          </p>
          <p className="text-xs text-slate-400">Se a câmera falhar, a equipe pode digitar este código</p>

          {inscricao.presenca && (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
              <CheckCircle2 size={16} />
              Presença confirmada{inscricao.dataPresenca ? ` em ${formatarDataHora(inscricao.dataPresenca)}` : ''}
            </div>
          )}

          {evento && (
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-left">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-slate-900">{evento.titulo}</p>
                <Badge cor={inscricao.status === 'confirmada' ? 'green' : 'red'}>{inscricao.status === 'confirmada' ? 'Confirmada' : 'Cancelada'}</Badge>
              </div>
              {nomeParticipante && <p className="mt-0.5 text-sm text-slate-600">{nomeParticipante}</p>}
              <div className="mt-2 space-y-1 text-sm text-slate-500">
                <p className="flex items-center gap-1.5 first-letter:uppercase">
                  <CalendarDays size={14} className="shrink-0" /> {formatarDataLonga(evento.data)}
                </p>
                {evento.local && (
                  <p className="flex items-center gap-1.5">
                    <MapPin size={14} className="shrink-0" /> {evento.local}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
