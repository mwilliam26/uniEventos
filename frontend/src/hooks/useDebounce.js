import { useEffect, useState } from 'react';

/** Atrasa a atualização de um valor (ex.: busca enquanto o usuário digita). */
export function useDebounce(valor, atraso = 400) {
  const [debounced, setDebounced] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(valor), atraso);
    return () => clearTimeout(t);
  }, [valor, atraso]);
  return debounced;
}
