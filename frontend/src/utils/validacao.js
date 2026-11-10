const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEFONE = /^[\d\s()+-]{8,20}$/;

/**
 * Validação básica antes de enviar. Cada regra devolve uma mensagem de erro
 * ou null. Retorna { campo: mensagem } apenas com os campos inválidos.
 */
export function validar(valores, regras) {
  const erros = {};
  for (const [campo, fns] of Object.entries(regras)) {
    for (const fn of fns) {
      const msg = fn(valores[campo], valores);
      if (msg) {
        erros[campo] = msg;
        break;
      }
    }
  }
  return erros;
}

export const obrigatorio = (msg = 'Campo obrigatório') => (v) =>
  v === undefined || v === null || String(v).trim() === '' ? msg : null;

export const minimo = (n) => (v) => (v && String(v).trim().length < n ? `Mínimo de ${n} caracteres` : null);

export const email = () => (v) => (v && !EMAIL.test(String(v).trim()) ? 'E-mail inválido' : null);

export const telefone = () => (v) => (v && !TELEFONE.test(String(v).trim()) ? 'Telefone inválido' : null);

export const inteiroMinimo = (n) => (v) => {
  const num = Number(v);
  if (v === '' || v === undefined) return null;
  return !Number.isInteger(num) || num < n ? `Informe um número inteiro maior ou igual a ${n}` : null;
};

/** Remove strings vazias (a API rejeita campos com tipo errado, não vazios) */
export const semVazios = (obj) =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]).filter(([, v]) => v !== ''));
