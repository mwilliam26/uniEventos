import { useEffect, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';
import { Camera, CameraOff, QrCode } from 'lucide-react';
import Button from './ui/Button';

export default function LeitorQrCode({ aoLer, pausado = false }) {
  const videoRef = useRef(null);
  const scannerRef = useRef(null);
  const ultimaLeitura = useRef({ texto: '', quando: 0 });
  const aoLerRef = useRef(aoLer);
  const pausadoRef = useRef(pausado);
  const [ativo, setAtivo] = useState(false);
  const [iniciando, setIniciando] = useState(false);
  const [erro, setErro] = useState('');

  aoLerRef.current = aoLer;
  pausadoRef.current = pausado;

  useEffect(() => () => scannerRef.current?.destroy(), []);

  const ligar = async () => {
    setErro('');
    setIniciando(true);
    try {
      if (!window.isSecureContext) {
        throw new Error('A câmera só funciona em https ou em localhost. Use a digitação do código.');
      }
      if (!(await QrScanner.hasCamera())) throw new Error('Nenhuma câmera encontrada neste dispositivo.');

      if (!scannerRef.current) {
        scannerRef.current = new QrScanner(
          videoRef.current,
          (resultado) => {
            if (pausadoRef.current) return;
            const agora = Date.now();
            const { texto, quando } = ultimaLeitura.current;
            if (resultado.data === texto && agora - quando < 3000) return;
            ultimaLeitura.current = { texto: resultado.data, quando: agora };
            aoLerRef.current(resultado.data);
          },
          { preferredCamera: 'environment', highlightScanRegion: true, highlightCodeOutline: true, maxScansPerSecond: 5 }
        );
      }
      await scannerRef.current.start();
      setAtivo(true);
    } catch (err) {
      const negado = err?.name === 'NotAllowedError' || /permission|denied/i.test(String(err));
      setErro(negado ? 'Permissão da câmera negada. Libere o acesso nas configurações do navegador.' : err?.message || String(err));
    } finally {
      setIniciando(false);
    }
  };

  const desligar = () => {
    scannerRef.current?.stop();
    setAtivo(false);
  };

  return (
    <div>
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-ink sm:aspect-video">
        <video ref={videoRef} className={`h-full w-full object-cover ${ativo ? '' : 'invisible'}`} muted playsInline />
        {!ativo && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <div className="flex h-36 w-36 items-center justify-center rounded-2xl border-2 border-brand-400/70 bg-brand-600/20 text-brand-200">
              <QrCode size={52} strokeWidth={1.5} />
            </div>
            <p className="font-mono text-xs text-brand-100">Ligue a câmera e aponte para o ingresso do participante</p>
          </div>
        )}
      </div>
      {erro && (
        <p className="mt-3 rounded-[10px] border border-alpine-danger/30 bg-alpine-danger-soft px-3.5 py-2.5 text-sm font-medium text-alpine-danger" role="alert">
          {erro}
        </p>
      )}
      <div className="mt-3.5">
        {ativo ? (
          <Button variante="secundario" tamanho="lg" icone={CameraOff} onClick={desligar} className="w-full">
            Desligar câmera
          </Button>
        ) : (
          <Button tamanho="lg" icone={Camera} onClick={ligar} carregando={iniciando} className="w-full">
            Ligar câmera
          </Button>
        )}
      </div>
    </div>
  );
}
