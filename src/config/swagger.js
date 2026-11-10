/**
 * Especificação OpenAPI 3.0 da UniEventos API (servida em /api-docs).
 */

const ref = (nome) => ({ $ref: `#/components/schemas/${nome}` });
const json = (schema, example) => ({ 'application/json': { schema, ...(example ? { example } : {}) } });
const resp = (description, schema, example) => ({ description, content: json(schema, example) });

const ID = '6650f1a2b3c4d5e6f7a8b9c0';

// Respostas de erro reutilizáveis
const erros = {
  400: { $ref: '#/components/responses/BadRequest' },
  404: { $ref: '#/components/responses/NotFound' },
  409: { $ref: '#/components/responses/Conflict' },
  500: { $ref: '#/components/responses/ServerError' },
};
const pick = (...codigos) => Object.fromEntries(codigos.map((c) => [c, erros[c]]));

const paramId = (descricao) => ({
  name: 'id',
  in: 'path',
  required: true,
  description: descricao,
  schema: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
  example: ID,
});

const paramsPaginacao = (camposSort) => [
  { $ref: '#/components/parameters/page' },
  { $ref: '#/components/parameters/limit' },
  {
    name: 'sort',
    in: 'query',
    description: `Ordenação por campo(s) separados por vírgula; prefixo "-" para decrescente. Campos: ${camposSort.join(', ')}`,
    schema: { type: 'string' },
    example: `-${camposSort[0]}`,
  },
];

const lista = (item) => ({
  type: 'object',
  properties: {
    total: { type: 'integer', example: 42 },
    page: { type: 'integer', example: 1 },
    limit: { type: 'integer', example: 10 },
    totalPaginas: { type: 'integer', example: 5 },
    dados: { type: 'array', items: ref(item) },
  },
});

const timestamps = {
  createdAt: { type: 'string', format: 'date-time', readOnly: true },
  updatedAt: { type: 'string', format: 'date-time', readOnly: true },
};

/** Gera os 5 endpoints CRUD de um recurso */
function crud({ tag, singular, schema, input, update, exemploInput, exemploUpdate, filtros = [], camposSort, notaDelete }) {
  return {
    colecao: {
      get: {
        tags: [tag],
        summary: `Lista ${tag.toLowerCase()} (paginado)`,
        parameters: [...filtros, ...paramsPaginacao(camposSort)],
        responses: { 200: resp('Lista paginada', lista(schema)), ...pick(400, 500) },
      },
      post: {
        tags: [tag],
        summary: `Cria ${singular}`,
        requestBody: { required: true, content: json(ref(input), exemploInput) },
        responses: { 201: resp('Criado com sucesso', ref(schema)), ...pick(400, 404, 409, 500) },
      },
    },
    item: {
      get: {
        tags: [tag],
        summary: `Busca ${singular} por ID`,
        parameters: [paramId(`ID do(a) ${singular}`)],
        responses: { 200: resp('Encontrado', ref(schema)), ...pick(400, 404, 500) },
      },
      put: {
        tags: [tag],
        summary: `Atualiza ${singular} (envie apenas os campos a alterar)`,
        parameters: [paramId(`ID do(a) ${singular}`)],
        requestBody: { required: true, content: json(ref(update), exemploUpdate) },
        responses: { 200: resp('Atualizado com sucesso', ref(schema)), ...pick(400, 404, 409, 500) },
      },
      delete: {
        tags: [tag],
        summary: `Remove ${singular}`,
        description: notaDelete,
        parameters: [paramId(`ID do(a) ${singular}`)],
        responses: { 204: { description: 'Removido com sucesso (sem conteúdo)' }, ...pick(400, 404, 409, 500) },
      },
    },
  };
}

const qTexto = (name, description, example) => ({ name, in: 'query', description, schema: { type: 'string' }, example });
const qEnum = (name, description, valores) => ({ name, in: 'query', description, schema: { type: 'string', enum: valores } });

const CATEGORIAS = ['palestra', 'minicurso', 'workshop', 'semana_tecnologia', 'outro'];
const STATUS_EVENTO = ['aberto', 'encerrado', 'cancelado'];
const STATUS_INSCRICAO = ['confirmada', 'cancelada'];

