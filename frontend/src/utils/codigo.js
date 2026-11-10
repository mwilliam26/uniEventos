/** Código da inscrição (QR code): 12 caracteres, exibido como XXXX-XXXX-XXXX */

const FORMATO = /^[2-9A-HJKMNP-Z]{12}$/;

export const formatarCodigo = (codigo = '') => codigo.replace(/(.{4})(?=.)/g, '$1-');

/**
 * Extrai o código de um texto lido pela câmera ou digitado:
 * aceita a URL do QR code (…?codigo=XXXX), hífens, espaços e minúsculas.
 * Retorna null se não for um código válido.
 */
export function extrairCodigo(texto = '') {
  let valor = String(texto).trim();
  const daUrl = valor.match(/[?&]codigo=([^&#\s]+)/i);
  if (daUrl) valor = decodeURIComponent(daUrl[1]);
  const codigo = valor.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return FORMATO.test(codigo) ? codigo : null;
}

/**
 * Conteúdo do QR code: link para a tela de check-in já com o código.
 * Assim, se a equipe ler com a câmera do celular, o link abre direto o check-in.
 */
export const urlCheckin = (codigo) => `${window.location.origin}/painel/check-in?codigo=${codigo}`;
