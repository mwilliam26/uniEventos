/**
 * Gera a coleção e os ambientes do Thunder Client (extensão do VS Code).
 *   node thunder-client/gerar-colecao.js
 *
 * A ordem das requisições é a ordem da demonstração: dá para rodar tudo de
 * uma vez ("Run All") logo depois de um `npm run seed`.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const id = () => crypto.randomUUID();
const agora = new Date().toISOString();
const colId = id();

// auth: qual token usar (variável do ambiente) · salvar: { variavel: 'json.caminho' } · espera: status HTTP
const PASTAS = [
  ['0. Autenticação', [
    { nome: 'Login do admin (guarda o token)', metodo: 'POST', url: '/api/auth/login', corpo: { email: '{{adminEmail}}', senha: '{{adminSenha}}' }, salvar: { tokenAdmin: 'json.token' }, espera: 200 },
    { nome: 'Login da participante Maria', metodo: 'POST', url: '/api/auth/login', corpo: { email: '{{participanteEmail}}', senha: '{{participanteSenha}}' }, salvar: { tokenParticipante: 'json.token' }, espera: 200 },
    { nome: 'Login do organizador Roberto', metodo: 'POST', url: '/api/auth/login', corpo: { email: '{{organizadorEmail}}', senha: '{{organizadorSenha}}' }, salvar: { tokenOrganizador: 'json.token' }, espera: 200 },
    { nome: '[401] Rota protegida sem token', metodo: 'GET', url: '/api/participantes', espera: 401 },
  ]],
  ['1. Buscar IDs do seed', [
    { nome: 'Evento esgotado (Minicurso de Node.js)', metodo: 'GET', url: '/api/eventos?busca=Node', salvar: { eventoEsgotadoId: 'json.dados[0]._id' }, espera: 200 },
    { nome: 'Evento cancelado (Análise de Dados)', metodo: 'GET', url: '/api/eventos?status=cancelado', salvar: { eventoCanceladoId: 'json.dados[0]._id' }, espera: 200 },
    { nome: 'Evento de outro organizador (Hackathon, do Pedro)', metodo: 'GET', url: '/api/eventos?busca=Hackathon', salvar: { eventoHackathonId: 'json.dados[0]._id' }, espera: 200 },
    { nome: 'Participante sem inscrições (Gabriel)', metodo: 'GET', url: '/api/participantes?nome=Gabriel', auth: 'tokenAdmin', salvar: { participanteLivreId: 'json.dados[0]._id' }, espera: 200 },
  ]],
  ['2. Palestrantes (CRUD)', [
    { nome: 'Create: criar palestrante', metodo: 'POST', url: '/api/palestrantes', auth: 'tokenAdmin', corpo: { nome: 'Helena Prado', email: 'helena.prado@uni.edu.br', area: 'Computação em Nuvem', bio: 'Arquiteta de soluções em nuvem.' }, salvar: { palestranteId: 'json._id' }, espera: 201 },
    { nome: 'Read: listar palestrantes (paginado)', metodo: 'GET', url: '/api/palestrantes?page=1&limit=5&sort=nome', auth: 'tokenAdmin', espera: 200 },
    { nome: 'Read: buscar palestrante por ID', metodo: 'GET', url: '/api/palestrantes/{{palestranteId}}', auth: 'tokenAdmin', espera: 200 },
    { nome: 'Update: atualizar palestrante', metodo: 'PUT', url: '/api/palestrantes/{{palestranteId}}', auth: 'tokenAdmin', corpo: { area: 'Cloud e DevOps' }, espera: 200 },
  ]],
  ['3. Eventos (CRUD + filtros)', [
    { nome: 'Create: criar evento com 1 vaga', metodo: 'POST', url: '/api/eventos', auth: 'tokenAdmin', corpo: { titulo: 'Workshop de Docker na Prática', descricao: 'Containers do zero ao deploy.', data: '2030-06-10T19:00:00.000Z', local: 'Laboratório 3', vagas: 1, categoria: 'workshop', palestrantes: ['{{palestranteId}}'] }, salvar: { eventoId: 'json._id' }, espera: 201 },
    { nome: 'Read: listar com filtros (categoria + status)', metodo: 'GET', url: '/api/eventos?categoria=workshop&status=aberto', espera: 200 },
    { nome: 'Read: busca no título + período', metodo: 'GET', url: '/api/eventos?busca=docker&dataInicio=2030-01-01&dataFim=2030-12-31', espera: 200 },
    { nome: 'Read: paginação e ordenação', metodo: 'GET', url: '/api/eventos?page=1&limit=3&sort=-vagas', espera: 200 },
    { nome: 'Read: buscar evento por ID', metodo: 'GET', url: '/api/eventos/{{eventoId}}', espera: 200 },
    { nome: 'Update: atualizar evento', metodo: 'PUT', url: '/api/eventos/{{eventoId}}', auth: 'tokenAdmin', corpo: { local: 'Auditório Central' }, espera: 200 },
    { nome: 'Regra 7: vagas do evento', metodo: 'GET', url: '/api/eventos/{{eventoId}}/vagas', espera: 200 },
  ]],
  ['4. Participantes (CRUD)', [
    { nome: 'Create: criar participante', metodo: 'POST', url: '/api/participantes', auth: 'tokenAdmin', corpo: { nome: 'Lívia Martins', email: 'livia.martins@aluno.uni.edu.br', curso: 'Sistemas de Informação', telefone: '(11) 98765-4321' }, salvar: { participanteId: 'json._id' }, espera: 201 },
    { nome: 'Read: listar participantes', metodo: 'GET', url: '/api/participantes?page=1&limit=5&sort=nome', auth: 'tokenAdmin', espera: 200 },
    { nome: 'Read: buscar participante por ID', metodo: 'GET', url: '/api/participantes/{{participanteId}}', auth: 'tokenAdmin', espera: 200 },
    { nome: 'Update: atualizar participante', metodo: 'PUT', url: '/api/participantes/{{participanteId}}', auth: 'tokenAdmin', corpo: { curso: 'Engenharia de Software' }, espera: 200 },
  ]],
  ['5. Inscrições (CRUD + regras de negócio)', [
    { nome: 'Create: inscrever participante no evento', metodo: 'POST', url: '/api/inscricoes', auth: 'tokenAdmin', corpo: { participante: '{{participanteId}}', evento: '{{eventoId}}' }, salvar: { inscricaoId: 'json._id', codigoInscricao: 'json.codigo' }, espera: 201 },
    { nome: 'Read: listar inscrições do evento', metodo: 'GET', url: '/api/inscricoes?evento={{eventoId}}&status=confirmada', auth: 'tokenAdmin', espera: 200 },
    { nome: 'Read: buscar inscrição por ID', metodo: 'GET', url: '/api/inscricoes/{{inscricaoId}}', auth: 'tokenAdmin', espera: 200 },
    { nome: '[409] Regra 2: inscrição duplicada', metodo: 'POST', url: '/api/inscricoes', auth: 'tokenAdmin', corpo: { participante: '{{participanteId}}', evento: '{{eventoId}}' }, espera: 409 },
    { nome: '[409] Regra 1: vagas esgotadas (evento de 1 vaga)', metodo: 'POST', url: '/api/inscricoes', auth: 'tokenAdmin', corpo: { participante: '{{participanteLivreId}}', evento: '{{eventoId}}' }, espera: 409 },
    { nome: '[409] Regra 1: vagas esgotadas (Minicurso de Node.js)', metodo: 'POST', url: '/api/inscricoes', auth: 'tokenAdmin', corpo: { participante: '{{participanteLivreId}}', evento: '{{eventoEsgotadoId}}' }, espera: 409 },
    { nome: '[409] Regra 3: evento cancelado', metodo: 'POST', url: '/api/inscricoes', auth: 'tokenAdmin', corpo: { participante: '{{participanteLivreId}}', evento: '{{eventoCanceladoId}}' }, espera: 409 },
    { nome: 'Regra 4: inscritos do evento (populate)', metodo: 'GET', url: '/api/eventos/{{eventoId}}/inscritos', auth: 'tokenAdmin', espera: 200 },
    { nome: 'Check-in: consultar QR code da inscrição', metodo: 'GET', url: '/api/inscricoes/codigo/{{codigoInscricao}}', auth: 'tokenAdmin', espera: 200 },
    { nome: 'Check-in: validar QR code (registra presença)', metodo: 'POST', url: '/api/inscricoes/codigo/{{codigoInscricao}}/validar', auth: 'tokenAdmin', espera: 200 },
    { nome: '[409] Check-in repetido (já validada)', metodo: 'POST', url: '/api/inscricoes/codigo/{{codigoInscricao}}/validar', auth: 'tokenAdmin', espera: 409 },
    { nome: 'Update: atualizar inscrição (tira a presença)', metodo: 'PUT', url: '/api/inscricoes/{{inscricaoId}}', auth: 'tokenAdmin', corpo: { presenca: false }, espera: 200 },
    { nome: 'Regra 6: registrar presença', metodo: 'PATCH', url: '/api/inscricoes/{{inscricaoId}}/presenca', auth: 'tokenAdmin', corpo: { presenca: true }, espera: 200 },
    { nome: '[409] Regra 10: excluir evento com inscrição', metodo: 'DELETE', url: '/api/eventos/{{eventoId}}', auth: 'tokenAdmin', espera: 409 },
    { nome: '[409] Regra 10: excluir participante com inscrição', metodo: 'DELETE', url: '/api/participantes/{{participanteId}}', auth: 'tokenAdmin', espera: 409 },
    { nome: '[409] Regra 10: excluir palestrante vinculado', metodo: 'DELETE', url: '/api/palestrantes/{{palestranteId}}', auth: 'tokenAdmin', espera: 409 },
    { nome: 'Regra 5: cancelar inscrição (libera a vaga)', metodo: 'PATCH', url: '/api/inscricoes/{{inscricaoId}}/cancelar', auth: 'tokenAdmin', espera: 200 },
    { nome: 'Delete: excluir inscrição', metodo: 'DELETE', url: '/api/inscricoes/{{inscricaoId}}', auth: 'tokenAdmin', espera: 204 },
  ]],
  ['6. Relatório (aggregate)', [
    { nome: 'Regra 11: resumo (por categoria, mais concorridos, presença)', metodo: 'GET', url: '/api/relatorios/resumo?limite=5', auth: 'tokenAdmin', espera: 200 },
  ]],
  ['7. Permissões (participante e organizador)', [
    { nome: 'Participante: minhas inscrições', metodo: 'GET', url: '/api/me/inscricoes', auth: 'tokenParticipante', espera: 200 },
    { nome: '[403] Participante no cadastro geral', metodo: 'GET', url: '/api/participantes', auth: 'tokenParticipante', espera: 403 },
    { nome: 'Organizador: meus eventos', metodo: 'GET', url: '/api/eventos?meus=true', auth: 'tokenOrganizador', espera: 200 },
    { nome: '[403] Organizador editando evento de outro', metodo: 'PUT', url: '/api/eventos/{{eventoHackathonId}}', auth: 'tokenOrganizador', corpo: { local: 'Outro lugar' }, espera: 403 },
  ]],
  ['8. Validação e erros', [
    { nome: '[400] Dados inválidos (Zod)', metodo: 'POST', url: '/api/participantes', auth: 'tokenAdmin', corpo: { nome: 'A', email: 'email-invalido' }, espera: 400 },
    { nome: '[400] ID inválido', metodo: 'GET', url: '/api/eventos/123', espera: 400 },
    { nome: '[404] Evento inexistente', metodo: 'GET', url: '/api/eventos/6650f1a2b3c4d5e6f7a8b9c0', espera: 404 },
  ]],
  ['9. Limpeza (Delete)', [
    { nome: 'Delete: excluir evento', metodo: 'DELETE', url: '/api/eventos/{{eventoId}}', auth: 'tokenAdmin', espera: 204 },
    { nome: 'Delete: excluir palestrante', metodo: 'DELETE', url: '/api/palestrantes/{{palestranteId}}', auth: 'tokenAdmin', espera: 204 },
    { nome: 'Delete: excluir participante', metodo: 'DELETE', url: '/api/participantes/{{participanteId}}', auth: 'tokenAdmin', espera: 204 },
  ]],
];

const folders = [];
const requests = [];
PASTAS.forEach(([nomePasta, itens], p) => {
  const pastaId = id();
  folders.push({ _id: pastaId, name: nomePasta, containerId: '', created: agora, sortNum: (p + 1) * 10000 });
  itens.forEach((r, i) => {
    const tests = [{ type: 'res-code', custom: '', action: 'equal', value: String(r.espera) }];
    for (const [variavel, caminho] of Object.entries(r.salvar || {})) {
      tests.push({ type: 'set-env-var', custom: caminho, action: 'setto', value: `{{${variavel}}}` });
    }
    requests.push({
      _id: id(),
      colId,
      containerId: pastaId,
      name: r.nome,
      url: `{{baseUrl}}${r.url}`,
      method: r.metodo,
      sortNum: (i + 1) * 10000,
      created: agora,
      modified: agora,
      headers: [],
      params: [],
      body: r.corpo ? { type: 'json', raw: JSON.stringify(r.corpo, null, 2), form: [] } : { type: 'none', raw: '', form: [] },
      auth: r.auth ? { type: 'bearer', bearer: `{{${r.auth}}}` } : { type: 'none' },
      tests,
    });
  });
});

const colecao = {
  clientName: 'Thunder Client',
  collectionName: 'UniEventos API',
  collectionId: colId,
  dateExported: agora,
  version: '1.2',
  folders,
  requests,
  ref: 'uni-eventos',
};

// Credenciais = as contas de exemplo criadas pelo `npm run seed` (veja o README)
const variaveis = (baseUrl) => [
  { name: 'baseUrl', value: baseUrl },
  { name: 'adminEmail', value: 'admin@unieventos.com' },
  { name: 'adminSenha', value: 'admin123' },
  { name: 'participanteEmail', value: 'maria.silva@aluno.uni.edu.br' },
  { name: 'participanteSenha', value: '123456' },
  { name: 'organizadorEmail', value: 'roberto.almeida@uni.edu.br' },
  { name: 'organizadorSenha', value: '123456' },
];
const ambiente = (nome, baseUrl) => ({
  clientName: 'Thunder Client',
  environmentName: nome,
  dateExported: agora,
  version: '1.1',
  folder: '',
  variables: variaveis(baseUrl),
});

const dir = __dirname;
fs.writeFileSync(path.join(dir, 'thunder-collection_UniEventos.json'), JSON.stringify(colecao, null, 2) + '\n');
fs.writeFileSync(path.join(dir, 'thunder-environment_UniEventos-Local.json'), JSON.stringify(ambiente('UniEventos Local', 'http://localhost:3000'), null, 2) + '\n');
fs.writeFileSync(path.join(dir, 'thunder-environment_UniEventos-Vercel.json'), JSON.stringify(ambiente('UniEventos Vercel', 'https://uni-eventos-pearl.vercel.app'), null, 2) + '\n');
console.log(`Coleção: ${requests.length} requisições em ${folders.length} pastas`);
