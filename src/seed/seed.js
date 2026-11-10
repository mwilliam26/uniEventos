/**
 * Popula o banco com dados de exemplo (npm run seed).
 * ATENÇÃO: apaga todos os documentos das coleções antes de inserir.
 */
require('dotenv').config();

const { conectarBanco, desconectarBanco } = require('../config/database');
const Palestrante = require('../models/Palestrante');
const Evento = require('../models/Evento');
const Participante = require('../models/Participante');
const Inscricao = require('../models/Inscricao');
const Usuario = require('../models/Usuario');
const { executarMigracoes } = require('../utils/migracoes');

/** Data relativa a hoje, às 19h (mantém eventos "futuros" sempre no futuro) */
function diasAPartirDeHoje(dias) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  d.setHours(19, 0, 0, 0);
  return d;
}

async function seed() {
  await conectarBanco();

  console.log('🧹 Limpando coleções...');
  await Promise.all([
    Inscricao.deleteMany({}),
    Evento.deleteMany({}),
    Participante.deleteMany({}),
    Palestrante.deleteMany({}),
    Usuario.deleteMany({}),
  ]);
  await executarMigracoes(); // remove índices antigos antes de sincronizar
  await Promise.all([Palestrante, Evento, Participante, Inscricao, Usuario].map((m) => m.syncIndexes()));

  console.log('🎓 Inserindo participantes...');
  const participantes = await Participante.insertMany([
    { nome: 'Maria Silva', email: 'maria.silva@aluno.uni.edu.br', curso: 'Ciência da Computação', telefone: '(11) 91111-1111' },
    { nome: 'Pedro Santos', email: 'pedro.santos@aluno.uni.edu.br', curso: 'Sistemas de Informação', telefone: '(11) 92222-2222' },
    { nome: 'Juliana Costa', email: 'juliana.costa@aluno.uni.edu.br', curso: 'Engenharia de Software', telefone: '(11) 93333-3333' },
    { nome: 'Lucas Oliveira', email: 'lucas.oliveira@aluno.uni.edu.br', curso: 'Análise e Desenvolvimento de Sistemas', telefone: '(11) 94444-4444' },
    { nome: 'Fernanda Alves', email: 'fernanda.alves@aluno.uni.edu.br', curso: 'Ciência da Computação', telefone: '(11) 95555-5555' },
    { nome: 'Rafael Gomes', email: 'rafael.gomes@aluno.uni.edu.br', curso: 'Engenharia da Computação', telefone: '(11) 96666-6666' },
    { nome: 'Camila Ribeiro', email: 'camila.ribeiro@aluno.uni.edu.br', curso: 'Sistemas de Informação', telefone: '(11) 97777-7777' },
    { nome: 'Gabriel Ferreira', email: 'gabriel.ferreira@aluno.uni.edu.br', curso: 'Design Digital', telefone: '(11) 98888-8888' },
    { nome: 'Roberto Almeida', email: 'roberto.almeida@uni.edu.br', curso: 'Coordenação de Computação', telefone: '(11) 90000-0001' },
  ]);
  const [maria, pedro, juliana, lucas, fernanda, rafael, camila, , roberto] = participantes;

  console.log('🔐 Criando contas de acesso...');
  // create() (e não insertMany) para passar pelo hash de senha do model
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@unieventos.com';
  const adminSenha = process.env.ADMIN_SENHA || 'admin123';
  const senha = process.env.SEED_SENHA_PARTICIPANTE || '123456';
  await Usuario.create({ nome: 'Administrador', email: adminEmail, senha: adminSenha, papel: 'admin' });
  const contaDe = (p) => Usuario.create({ nome: p.nome, email: p.email, senha, papel: 'participante', participante: p._id });
  // Roberto organiza a maioria dos eventos; Pedro é aluno e organiza o Hackathon
  const [contaRoberto, , contaPedro] = await Promise.all([contaDe(roberto), contaDe(maria), contaDe(pedro), contaDe(juliana)]);

  console.log('🎤 Inserindo palestrantes (do organizador Roberto)...');
  const [ana, carlos, beatriz, diego] = await Palestrante.insertMany(
    [
      { nome: 'Ana Souza', email: 'ana.souza@uni.edu.br', area: 'Inteligência Artificial', bio: 'Doutora em Ciência da Computação, pesquisa aprendizado de máquina.' },
      { nome: 'Carlos Lima', email: 'carlos.lima@uni.edu.br', area: 'Engenharia de Software', bio: 'Desenvolvedor back-end há 12 anos, especialista em Node.js.' },
      { nome: 'Beatriz Rocha', email: 'beatriz.rocha@uni.edu.br', area: 'Segurança da Informação', bio: 'Pentester e professora de segurança web.' },
      { nome: 'Diego Martins', email: 'diego.martins@uni.edu.br', area: 'Ciência de Dados', bio: 'Cientista de dados com foco em Python e visualização.' },
    ].map((p) => ({ ...p, criadoPor: contaRoberto._id }))
  );

  console.log('📅 Inserindo eventos...');
  const doRoberto = { organizador: contaRoberto._id };
  const [ia, node, seguranca, semana, dados, hackathon] = await Evento.insertMany([
    {
      ...doRoberto,
      titulo: 'Introdução à Inteligência Artificial',
      descricao: 'Conceitos fundamentais de IA e aplicações no dia a dia.',
      data: diasAPartirDeHoje(10),
      local: 'Auditório Central',
      vagas: 50,
      categoria: 'palestra',
      palestrantes: [ana._id],
    },
    {
      ...doRoberto,
      titulo: 'Minicurso de Node.js e APIs REST',
      descricao: 'Construa uma API completa com Express e MongoDB. (Vagas limitadas!)',
      data: diasAPartirDeHoje(15),
      local: 'Laboratório 2',
      vagas: 3,
      categoria: 'minicurso',
      palestrantes: [carlos._id],
    },
    {
      ...doRoberto,
      titulo: 'Workshop de Segurança Web',
      descricao: 'OWASP Top 10 na prática.',
      data: diasAPartirDeHoje(20),
      local: 'Laboratório 5',
      vagas: 20,
      categoria: 'workshop',
      palestrantes: [beatriz._id],
    },
    {
      ...doRoberto,
      titulo: 'Semana de Tecnologia 2026',
      descricao: 'Uma semana de palestras, oficinas e networking.',
      data: diasAPartirDeHoje(-30),
      local: 'Centro de Convenções',
      vagas: 100,
      categoria: 'semana_tecnologia',
      status: 'encerrado',
      palestrantes: [ana._id, carlos._id, diego._id],
    },
    {
      ...doRoberto,
      titulo: 'Análise de Dados com Python',
      descricao: 'Pandas, NumPy e Matplotlib do zero.',
      data: diasAPartirDeHoje(25),
      local: 'Laboratório 1',
      vagas: 25,
      categoria: 'minicurso',
      status: 'cancelado',
      palestrantes: [diego._id],
    },
    {
      organizador: contaPedro._id,
      titulo: 'Hackathon Universitário',
      descricao: '24 horas de desenvolvimento em equipes.',
      data: diasAPartirDeHoje(40),
      local: 'Ginásio',
      vagas: 30,
      categoria: 'outro',
      palestrantes: [],
    },
  ]);

  console.log('📝 Inserindo inscrições...');
  const insc = (participante, evento, extra = {}) => ({ participante: participante._id, evento: evento._id, ...extra });
  await Inscricao.insertMany([
    // Minicurso de Node.js: 3/3 vagas -> ESGOTADO
    insc(maria, node),
    insc(pedro, node),
    insc(juliana, node),
    // Introdução à IA
    insc(maria, ia),
    insc(lucas, ia),
    insc(fernanda, ia),
    insc(rafael, ia, { status: 'cancelada' }),
    // Workshop de Segurança
    insc(pedro, seguranca),
    insc(camila, seguranca),
    // Semana de Tecnologia (encerrada) com presenças
    insc(maria, semana, { presenca: true, dataPresenca: diasAPartirDeHoje(-30) }),
    insc(pedro, semana, { presenca: true, dataPresenca: diasAPartirDeHoje(-30) }),
    insc(juliana, semana, { presenca: true, dataPresenca: diasAPartirDeHoje(-30) }),
    insc(lucas, semana, { presenca: false }),
    insc(fernanda, semana, { presenca: true, dataPresenca: diasAPartirDeHoje(-30) }),
    insc(rafael, semana, { presenca: false }),
  ]);
  await Inscricao.garantirCodigos();

  const totais = await Promise.all([
    Palestrante.countDocuments(),
    Participante.countDocuments(),
    Evento.countDocuments(),
    Inscricao.countDocuments(),
  ]);

  console.log('\n✅ Seed concluído!');
  console.log(`   Palestrantes: ${totais[0]} | Participantes: ${totais[1]} | Eventos: ${totais[2]} | Inscrições: ${totais[3]}`);
  console.log('\nContas de acesso (desenvolvimento):');
  console.log(`   Super admin:  ${adminEmail} / ${adminSenha}`);
  console.log(`   Organizador:  ${roberto.email} / ${senha} (5 eventos)`);
  console.log(`   Participante: ${maria.email} / ${senha} (também Juliana)`);
  console.log(`   Pedro (${pedro.email}) é participante e organiza o Hackathon`);
  console.log('\nIDs úteis para testes:');
  console.log(`   Evento ESGOTADO (Node.js, 3/3):  ${node._id}`);
  console.log(`   Evento aberto (IA):              ${ia._id}`);
  console.log(`   Evento cancelado (Python):       ${dados._id}`);
  console.log(`   Evento encerrado (Semana):       ${semana._id}`);
  console.log(`   Evento do Pedro (Hackathon):     ${hackathon._id}`);
  console.log(`   Participante Maria (com inscrições): ${maria._id}`);
  console.log(`   Participante Gabriel (sem inscrições): ${participantes[7]._id}`);
  console.log(`   Palestrante Carlos (vinculado):  ${carlos._id}`);
}

seed()
  .catch((err) => {
    console.error('❌ Erro no seed:', err);
    process.exitCode = 1;
  })
  .finally(() => desconectarBanco());