const palestrantes = crud({
  tag: 'Palestrantes',
  singular: 'palestrante',
  schema: 'Palestrante',
  input: 'PalestranteInput',
  update: 'PalestranteUpdate',
  exemploInput: { nome: 'Ana Souza', email: 'ana.souza@uni.edu.br', bio: 'Pesquisadora em IA', area: 'Inteligência Artificial' },
  exemploUpdate: { bio: 'Doutora em Ciência da Computação' },
  filtros: [qTexto('nome', 'Busca parcial pelo nome', 'ana'), qTexto('area', 'Busca parcial pela área', 'dados')],
  camposSort: ['nome', 'email', 'area', 'createdAt', 'updatedAt'],
  notaDelete: 'Retorna **409** se o palestrante estiver vinculado a algum evento.',
});

const participantes = crud({
  tag: 'Participantes',
  singular: 'participante',
  schema: 'Participante',
  input: 'ParticipanteInput',
  update: 'ParticipanteUpdate',
  exemploInput: { nome: 'João Pereira', email: 'joao.pereira@aluno.uni.edu.br', curso: 'Sistemas de Informação', telefone: '(11) 98888-7777' },
  exemploUpdate: { telefone: '(11) 97777-6666' },
  filtros: [qTexto('nome', 'Busca parcial pelo nome', 'joão'), qTexto('curso', 'Busca parcial pelo curso', 'sistemas')],
  camposSort: ['nome', 'email', 'curso', 'createdAt', 'updatedAt'],
  notaDelete: 'Retorna **409** se o participante tiver inscrições confirmadas. Inscrições canceladas são removidas junto.',
});

const eventos = crud({
  tag: 'Eventos',
  singular: 'evento',
  schema: 'Evento',
  input: 'EventoInput',
  update: 'EventoUpdate',
  exemploInput: {
    titulo: 'Workshop de Docker',
    descricao: 'Containers na prática',
    data: '2026-12-10T19:00:00.000Z',
    local: 'Laboratório 3',
    vagas: 30,
    categoria: 'workshop',
    palestrantes: [ID],
  },
  exemploUpdate: { vagas: 40, local: 'Auditório Central' },
  filtros: [
    qEnum('categoria', 'Filtra por categoria', CATEGORIAS),
    qEnum('status', 'Filtra por status', STATUS_EVENTO),
    qTexto('local', 'Busca parcial pelo local', 'auditório'),
    qTexto('busca', 'Busca parcial no título', 'node'),
    { name: 'dataInicio', in: 'query', description: 'Eventos a partir desta data (inclusive)', schema: { type: 'string', format: 'date' }, example: '2026-11-01' },
    { name: 'dataFim', in: 'query', description: 'Eventos até esta data (inclusive)', schema: { type: 'string', format: 'date' }, example: '2026-12-31' },
  ],
  camposSort: ['data', 'titulo', 'local', 'vagas', 'categoria', 'status', 'createdAt', 'updatedAt'],
  notaDelete: 'Retorna **409** se o evento tiver inscrições confirmadas. Inscrições canceladas são removidas junto.',
});
eventos.colecao.post.description = 'Requer login. Quem cria vira o **organizador** do evento. Os palestrantes informados precisam ser do próprio organizador (404 caso contrário).';
eventos.colecao.get.parameters.unshift({ name: 'meus', in: 'query', description: 'true = só os eventos que o usuário logado organiza (requer token)', schema: { type: 'string', enum: ['true', 'false'] } });
eventos.item.put.description = 'Só o organizador do evento (ou admin): **403** para os demais. Retorna **409** ao tentar reduzir as vagas abaixo do número de inscrições confirmadas.';
eventos.item.delete.description = 'Só o organizador do evento (ou admin). ' + eventos.item.delete.description;

