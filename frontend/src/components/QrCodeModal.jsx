import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { CalendarDays, CheckCircle2, Download, MapPin, Ticket, UserRound, X, XCircle } from 'lucide-react';
import { formatarCodigo, urlCheckin } from '../utils/codigo';
import { formatarDataHora, formatarDataLonga } from '../utils/formatacao';

/* ------------------------------------------------------------------ */
/* Confete (só quando a inscrição acabou de ser feita)                  */
/* ------------------------------------------------------------------ */

const CORES_CONFETE = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#ef4444'];

function Confete() {
  // Posições sorteadas uma vez por exibição
  const pecas = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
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
            // Cada peça com velocidade e atraso próprios (keyframes "confete" no index.css)
            animation: `confete ${p.duracao} ${p.atraso} linear forwards`,
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Imagem para download (desenhada em canvas, sem bibliotecas extras)    */
/* ------------------------------------------------------------------ */

/** Quebra o texto em linhas que cabem na largura */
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
  const M = 56; // margem interna
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const fonte = (peso, tam) => `${peso} ${tam}px Inter, "Segoe UI", Arial, sans-serif`;
  const evento = inscricao.evento || {};

  // Fundo e cartão
  ctx.fillStyle = '#eef2ff';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(24, 24, W - 48, H - 48, 32);
  ctx.fill();

  // Faixa da marca
  ctx.fillStyle = '#4f46e5';
  ctx.beginPath();
  ctx.roundRect(24, 24, W - 48, 120, [32, 32, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = fonte(700, 34);
  ctx.fillText('UniEventos', M, 96);
  ctx.font = fonte(500, 22);
  ctx.textAlign = 'right';
  ctx.fillText('Ingresso', W - M, 96);
  ctx.textAlign = 'left';

  // Título do evento
  let y = 210;
  ctx.fillStyle = '#0f172a';
  ctx.font = fonte(700, 38);
  for (const linha of quebrarLinhas(ctx, evento.titulo || 'Evento', W - 2 * M).slice(0, 3)) {
    ctx.fillText(linha, M, y);
    y += 48;
  }

  // Detalhes
  const detalhe = (rotulo, valor) => {
    y += 18;
    ctx.fillStyle = '#64748b';
    ctx.font = fonte(600, 18);
    ctx.fillText(rotulo.toUpperCase(), M, y);
    y += 34;
    ctx.fillStyle = '#1e293b';
    ctx.font = fonte(500, 26);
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
  ctx.strokeStyle = '#cbd5e1';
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
  ctx.fillStyle = '#1e293b';
  ctx.font = fonte(700, 32);
  ctx.fillText(formatarCodigo(inscricao.codigo), W / 2, qrY + qr + 56);
  ctx.fillStyle = '#64748b';
  ctx.font = fonte(500, 20);
  ctx.fillText('Apresente este QR code na entrada do evento', W / 2, qrY + qr + 92);

  return canvas.toDataURL('image/png');
}

/* ------------------------------------------------------------------ */
/* Ingresso                                                            */
/* ------------------------------------------------------------------ */

/** Linha "rótulo + valor" do ingresso */
function Detalhe({ icone: Icone, rotulo, children }) {
  return (
    <div className="flex gap-3">
      <Icone size={18} className="mt-0.5 shrink-0 text-brand-500" />
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">{rotulo}</p>
        <p className="text-sm font-medium text-slate-800 first-letter:uppercase">{children}</p>
      </div>
    </div>
  );
}

/* Recortes laterais do ingresso: o gradiente deixa os cantos transparentes de verdade */
const RAIO_RECORTE = 16;
const recorte = (lado) => ({
  background: `radial-gradient(circle at 0 ${lado}, transparent ${RAIO_RECORTE}px, #fff ${RAIO_RECORTE + 0.5}px) left / 51% 100% no-repeat,
    radial-gradient(circle at 100% ${lado}, transparent ${RAIO_RECORTE}px, #fff ${RAIO_RECORTE + 0.5}px) right / 51% 100% no-repeat`,
});

/**
 * Ingresso da inscrição com o QR code de check-in.
 * - inscricao: { codigo, status, presenca, dataPresenca, evento: { titulo, data, local } }
 * - comemorar: true logo após a inscrição (mostra confete e "Inscrição confirmada!")
 */
export default function QrCodeModal({ inscricao, nomeParticipante, aoFechar, comemorar = false }) {
  const canvasRef = useRef(null);
  const [confete, setConfete] = useState(false);
  const aberto = !!inscricao;
  const evento = inscricao?.evento;
  const cancelada = inscricao?.status === 'cancelada';

  // Confete por alguns segundos, só na comemoração
  useEffect(() => {
    if (!aberto || !comemorar) return undefined;
    setConfete(true);
    const t = setTimeout(() => setConfete(false), 5500);
    return () => clearTimeout(t);
  }, [aberto, comemorar]);

  // ESC fecha e a página de fundo não rola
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
      <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={aoFechar} />
      {confete && <Confete />}

      <div className="relative z-10 my-auto w-full max-w-sm animate-ingresso">
        <button
          type="button"
          onClick={aoFechar}
          className="absolute -top-11 right-0 rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white"
          aria-label="Fechar"
        >
          <X size={22} />
        </button>

        {/* drop-shadow acompanha o formato recortado do ingresso */}
        <div className="drop-shadow-2xl">
          {/* Parte de cima: confirmação e dados */}
          <section className="rounded-t-2xl px-7 pt-7 pb-6" style={recorte('100%')}>
            <div className="flex flex-col items-center text-center">
              <div className={`animate-check rounded-full p-3 ${cancelada ? 'bg-red-50 text-red-600' : 'bg-brand-50 text-brand-600'}`}>
                {cancelada ? <XCircle size={36} /> : <CheckCircle2 size={36} />}
              </div>
              <h2 className="mt-3 text-xl font-semibold text-slate-900">{titulo}</h2>
              <p className="mt-1 text-sm text-slate-500">{subtitulo}</p>
            </div>

            <div className="mt-6 border-t-2 border-dashed border-slate-200 pt-5">
              <p className="flex items-start gap-2 text-base font-semibold text-slate-900">
                <Ticket size={18} className="mt-0.5 shrink-0 text-brand-500" />
                {evento?.titulo || 'Evento'}
              </p>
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
            </div>
          </section>

          {/* Parte de baixo: QR code (a linha picotada fica entre os dois recortes) */}
          <section className="rounded-b-2xl px-7 pb-7 text-center" style={recorte('0')}>
            <div className="mx-2 mb-5 border-t-2 border-dashed border-slate-200" aria-hidden="true" />
            <div className={`mx-auto inline-block rounded-xl border border-slate-100 p-2 ${cancelada ? 'opacity-30 grayscale' : ''}`}>
              <QRCodeCanvas
                ref={canvasRef}
                value={urlCheckin(inscricao.codigo)}
                size={200}
                level="M"
                marginSize={2}
                title={`QR code da inscrição ${formatarCodigo(inscricao.codigo)}`}
              />
            </div>
            <p className="mt-3 font-mono text-lg font-semibold tracking-[0.2em] text-slate-800" aria-label="Código da inscrição">
              {formatarCodigo(inscricao.codigo)}
            </p>
            <p className="text-xs text-slate-400">Se a câmera falhar, a equipe pode digitar este código</p>

            {inscricao.presenca && (
              <p className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                <CheckCircle2 size={16} />
                Presença confirmada{inscricao.dataPresenca ? ` em ${formatarDataHora(inscricao.dataPresenca)}` : ''}
              </p>
            )}
          </section>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={baixar}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-brand-700 shadow-sm hover:bg-brand-50"
          >
            <Download size={16} /> Baixar ingresso
          </button>
          <button type="button" onClick={aoFechar} className="h-11 rounded-xl px-5 text-sm font-medium text-white ring-1 ring-white/40 hover:bg-white/10">
            Fechar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
