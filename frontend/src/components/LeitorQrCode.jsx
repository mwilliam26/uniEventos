import { useEffect, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';
import { Camera, CameraOff } from 'lucide-react';
import Button from './ui/Button';

/**
 * Leitor de QR code pela câmera (biblioteca qr-scanner).
 * Chama aoLer(texto) a cada leitura; leituras repetidas do mesmo QR
 * em menos de 3 segundos são ignoradas.
 * A câmera só funciona em https ou em localhost.
 */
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

  // Libera a câmera ao sair da página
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
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-900 sm:aspect-video">
        <video ref={videoRef} className={`h-full w-full object-cover ${ativo ? '' : 'invisible'}`} muted playsInline />
        {!ativo && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-slate-300">
            <CameraOff size={36} className="text-slate-500" />
            <p className="text-sm">Câmera desligada</p>
          </div>
        )}
      </div>
      {erro && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {erro}
        </p>
      )}
      <div className="mt-3">
        {ativo ? (
          <Button variante="secundario" icone={CameraOff} onClick={desligar} className="w-full">
            Desligar câmera
          </Button>
        ) : (
          <Button icone={Camera} onClick={ligar} carregando={iniciando} className="w-full">
            Ligar câmera
          </Button>
        )}
      </div>
    </div>
  );
}
