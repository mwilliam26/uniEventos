const mongoose = require('mongoose');
const { z } = require('zod');

/* Mensagens do Zod em português: locale oficial como base + mensagens próprias */
z.config(z.locales.pt());
z.config({
  customError: (issue) => {
    switch (issue.code) {
      case 'invalid_type':
        if (issue.input === undefined || issue.input === null) return 'Campo obrigatório';
        if (issue.expected === 'date') return 'Data inválida';
        return `Tipo inválido: esperado ${issue.expected}`;
      case 'too_small':
        if (issue.origin === 'string') return `Deve ter no mínimo ${issue.minimum} caractere(s)`;
        if (issue.origin === 'number') return `Deve ser maior ou igual a ${issue.minimum}`;
        if (issue.origin === 'array') return `Deve ter no mínimo ${issue.minimum} item(ns)`;
        break;
      case 'too_big':
        if (issue.origin === 'string') return `Deve ter no máximo ${issue.maximum} caractere(s)`;
        if (issue.origin === 'number') return `Deve ser menor ou igual a ${issue.maximum}`;
        if (issue.origin === 'array') return `Deve ter no máximo ${issue.maximum} item(ns)`;
        break;
      case 'invalid_format':
        if (issue.format === 'email') return 'E-mail inválido';
        return 'Formato inválido';
      case 'invalid_value':
        return `Valor inválido. Opções aceitas: ${issue.values.join(', ')}`;
      case 'unrecognized_keys':
        return `Campo(s) não permitido(s): ${issue.keys.join(', ')}`;
      default:
        break;
    }
    return undefined; // usa a mensagem do locale pt
  },
});

/** ObjectId do MongoDB em formato string */
const objectId = z
  .string()
  .trim()
  .refine((v) => mongoose.isValidObjectId(v) && /^[a-f\d]{24}$/i.test(v), { message: 'ID inválido' });

/** Data aceita como string ISO (ex.: 2026-12-01T19:00:00Z) ou timestamp */
const data = z.preprocess(
  (v) => (v === undefined || v === null || v === '' ? undefined : new Date(v)),
  z.date()
);

/** Booleano vindo da query string ("true"/"false") */
const booleanoQuery = z.enum(['true', 'false']).transform((v) => v === 'true');

/** Texto opcional com tamanho máximo */
const textoOpcional = (max = 2000) => z.string().trim().max(max).optional();

/**
 * Parâmetros de paginação e ordenação.
 * @param {string[]} camposOrdenaveis campos permitidos no "sort"
 */
const paginacao = (camposOrdenaveis) => ({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sort: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || v.split(',').every((c) => camposOrdenaveis.includes(c.replace(/^-/, ''))),
      { message: `Ordenação inválida. Campos aceitos: ${camposOrdenaveis.join(', ')} (use "-" para decrescente)` }
    ),
});

/** Schema de params com :id */
const idParams = z.object({ id: objectId });

/** Garante que o corpo de uma atualização tenha ao menos um campo */
const naoVazio = (schema) =>
  schema.refine((obj) => Object.keys(obj).length > 0, { message: 'Informe ao menos um campo para atualizar' });

module.exports = { z, objectId, data, booleanoQuery, textoOpcional, paginacao, idParams, naoVazio };
