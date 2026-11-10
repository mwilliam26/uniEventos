import { useState } from 'react';
import { validar } from '../utils/validacao';

/**
 * Estado de formulário com validação básica no cliente.
 * aoEnviar só é chamado se não houver erros.
 */
export function useFormulario(valoresIniciais, regras = {}) {
  const [valores, setValores] = useState(valoresIniciais);
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);

  const alterar = (campo, valor) => {
    setValores((v) => ({ ...v, [campo]: valor }));
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }));
  };

  /** Props prontas para <Input>: value, onChange e erro */
  const campo = (nome) => ({
    name: nome,
    value: valores[nome] ?? '',
    onChange: (e) => alterar(nome, e.target.value),
    erro: erros[nome],
  });

  const enviar = (aoEnviar) => async (e) => {
    e?.preventDefault();
    const novosErros = validar(valores, regras);
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;

    setEnviando(true);
    try {
      await aoEnviar(valores);
    } catch (err) {
      // Erros de validação da API voltam para os campos correspondentes
      if (err?.detalhes?.length) {
        const daApi = {};
        err.detalhes.forEach((d) => {
          if (d.campo && d.campo in valores) daApi[d.campo] = d.mensagem;
        });
        setErros((atual) => ({ ...atual, ...daApi }));
      }
      throw err;
    } finally {
      setEnviando(false);
    }
  };

  return { valores, setValores, erros, alterar, campo, enviar, enviando };
}