const inscricoes = crud({
  tag: 'Inscrições',
  singular: 'inscrição',
  schema: 'Inscricao',
  input: 'InscricaoInput',
  update: 'InscricaoUpdate',
  exemploInput: { participante: ID, evento: '6650f1a2b3c4d5e6f7a8b9c1' },
  exemploUpdate: { presenca: true },
  filtros: [
    qTexto('evento', 'ID do evento', ID),
    qTexto('participante', 'ID do participante', ID),
    qEnum('status', 'Filtra por status', STATUS_INSCRICAO),
    qEnum('presenca', 'Filtra por presença', ['true', 'false']),
  ],
  camposSort: ['dataInscricao', 'status', 'presenca', 'createdAt', 'updatedAt'],
});
inscricoes.colecao.post.description = [
  'Regras aplicadas:',
  '- **404** se participante ou evento não existir;',
  '- **409** se o evento estiver *cancelado*, *encerrado* ou com data já passada;',
  '- **409** se o participante já tiver inscrição confirmada no evento (inscrição duplicada);',
  '- **409** se as vagas estiverem esgotadas (conta apenas inscrições confirmadas).',
  '',
  'Se existir uma inscrição **cancelada** do mesmo participante no evento, ela é reativada.',
].join('\n');
inscricoes.colecao.post.responses[409] = {
  description: 'Conflito com regra de negócio',
  content: {
    'application/json': {
      schema: ref('Erro'),
      examples: {
        vagasEsgotadas: {
          summary: 'Vagas esgotadas',
          value: { sucesso: false, erro: { status: 409, mensagem: 'Vagas esgotadas: o evento "Minicurso de Node.js" já possui 3 de 3 vagas ocupadas' } },
        },
        duplicada: {
          summary: 'Inscrição duplicada',
          value: { sucesso: false, erro: { status: 409, mensagem: 'O participante "Maria Silva" já está inscrito no evento "Minicurso de Node.js"' } },
        },
        eventoCancelado: {
          summary: 'Evento cancelado',
          value: { sucesso: false, erro: { status: 409, mensagem: 'Não é possível se inscrever: o evento "Análise de Dados" foi cancelado' } },
        },
      },
    },
  },
};
inscricoes.item.put.description =
  'Atualiza `status` e/ou `presenca`. Participante e evento não podem ser alterados. Reconfirmar uma inscrição cancelada passa pelas regras de vagas e situação do evento.';

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'UniEventos API',
    version: '1.0.0',
    description: [
      'API REST de gestão de eventos acadêmicos — atividade OAT2 de Desenvolvimento de APIs.',
      '',
      '**Formato de erro padrão:** `{ "sucesso": false, "erro": { "status": 400, "mensagem": "...", "detalhes": [...] } }`',
      '',
      '**Listagens** aceitam `page`, `limit` (máx. 100) e `sort` e retornam `total`, `page`, `limit`, `totalPaginas` e `dados`.',
    ].join('\n'),
  },
  servers: [{ url: '/', description: 'Servidor atual' }],
  tags: [
    { name: 'Palestrantes' },
    { name: 'Eventos' },
    { name: 'Participantes' },
    { name: 'Inscrições' },
    { name: 'Relatórios' },
  ],
  paths: {
    '/api/palestrantes': palestrantes.colecao,
    '/api/palestrantes/{id}': palestrantes.item,
    '/api/eventos': eventos.colecao,
    '/api/eventos/{id}': eventos.item,
    '/api/eventos/{id}/inscritos': {
      get: {
        tags: ['Eventos'],
        summary: 'Lista os participantes inscritos no evento',
        parameters: [
          paramId('ID do evento'),
          { name: 'status', in: 'query', description: 'Status das inscrições (padrão: confirmada)', schema: { type: 'string', enum: ['confirmada', 'cancelada', 'todas'], default: 'confirmada' } },
        ],
        responses: { 200: resp('Inscritos do evento', ref('Inscritos')), ...pick(400, 404, 500) },
      },
    },
    '/api/eventos/{id}/vagas': {
      get: {
        tags: ['Eventos'],
        summary: 'Total de vagas, ocupadas e disponíveis',
        parameters: [paramId('ID do evento')],
        responses: { 200: resp('Resumo de vagas', ref('Vagas')), ...pick(400, 404, 500) },
      },
    },
    '/api/participantes': participantes.colecao,
    '/api/participantes/{id}': participantes.item,
    '/api/inscricoes': inscricoes.colecao,
    '/api/inscricoes/{id}': inscricoes.item,
    '/api/inscricoes/{id}/cancelar': {
      patch: {
        tags: ['Inscrições'],
        summary: 'Cancela a inscrição e libera a vaga',
        parameters: [paramId('ID da inscrição')],
        responses: {
          200: resp('Inscrição cancelada', ref('CancelamentoResposta')),
          409: { description: 'Inscrição já cancelada', content: json(ref('Erro'), { sucesso: false, erro: { status: 409, mensagem: 'Esta inscrição já está cancelada' } }) },
          ...pick(400, 404, 500),
        },
      },
    },
    '/api/inscricoes/{id}/presenca': {
      patch: {
        tags: ['Inscrições'],
        summary: 'Registra (ou remove) a presença do participante',
        parameters: [paramId('ID da inscrição')],
        requestBody: {
          required: false,
          content: json({ type: 'object', properties: { presenca: { type: 'boolean', default: true } } }, { presenca: true }),
        },
        responses: {
          200: resp('Presença atualizada', ref('PresencaResposta')),
          409: { description: 'Inscrição cancelada', content: json(ref('Erro'), { sucesso: false, erro: { status: 409, mensagem: 'Não é possível registrar presença em uma inscrição cancelada' } }) },
          ...pick(400, 404, 500),
        },
      },
    },
    '/api/relatorios/resumo': {
      get: {
        tags: ['Relatórios'],
        summary: 'Resumo geral (MongoDB aggregate)',
        description: 'Total de eventos por categoria, eventos mais concorridos e taxa de presença por evento.',
        parameters: [{ name: 'limite', in: 'query', description: 'Quantidade de eventos mais concorridos (padrão 5, máx. 50)', schema: { type: 'integer', default: 5, minimum: 1, maximum: 50 } }],
        responses: { 200: resp('Resumo', ref('Resumo')), ...pick(400, 500) },
      },
    },
  },
  components: {
    parameters: {
      page: { name: 'page', in: 'query', description: 'Página (inicia em 1)', schema: { type: 'integer', minimum: 1, default: 1 } },
      limit: { name: 'limit', in: 'query', description: 'Itens por página', schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 } },
    },
    responses: {
      BadRequest: {
        description: 'Dados ou parâmetros inválidos',
        content: json(ref('Erro'), {
          sucesso: false,
          erro: { status: 400, mensagem: 'Dados inválidos', detalhes: [{ campo: 'email', mensagem: 'E-mail inválido' }] },
        }),
      },
      NotFound: {
        description: 'Recurso não encontrado',
        content: json(ref('Erro'), { sucesso: false, erro: { status: 404, mensagem: 'Evento não encontrado' } }),
      },
      Conflict: {
        description: 'Conflito (registro duplicado ou regra de negócio)',
        content: json(ref('Erro'), {
          sucesso: false,
          erro: { status: 409, mensagem: 'Já existe um registro com o mesmo valor para: email', detalhes: [{ campo: 'email', mensagem: 'Valor já cadastrado' }] },
        }),
      },
      ServerError: {
        description: 'Erro interno',
        content: json(ref('Erro'), { sucesso: false, erro: { status: 500, mensagem: 'Erro interno do servidor' } }),
      },
    },
    schemas: {
      Erro: {
        type: 'object',
        properties: {
          sucesso: { type: 'boolean', example: false },
          erro: {
            type: 'object',
            properties: {
              status: { type: 'integer', example: 400 },
              mensagem: { type: 'string', example: 'Dados inválidos' },
              detalhes: {
                type: 'array',
                items: { type: 'object', properties: { campo: { type: 'string' }, mensagem: { type: 'string' } } },
              },
            },
          },
        },
      },

      PalestranteInput: {
        type: 'object',
        required: ['nome', 'email'],
        additionalProperties: false,
        properties: {
          nome: { type: 'string', minLength: 2, maxLength: 120, example: 'Ana Souza' },
          email: { type: 'string', format: 'email', example: 'ana.souza@uni.edu.br' },
          bio: { type: 'string', maxLength: 2000, example: 'Pesquisadora em Inteligência Artificial' },
          area: { type: 'string', maxLength: 120, example: 'Inteligência Artificial' },
        },
      },
      PalestranteUpdate: {
        type: 'object',
        additionalProperties: false,
        minProperties: 1,
        properties: {
          nome: { type: 'string' },
          email: { type: 'string', format: 'email' },
          bio: { type: 'string' },
          area: { type: 'string' },
        },
      },
      Palestrante: {
        allOf: [
          { type: 'object', properties: { _id: { type: 'string', example: ID } } },
          { $ref: '#/components/schemas/PalestranteInput' },
          { type: 'object', properties: timestamps },
        ],
      },

      ParticipanteInput: {
        type: 'object',
        required: ['nome', 'email'],
        additionalProperties: false,
        properties: {
          nome: { type: 'string', minLength: 2, maxLength: 120, example: 'João Pereira' },
          email: { type: 'string', format: 'email', example: 'joao.pereira@aluno.uni.edu.br' },
          curso: { type: 'string', example: 'Sistemas de Informação' },
          telefone: { type: 'string', example: '(11) 98888-7777' },
        },
      },
      ParticipanteUpdate: {
        type: 'object',
        additionalProperties: false,
        minProperties: 1,
        properties: {
          nome: { type: 'string' },
          email: { type: 'string', format: 'email' },
          curso: { type: 'string' },
          telefone: { type: 'string' },
        },
      },
      Participante: {
        allOf: [
          { type: 'object', properties: { _id: { type: 'string', example: ID } } },
          { $ref: '#/components/schemas/ParticipanteInput' },
          { type: 'object', properties: timestamps },
        ],
      },

      EventoInput: {
        type: 'object',
        required: ['titulo', 'data', 'vagas'],
        additionalProperties: false,
        properties: {
          titulo: { type: 'string', minLength: 3, maxLength: 200, example: 'Workshop de Docker' },
          descricao: { type: 'string', example: 'Containers na prática' },
          data: { type: 'string', format: 'date-time', example: '2026-12-10T19:00:00.000Z' },
          local: { type: 'string', example: 'Laboratório 3' },
          vagas: { type: 'integer', minimum: 1, example: 30 },
          categoria: { type: 'string', enum: CATEGORIAS, default: 'outro' },
          status: { type: 'string', enum: STATUS_EVENTO, default: 'aberto' },
          palestrantes: { type: 'array', items: { type: 'string', example: ID }, description: 'IDs de palestrantes' },
        },
      },
      EventoUpdate: {
        type: 'object',
        additionalProperties: false,
        minProperties: 1,
        properties: {
          titulo: { type: 'string' },
          descricao: { type: 'string' },
          data: { type: 'string', format: 'date-time' },
          local: { type: 'string' },
          vagas: { type: 'integer', minimum: 1 },
          categoria: { type: 'string', enum: CATEGORIAS },
          status: { type: 'string', enum: STATUS_EVENTO },
          palestrantes: { type: 'array', items: { type: 'string' } },
        },
      },
      Evento: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: ID },
          titulo: { type: 'string', example: 'Workshop de Docker' },
          descricao: { type: 'string' },
          data: { type: 'string', format: 'date-time' },
          local: { type: 'string' },
          vagas: { type: 'integer', example: 30 },
          vagasOcupadas: { type: 'integer', example: 12, readOnly: true, description: 'Inscrições confirmadas (apenas em GET)' },
          vagasDisponiveis: { type: 'integer', example: 18, readOnly: true, description: 'Vagas restantes (apenas em GET)' },
          categoria: { type: 'string', enum: CATEGORIAS },
          status: { type: 'string', enum: STATUS_EVENTO },
          palestrantes: {
            type: 'array',
            items: {
              type: 'object',
              properties: { _id: { type: 'string' }, nome: { type: 'string' }, email: { type: 'string' }, area: { type: 'string' } },
            },
          },
          organizador: {
            type: 'object',
            readOnly: true,
            description: 'Usuário que criou o evento (definido automaticamente)',
            properties: { _id: { type: 'string' }, nome: { type: 'string', example: 'Roberto Almeida' } },
          },
          ...timestamps,
        },
      },

      InscricaoInput: {
        type: 'object',
        required: ['participante', 'evento'],
        additionalProperties: false,
        properties: {
          participante: { type: 'string', description: 'ID do participante', example: ID },
          evento: { type: 'string', description: 'ID do evento', example: '6650f1a2b3c4d5e6f7a8b9c1' },
        },
      },
      InscricaoUpdate: {
        type: 'object',
        additionalProperties: false,
        minProperties: 1,
        properties: {
          status: { type: 'string', enum: STATUS_INSCRICAO },
          presenca: { type: 'boolean' },
        },
      },
      Inscricao: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: ID },
          participante: {
            type: 'object',
            properties: { _id: { type: 'string' }, nome: { type: 'string' }, email: { type: 'string' }, curso: { type: 'string' } },
          },
          evento: {
            type: 'object',
            properties: {
              _id: { type: 'string' },
              titulo: { type: 'string' },
              data: { type: 'string', format: 'date-time' },
              local: { type: 'string' },
              status: { type: 'string' },
              vagas: { type: 'integer' },
            },
          },
          status: { type: 'string', enum: STATUS_INSCRICAO, example: 'confirmada' },
          presenca: { type: 'boolean', example: false },
          dataPresenca: { type: 'string', format: 'date-time', nullable: true, description: 'Quando a presença foi registrada' },
          dataInscricao: { type: 'string', format: 'date-time' },
          codigo: { type: 'string', example: 'K7Q2M9XD4TPA', description: 'Código único da inscrição (conteúdo do QR code)' },
          ...timestamps,
        },
      },

      Vagas: {
        type: 'object',
        properties: {
          evento: { type: 'object', properties: { _id: { type: 'string' }, titulo: { type: 'string' }, status: { type: 'string' } } },
          totalVagas: { type: 'integer', example: 30 },
          ocupadas: { type: 'integer', example: 12 },
          disponiveis: { type: 'integer', example: 18 },
        },
      },
      Inscritos: {
        type: 'object',
        properties: {
          evento: {
            type: 'object',
            properties: { _id: { type: 'string' }, titulo: { type: 'string' }, data: { type: 'string', format: 'date-time' }, status: { type: 'string' } },
          },
          total: { type: 'integer', example: 2 },
          inscritos: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                inscricaoId: { type: 'string' },
                status: { type: 'string' },
                presenca: { type: 'boolean' },
                dataInscricao: { type: 'string', format: 'date-time' },
                participante: ref('Participante'),
              },
            },
          },
        },
      },
      CancelamentoResposta: {
        type: 'object',
        properties: {
          mensagem: { type: 'string', example: 'Inscrição cancelada com sucesso. A vaga foi liberada.' },
          inscricao: ref('Inscricao'),
          vagas: { type: 'object', properties: { totalVagas: { type: 'integer' }, ocupadas: { type: 'integer' }, disponiveis: { type: 'integer' } } },
        },
      },
      PresencaResposta: {
        type: 'object',
        properties: {
          mensagem: { type: 'string', example: 'Presença registrada com sucesso' },
          inscricao: ref('Inscricao'),
        },
      },
      Resumo: {
        type: 'object',
        example: {
          geradoEm: '2026-11-09T12:00:00.000Z',
          totais: { eventos: 6, participantes: 8, palestrantes: 4, inscricoes: { confirmadas: 13, canceladas: 1 } },
          eventosPorCategoria: [
            { categoria: 'minicurso', total: 2 },
            { categoria: 'palestra', total: 1 },
          ],
          eventosMaisConcorridos: [
            { eventoId: ID, titulo: 'Semana de Tecnologia 2026', vagas: 100, inscritos: 6, disponiveis: 94, ocupacaoPercentual: 6 },
          ],
          taxaPresencaPorEvento: [
            { eventoId: ID, titulo: 'Semana de Tecnologia 2026', inscritos: 6, presentes: 4, ausentes: 2, taxaPresencaPercentual: 66.67 },
          ],
        },
        properties: {
          geradoEm: { type: 'string', format: 'date-time' },
          totais: { type: 'object' },
          eventosPorCategoria: {
            type: 'array',
            items: { type: 'object', properties: { categoria: { type: 'string' }, total: { type: 'integer' } } },
          },
          eventosMaisConcorridos: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                eventoId: { type: 'string' },
                titulo: { type: 'string' },
                data: { type: 'string', format: 'date-time' },
                status: { type: 'string' },
                vagas: { type: 'integer' },
                inscritos: { type: 'integer' },
                disponiveis: { type: 'integer' },
                ocupacaoPercentual: { type: 'number' },
              },
            },
          },
          taxaPresencaPorEvento: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                eventoId: { type: 'string' },
                titulo: { type: 'string' },
                inscritos: { type: 'integer' },
                presentes: { type: 'integer' },
                ausentes: { type: 'integer' },
                taxaPresencaPercentual: { type: 'number' },
              },
            },
          },
        },
      },
    },
  },
};

