const crypto = require('crypto');

/**
 * Código único da inscrição, usado no QR code de validação.
 * 12 caracteres sem símbolos ambíguos (sem 0/O, 1/I/L), fácil de digitar
 * quando a câmera não está disponível. Ex.: "K7Q2M9XD4TPA" (exibido K7Q2-M9XD-4TPA).
 */
const ALFABETO = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // 31 símbolos
const TAMANHO = 12;
const FORMATO = new RegExp(`^[${ALFABETO}]{${TAMANHO}}$`);

function gerarCodigo() {
  const bytes = crypto.randomBytes(TAMANHO);
  let codigo = '';
  for (let i = 0; i < TAMANHO; i++) codigo += ALFABETO[bytes[i] % ALFABETO.length];
  return codigo;
}

/**
 * Aceita o código digitado (com ou sem hífens/espaços, minúsculo)
 * ou a URL inteira lida do QR code (…/check-in?codigo=XXXX).
 * Retorna o código normalizado ou null se o formato for inválido.
 */
function normalizarCodigo(entrada) {
  if (typeof entrada !== 'string') return null;
  let texto = entrada.trim();
  const daUrl = texto.match(/[?&]codigo=([^&#\s]+)/i);
  if (daUrl) texto = decodeURIComponent(daUrl[1]);
  const codigo = texto.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return FORMATO.test(codigo) ? codigo : null;
}

module.exports = { gerarCodigo, normalizarCodigo, FORMATO };
