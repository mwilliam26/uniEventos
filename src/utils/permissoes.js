const Evento = require('../models/Evento');
const AppError = require('./AppError');

/**
 * Regras de acesso do painel do organizador.
 * - Qualquer usuário logado pode criar eventos e vira o organizador (dono) deles.
 * - Só o dono do evento gerencia o evento, suas inscrições e o check-in.
 * - O super admin (papel "admin") pode tudo.
 */

const ehAdmin = (usuario) => usuario?.papel === 'admin';

const idDe = (valor) => String(valor?._id ?? valor);

/** O usuário é o organizador do evento (ou admin)? */
const ehDono = (usuario, evento) => ehAdmin(usuario) || (!!evento?.organizador && idDe(evento.organizador) === idDe(usuario._id));

/** Lança 403 se o usuário não puder gerenciar o evento */
function garantirDono(usuario, evento, mensagem = 'Apenas o organizador deste evento pode realizar esta ação') {
  if (!ehDono(usuario, evento)) throw new AppError(403, mensagem);
}

/** IDs dos eventos organizados pelo usuário */
const idsEventosDo = (usuario) => Evento.find({ organizador: usuario._id }).distinct('_id');

/** Filtro de "dono" para consultas de palestrantes (admin vê todos) */
const filtroPalestrantesDo = (usuario) => (ehAdmin(usuario) ? {} : { criadoPor: usuario._id });

module.exports = { ehAdmin, ehDono, garantirDono, idsEventosDo, filtroPalestrantesDo };