/* ------------------------------------------------------------------ */
/* Autenticação (JWT) e área do participante                           */
/* ------------------------------------------------------------------ */

swaggerSpec.info.description += [
  '',
  '',
  '**Autenticação:** faça `POST /api/auth/login`, copie o `token` e clique em **Authorize** (cadeado) para usá-lo.',
  '- **Públicas**: `GET /api/eventos`, `GET /api/eventos/{id}` e `GET /api/eventos/{id}/vagas`.',
  '- **Qualquer usuário logado** cria eventos e vira o **organizador** (dono) deles.',
  '- **Só o organizador** do evento edita, exclui, vê inscritos, gerencia inscrições e faz check-in. Palestrantes e relatório são de cada organizador.',
  '- **Área do participante**: `/api/me/*` (age sempre sobre o participante logado).',
  '- **Super admin** (papel `admin`): acesso total, incluindo `/api/participantes` e `POST /api/inscricoes`.',
].join('\n');

swaggerSpec.tags.unshift({ name: 'Autenticação' });
swaggerSpec.tags.push({ name: 'Área do participante' });

swaggerSpec.components.securitySchemes = {
  bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
};
// Por padrão toda rota exige token; as públicas sobrescrevem com security: []
swaggerSpec.security = [{ bearerAuth: [] }];

