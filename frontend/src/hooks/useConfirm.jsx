import { createContext, useCallback, useContext, useRef, useState } from 'react';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import { AlertTriangle } from 'lucide-react';

const ConfirmContext = createContext(null);

/**
 * Provider da caixa de confirmação. Uso:
 *   const confirmar = useConfirm();
 *   if (await confirmar({ titulo, mensagem })) { ... }
 */
export function ConfirmProvider({ children }) {
  const [opcoes, setOpcoes] = useState(null);
  const resolver = useRef(null);

  const confirmar = useCallback((opts) => {
    setOpcoes({ confirmarTexto: 'Confirmar', perigo: true, ...opts });
    return new Promise((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const responder = (valor) => {
    resolver.current?.(valor);
    setOpcoes(null);
  };

  return (
    <ConfirmContext.Provider value={confirmar}>
      {children}
      <Modal
        aberto={!!opcoes}
        aoFechar={() => responder(false)}
        titulo={opcoes?.titulo || 'Confirmar ação'}
        tamanho="sm"
        rodape={
          <>
            <Button variante="secundario" onClick={() => responder(false)}>
              Voltar
            </Button>
            <Button variante={opcoes?.perigo ? 'perigo' : 'primario'} onClick={() => responder(true)} autoFocus>
              {opcoes?.confirmarTexto}
            </Button>
          </>
        }
      >
        <div className="flex gap-3">
          {opcoes?.perigo && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-alpine-danger-soft text-alpine-danger">
              <AlertTriangle size={20} />
            </div>
          )}
          <p className="text-sm leading-relaxed text-ink-muted">{opcoes?.mensagem}</p>
        </div>
      </Modal>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm deve ser usado dentro de <ConfirmProvider>');
  return ctx;
}
