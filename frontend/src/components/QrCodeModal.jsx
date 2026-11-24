import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { CalendarDays, CheckCircle2, Download, MapPin, UserRound, X, XCircle } from 'lucide-react';
import { formatarCodigo, urlCheckin } from '../utils/codigo';
import { formatarDataHora, formatarDataLonga } from '../utils/formatacao';

/* ------------------------------------------------------------------ */
/* Confete (só quando a inscrição acabou de ser feita)                  */
/* ------------------------------------------------------------------ */

const CORES_CONFETE = ['#0f6248', '#1d6fa5', '#2fb380', '#b45309', '#c83232', '#0c1b17'];

function Confete() {
  const pecas = useMemo(
    () =>
      Array.from({ length: 80 }, (_, i) => ({
        left: `${Math.random() * 100}%`,
        top: `${-20 + Math.random() * 10}%`,
        cor: CORES_CONFETE[i % CORES_CONFETE.length],
        giro: Math.random() * 360,
        duracao: `${2.5 + Math.random() * 2.5}s`,
        atraso: `${Math.random() * 1.5}s`,
        largo: Math.random() > 0.5,
      })),
    []
  );
  return (
    <div className="confete pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      {pecas.map((p, i) => (
        <span
          key={i}
          className="absolute block rounded-[1px] opacity-0"
          style={{
            left: p.left,
            top: p.top,
            width: p.largo ? 10 : 7,
            height: p.largo ? 6 : 12,
            backgroundColor: p.cor,
            transform: `rotate(${p.giro}deg)`,
            animation: `confete ${p.duracao} ${p.atraso} linear forwards`,
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Imagem para download (desenhada em canvas na paleta Alpine)         */
/* ------------------------------------------------------------------ */

function quebrarLinhas(ctx, texto, largura) {
  const linhas = [];
  let atual = '';
  for (const palavra of String(texto).split(' ')) {
    const teste = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(teste).width > largura && atual) {
      linhas.push(atual);
      atual = palavra;
    } else atual = teste;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

function gerarImagemIngresso({ qrCanvas, inscricao, nomeParticipante }) {
  const W = 720;
  const H = 1180;
  const M = 56;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const fonte = (peso, tam) => `${peso} ${tam}px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif`;
  const mono = (peso, tam) => `${peso} ${tam}px "JetBrains Mono", monospace`;
  const evento = inscricao.evento || {};

  // Fundo e cartão Alpine
  ctx.fillStyle = '#e6f4ef';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(24, 24, W - 48, H - 48, 32);
  ctx.fill();

  // Faixa Alpine Evergreen
  ctx.fillStyle = '#0f6248';
  ctx.beginPath();
  ctx.roundRect(24, 24, W - 48, 120, [32, 32, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = fonte(800, 34);
  ctx.fillText('UniEventos', M, 96);
  ctx.fillStyle = '#d1ece2';
  ctx.font = mono(600, 20);
  ctx.textAlign = 'right';
  ctx.fillText('INGRESSO DIGITAL', W - M, 94);
  ctx.textAlign = 'left';

  // Título do evento
  let y = 210;
  ctx.fillStyle = '#0c1b17';
  ctx.font = fonte(800, 36);
  for (const linha of quebrarLinhas(ctx, evento.titulo || 'Evento', W - 2 * M).slice(0, 3)) {
    ctx.fillText(linha, M, y);
    y += 46;
  }

  // Detalhes
  const detalhe = (rotulo, valor) => {
    y += 18;
    ctx.fillStyle = '#73857f';
    ctx.font = mono(600, 17);
    ctx.fillText(rotulo.toUpperCase(), M, y);
    y += 34;
    ctx.fillStyle = '#0c1b17';
    ctx.font = fonte(600, 25);
    for (const linha of quebrarLinhas(ctx, valor, W - 2 * M).slice(0, 2)) {
      ctx.fillText(linha, M, y);
      y += 34;
    }
  };
  detalhe('Data', formatarDataLonga(evento.data));
  if (evento.local) detalhe('Local', evento.local);
  if (nomeParticipante) detalhe('Participante', nomeParticipante);

  // Linha picotada
  y += 24;
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = '#c1cfc9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(M, y);
  ctx.lineTo(W - M, y);
  ctx.stroke();
  ctx.setLineDash([]);

  // QR code e código
  const qr = 340;
  const qrY = Math.min(y + 40, H - qr - 140);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qrCanvas, (W - qr) / 2, qrY, qr, qr);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0c1b17';
  ctx.font = mono(700, 32);
  ctx.fillText(formatarCodigo(inscricao.codigo), W / 2, qrY + qr + 56);
  ctx.fillStyle = '#4f615b';
  ctx.font = fonte(500, 20);
  ctx.fillText('Apresente este QR code na entrada do evento', W / 2, qrY + qr + 92);

  return canvas.toDataURL('image/png');
}

/* ------------------------------------------------------------------ */
/* Ingresso                                                            */
/* ------------------------------------------------------------------ */

function Detalhe({ icone: Icone, rotulo, children }) {
  return (
    <div className="flex items-start gap-3">
      <Icone size={16} className="mt-0.5 shrink-0 text-brand-600" />
      <div className="min-w-0">
        <p className="font-mono text-[10px] font-semibold tracking-[0.08em] text-ink-subtle uppercase">{rotulo}</p>
        <p className="text-sm font-semibold text-ink first-letter:uppercase">{children}</p>
      </div>
    </div>
  );
}

const RAIO_RECORTE = 14;
const recorte = (lado) => ({
  background: `radial-gradient(circle at 0 ${lado}, transparent ${RAIO_RECORTE}px, #fff ${RAIO_RECORTE + 0.5}px) left / 51% 100% no-repeat,
    radial-gradient(circle at 100% ${lado}, transparent ${RAIO_RECORTE}px, #fff ${RAIO_RECORTE + 0.5}px) right / 51% 100% no-repeat`,
});

export default function QrCodeModal({ inscricao, nomeParticipante, aoFechar, comemorar = false }) {
  const canvasRef = useRef(null);
  const [confete, setConfete] = useState(false);
  const aberto = !!inscricao;
  const evento = inscricao?.evento;
  const cancelada = inscricao?.status === 'cancelada';

  useEffect(() => {
    if (!aberto || !comemorar) return undefined;
    setConfete(true);
    const t = setTimeout(() => setConfete(false), 5500);
    return () => clearTimeout(t);
  }, [aberto, comemorar]);

  useEffect(() => {
    if (!aberto) return undefined;
    const onKey = (e) => e.key === 'Escape' && aoFechar?.();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [aberto, aoFechar]);

  if (!aberto) return null;

  const baixar = () => {
    if (!canvasRef.current) return;
    const nomeArquivo = (evento?.titulo || 'inscricao')
      .normalize('NFD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .toLowerCase();
    const link = document.createElement('a');
    link.download = `ingresso-${nomeArquivo}.png`;
    link.href = gerarImagemIngresso({ qrCanvas: canvasRef.current, inscricao, nomeParticipante });
    link.click();
  };

  const titulo = comemorar ? 'Inscrição confirmada!' : cancelada ? 'Inscrição cancelada' : 'Seu ingresso';
  const subtitulo = comemorar
    ? 'Seu ingresso foi emitido. Apresente o QR code na entrada.'
    : cancelada
      ? 'Este ingresso não é mais válido.'
      : 'Apresente o QR code na entrada do evento.';

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="fixed inset-0 bg-ink/85 backdrop-blur-sm" onClick={aoFechar} />
      {confete && <Confete />}

      <div className="relative z-10 my-auto w-full max-w-[420px] animate-ingresso">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-brand-200 uppercase">Ingresso Digital · UniEventos</span>
          <button
            type="button"
            onClick={aoFechar}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drop-shadow-2xl">
          {/* Topo colorido Alpine */}
          <div className={`rounded-t-[20px] px-7 pt-7 pb-6 text-center text-white ${cancelada ? 'bg-alpine-danger' : 'bg-brand-600'}`}>
            <div className="mx-auto flex h-12 w-12 animate-check items-center justify-center rounded-full bg-white/15">
              {cancelada ? <XCircle size={26} /> : <CheckCircle2 size={26} />}
            </div>
            <h2 className="mt-3 text-xl font-extrabold tracking-[-0.025em]">{titulo}</h2>
            <p className="mt-1 text-[13px] text-white/85">{subtitulo}</p>
          </div>

          {/* Dados do evento com recorte inferior */}
          <section className="px-7 pt-6 pb-5" style={recorte('100%')}>
            <p className="text-lg font-bold tracking-[-0.02em] text-ink">{evento?.titulo || 'Evento'}</p>
            <div className="mt-4 space-y-3">
              <Detalhe icone={CalendarDays} rotulo="Data">
                {formatarDataLonga(evento?.data)}
              </Detalhe>
              {evento?.local && (
                <Detalhe icone={MapPin} rotulo="Local">
                  {evento.local}
                </Detalhe>
              )}
              {nomeParticipante && (
                <Detalhe icone={UserRound} rotulo="Participante">
                  {nomeParticipante}
                </Detalhe>
              )}
            </div>
          </section>

          {/* QR Code com recorte superior + linha picotada */}
          <section className="rounded-b-[20px] px-7 pb-7 text-center" style={recorte('0')}>
            <div className="mx-2 mb-5 border-t-2 border-dashed border-line-strong" aria-hidden="true" />
            <div className={`mx-auto inline-block rounded-2xl border border-line bg-white p-3 ${cancelada ? 'opacity-30 grayscale' : ''}`}>
              <QRCodeCanvas
                ref={canvasRef}
                value={urlCheckin(inscricao.codigo)}
                size={188}
                level="M"
                marginSize={1}
                fgColor="#0c1b17"
                title={`QR code da inscrição ${formatarCodigo(inscricao.codigo)}`}
              />
            </div>
            <p className="mt-3.5 font-mono text-lg font-bold tracking-[0.18em] text-ink" aria-label="Código da inscrição">
              {formatarCodigo(inscricao.codigo)}
            </p>
            <p className="mt-1 text-xs text-ink-subtle">Se a câmera falhar, a equipe pode digitar este código</p>

            {inscricao.presenca && (
              <p className="mt-4 flex items-center justify-center gap-2 rounded-[10px] border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-600">
                <CheckCircle2 size={15} />
                Presença confirmada{inscricao.dataPresenca ? ` em ${formatarDataHora(inscricao.dataPresenca)}` : ''}
              </p>
            )}
          </section>
        </div>

        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            onClick={baixar}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-white text-sm font-bold text-ink transition-colors hover:bg-brand-50"
          >
            <Download size={16} /> Baixar ingresso PNG
          </button>
          <button
            type="button"
            onClick={aoFechar}
            className="h-11 cursor-pointer rounded-[10px] border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