swaggerSpec.components.responses.Unauthorized = {
  description: 'Não autenticado (token ausente, inválido ou expirado)',
  content: json(ref('Erro'), { sucesso: false, erro: { status: 401, mensagem: 'Autenticação necessária. Faça login para continuar.' } }),
};
swaggerSpec.components.responses.Forbidden = {
  description: 'Sem permissão para este recurso',
  content: json(ref('Erro'), { sucesso: false, erro: { status: 403, mensagem: 'Você não tem permissão para acessar este recurso' } }),
};

swaggerSpec.components.schemas.UsuarioLogado = {
  type: 'object',
  properties: {
    _id: { type: 'string', example: ID },
    nome: { type: 'string', example: 'Maria Silva' },
    email: { type: 'string', example: 'maria.silva@aluno.uni.edu.br' },
    papel: { type: 'string', enum: ['admin', 'participante'] },
    participante: { allOf: [ref('Participante')], nullable: true },
  },
};
swaggerSpec.components.schemas.LoginResposta = {
  type: 'object',
  properties: { token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIs...' }, usuario: ref('UsuarioLogado') },
};

const publico = { security: [] };

// Escopo por organizador
palestrantes.colecao.get.description = 'Lista somente os palestrantes cadastrados pelo usuário logado (admin vê todos).';
palestrantes.colecao.post.description = 'O palestrante pertence a quem o cadastrou. O e-mail é único por organizador.';
palestrantes.item.get.description = 'Palestrante de outro organizador responde **404**.';
participantes.colecao.get.description = '**Somente super admin.** Participantes se cadastram pelo site (/api/auth/registro).';
inscricoes.colecao.get.description = 'O organizador vê só as inscrições dos próprios eventos (filtrar por evento de outro: **403**).';
inscricoes.colecao.post.description = '**Somente super admin** (participantes se inscrevem por POST /api/me/inscricoes).\n\n' + inscricoes.colecao.post.description;
swaggerSpec.paths['/api/relatorios/resumo'].get.description = 'Números apenas dos eventos do organizador logado (admin: todos).';

Object.assign(swaggerSpec.paths, {
  '/api/auth/login': {
    post: {
      ...publico,
      tags: ['Autenticação'],
      summary: 'Login (admin ou participante)',
      description: 'Retorna um token JWT. Após 20 tentativas falhas em 15 minutos, responde 429.',
      requestBody: {
        required: true,
        content: json(
          { type: 'object', required: ['email', 'senha'], properties: { email: { type: 'string' }, senha: { type: 'string' } } },
          { email: 'admin@unieventos.com', senha: 'admin123' }
        ),
      },
      responses: {
        200: resp('Login realizado', ref('LoginResposta')),
        401: { description: 'Credenciais inválidas', content: json(ref('Erro'), { sucesso: false, erro: { status: 401, mensagem: 'E-mail ou senha inválidos' } }) },
        429: { description: 'Muitas tentativas', content: json(ref('Erro')) },
        ...pick(400, 500),
      },
    },
  },
  '/api/auth/registro': {
    post: {
      ...publico,
      tags: ['Autenticação'],
      summary: 'Cadastro de participante (cria conta e participante)',
      description: 'Se o e-mail já existir como participante cadastrado pelo admin (sem conta), a conta é vinculada a ele.',
      requestBody: {
        required: true,
        content: json(
          {
            type: 'object',
            required: ['nome', 'email', 'senha'],
            properties: {
              nome: { type: 'string' },
              email: { type: 'string', format: 'email' },
              senha: { type: 'string', minLength: 6 },
              curso: { type: 'string' },
              telefone: { type: 'string' },
            },
          },
          { nome: 'Thiago Moreira', email: 'thiago@aluno.uni.edu.br', senha: 'minhasenha', curso: 'Ciência da Computação' }
        ),
      },
      responses: { 201: resp('Conta criada (já logado)', ref('LoginResposta')), ...pick(400, 409, 500) },
    },
  },
  '/api/auth/me': {
    get: {
      tags: ['Autenticação'],
      summary: 'Dados do usuário logado',
      responses: { 200: resp('Usuário', { type: 'object', properties: { usuario: ref('UsuarioLogado') } }), 500: erros[500] },
    },
  },
  '/api/me/inscricoes': {
    get: {
      tags: ['Área do participante'],
      summary: 'Minhas inscrições',
      parameters: [qEnum('status', 'Filtra por status', STATUS_INSCRICAO), ...paramsPaginacao(['dataInscricao', 'status', 'createdAt'])],
      responses: { 200: resp('Lista paginada', lista('Inscricao')), ...pick(400, 500) },
    },
    post: {
      tags: ['Área do participante'],
      summary: 'Inscrever-me em um evento',
      description: 'Aplica as mesmas regras da inscrição feita pelo admin (vagas, duplicidade, evento indisponível).',
      requestBody: {
        required: true,
        content: json({ type: 'object', required: ['evento'], properties: { evento: { type: 'string' } } }, { evento: ID }),
      },
      responses: { 201: resp('Inscrição realizada', ref('Inscricao')), 409: inscricoes.colecao.post.responses[409], ...pick(400, 404, 500) },
    },
  },
  '/api/me/inscricoes/{id}/cancelar': {
    patch: {
      tags: ['Área do participante'],
      summary: 'Cancelar minha inscrição',
      description: 'Só cancela inscrições do próprio participante (as de outras pessoas respondem 404) e de eventos que ainda não aconteceram.',
      parameters: [paramId('ID da inscrição')],
      responses: { 200: resp('Inscrição cancelada', ref('CancelamentoResposta')), ...pick(400, 404, 409, 500) },
    },
  },
  '/api/me/perfil': {
    get: {
      tags: ['Área do participante'],
      summary: 'Meus dados de participante',
      responses: { 200: resp('Participante', ref('Participante')), ...pick(404, 500) },
    },
    put: {
      tags: ['Área do participante'],
      summary: 'Atualizar meus dados (nome, curso e telefone)',
      requestBody: {
        required: true,
        content: json(
          { type: 'object', properties: { nome: { type: 'string' }, curso: { type: 'string' }, telefone: { type: 'string' } } },
          { curso: 'Engenharia de Software' }
        ),
      },
      responses: { 200: resp('Atualizado', ref('Participante')), ...pick(400, 404, 500) },
    },
  },
});

const paramCodigo = {
  name: 'codigo',
  in: 'path',
  required: true,
  description: 'Código da inscrição (12 caracteres; aceita minúsculas e hífens)',
  schema: { type: 'string' },
  example: 'K7Q2-M9XD-4TPA',
};
const checkinResposta = {
  type: 'object',
  properties: {
    situacao: { type: 'string', enum: ['pode_validar', 'ja_validada', 'cancelada', 'evento_cancelado', 'validada'] },
    mensagem: { type: 'string' },
    inscricao: ref('Inscricao'),
  },
};
Object.assign(swaggerSpec.paths, {
  '/api/inscricoes/codigo/{codigo}': {
    get: {
      tags: ['Inscrições'],
      summary: 'Consultar inscrição pelo código do QR code (check-in)',
      description: 'Não altera nada. Informa a situação: pode_validar, ja_validada, cancelada ou evento_cancelado.',
      parameters: [paramCodigo],
      responses: { 200: resp('Inscrição encontrada', checkinResposta), ...pick(400, 404, 500) },
    },
  },
  '/api/inscricoes/codigo/{codigo}/validar': {
    post: {
      tags: ['Inscrições'],
      summary: 'Validar QR code (registrar presença)',
      description: 'Registra a presença e a data/hora do check-in. **409** se a inscrição estiver cancelada, o evento cancelado ou a presença já tiver sido registrada.',
      parameters: [paramCodigo],
      responses: { 200: resp('Presença registrada', checkinResposta), ...pick(400, 404, 409, 500) },
    },
  },
});

// Catálogo de eventos é público
['/api/eventos', '/api/eventos/{id}', '/api/eventos/{id}/vagas'].forEach((p) => {
  swaggerSpec.paths[p].get.security = [];
});

// Acrescenta 401/403 em todas as operações protegidas
for (const operacoes of Object.values(swaggerSpec.paths)) {
  for (const op of Object.values(operacoes)) {
    if (op.security && op.security.length === 0) continue;
    op.responses[401] = op.responses[401] || { $ref: '#/components/responses/Unauthorized' };
    op.responses[403] = op.responses[403] || { $ref: '#/components/responses/Forbidden' };
  }
}

module.exports = swaggerSpec;
