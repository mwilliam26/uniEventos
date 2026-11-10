import { useCallback, useEffect, useRef, useState } from 'react';
import { toastErro } from '../utils/notificacoes';

/**
 * Executa uma chamada à API sempre que as dependências mudam.
 * Retorna { dados, carregando, erro, recarregar }.
 * Respostas fora de ordem são descartadas (evita "piscar" ao filtrar rápido).
 */
export function useApi(fn, deps = []) {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const ultimaChamada = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const executar = useCallback(fn, deps);

  const recarregar = useCallback(async () => {
    const id = ++ultimaChamada.current;
    setCarregando(true);
    try {
      const resultado = await executar();
      if (id === ultimaChamada.current) {
        setDados(resultado);
        setErro(null);
      }
    } catch (e) {
      if (id === ultimaChamada.current) {
        setErro(e);
        toastErro(e);
      }
    } finally {
      if (id === ultimaChamada.current) setCarregando(false);
    }
  }, [executar]);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  return { dados, carregando, erro, recarregar };
}
