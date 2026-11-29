# 🎓 UniEventos

API REST para gestão de **eventos acadêmicos** (palestras, minicursos, workshops, semanas de tecnologia), com cadastro de palestrantes, participantes e controle de inscrições, vagas e presença.

O projeto tem duas partes: a **API** (pasta raiz, `src/`) e o **front-end** em React (pasta `frontend/`).

Desenvolvida para a atividade **OAT2** da disciplina **Desenvolvimento de API's** — back-end com CRUD completo usando banco de documentos (MongoDB).

## 🧰 Tecnologias

- **Node.js** + **Express 5**
- **MongoDB** + **Mongoose** (local ou MongoDB Atlas)
- **Zod 4** — validação de entrada
- **swagger-ui-express** — documentação interativa (OpenAPI 3)
- **JWT** (jsonwebtoken) + **bcryptjs** — login e senhas; **express-rate-limit** — proteção do login
- **dotenv**, **cors**, **morgan**, **nodemon**

**Front-end:** React 19 + Vite, React Router, Axios, Tailwind CSS 4, Recharts, react-hot-toast, lucide-react (ícones), qrcode.react (gera QR code) e qr-scanner (lê QR code pela câmera).

## 📁 Estrutura

```
UniEventos/
├── src/
│   ├── app.js                 # Configuração do Express (middlewares, rotas, swagger)
│   ├── server.js              # Conexão com o banco e inicialização do servidor
│   ├── config/
│   │   ├── database.js        # Conexão com MongoDB (MONGO_URI)
│   │   └── swagger.js         # Especificação OpenAPI
│   ├── models/                # Schemas Mongoose (Palestrante, Evento, Participante, Inscricao, Usuario)
│   ├── controllers/           # Lógica das rotas e regras de negócio
│   ├── routes/                # Definição das rotas
│   ├── middlewares/           # auth (JWT/papéis), validate (Zod), validateObjectId, errorHandler, notFound
│   ├── validations/           # Schemas Zod de cada recurso
│   ├── utils/                 # AppError, paginação, regras de inscrição
│   └── seed/                  # seed.js (dados de exemplo) e criarAdmin.js
├── frontend/                  # Aplicação React (Vite)
│   ├── src/
│   │   ├── pages/             # Painel admin (Dashboard, Eventos, ...), participante/ e auth/ (login e cadastro)
│   │   ├── components/
│   │   │   ├── ui/            # Button, Modal, Card, Input, Table, Pagination, Badge, ProgressBar...
│   │   │   ├── layout/        # Layout do painel (sidebar) e LayoutPublico (navbar)
│   │   │   └── ...            # EventoFormModal, InscreverModal, PessoasCrud
│   │   ├── services/          # Cliente Axios por recurso
│   │   ├── hooks/             # useAuth, useApi, useFormulario, useConfirm, useMinhasInscricoes...
│   │   └── utils/             # formatação, validação, constantes, toasts
│   └── .env.example           # VITE_API_URL
├── api/index.js               # Entrada da API como função serverless (Vercel)
├── vercel.json                # Configuração do deploy na Vercel
├── thunder-client/            # Coleção e ambientes do Thunder Client (demo da API)
├── requests.http              # Requisições de exemplo (REST Client)
├── .env.example
└── package.json
```

## 🚀 Como executar

### 1. Pré-requisitos

- [Node.js](https://nodejs.org/) 18 ou superior
- MongoDB rodando localmente **ou** um cluster gratuito no [MongoDB Atlas](https://www.mongodb.com/atlas)

### 2. Instalar as dependências

```bash
npm install
```

### 3. Configurar o `.env`

Copie o arquivo de exemplo e ajuste a conexão:

```bash
cp .env.example .env
```

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/unieventos
JWT_SECRET=um-valor-longo-e-aleatorio
JWT_EXPIRES_IN=8h
ADMIN_EMAIL=admin@unieventos.com
ADMIN_SENHA=admin123
SEED_SENHA_PARTICIPANTE=123456
NODE_ENV=development
```

Gere um `JWT_SECRET` aleatório com:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Para usar o **Atlas**, troque a `MONGO_URI` pela string de conexão do seu cluster:

```env
MONGO_URI=mongodb+srv://usuario:senha@cluster0.xxxxx.mongodb.net/unieventos?retryWrites=true&w=majority
```

> ⚠️ Erro `querySrv ECONNREFUSED` com o Atlas? O DNS da sua rede (VPN, antivírus, roteador) recusa a consulta SRV. A API já tenta de novo automaticamente com DNS públicos; se quiser fixar, adicione `DNS_SERVERS=8.8.8.8,1.1.1.1` ao `.env`.

> 💡 Sem MongoDB instalado? Com Docker: `docker run -d --name mongo -p 27017:27017 mongo:7`

### 4. Popular o banco (seed)

```bash
npm run seed
```

Cria 4 palestrantes, 9 participantes, 6 eventos e 15 inscrições. **Apaga os dados existentes antes.** Cenários incluídos:

| Evento | Situação |
| --- | --- |
| Minicurso de Node.js e APIs REST | **Esgotado** (3/3 vagas) |
| Introdução à Inteligência Artificial | Aberto, com 1 inscrição cancelada |
| Workshop de Segurança Web | Aberto |
| Semana de Tecnologia 2026 | **Encerrado**, com presenças registradas |
| Análise de Dados com Python | **Cancelado** |
| Hackathon Universitário | Aberto, sem inscrições — **organizado pelo Pedro** (um aluno) |

Também cria as **contas de acesso** de desenvolvimento:

| Papel | E-mail | Senha |
| --- | --- | --- |
| Super admin | valor de `ADMIN_EMAIL` (padrão `admin@unieventos.com`) | valor de `ADMIN_SENHA` (padrão `admin123`) |
| Organizador (5 eventos e 4 palestrantes) | `roberto.almeida@uni.edu.br` | valor de `SEED_SENHA_PARTICIPANTE` (padrão `123456`) |
| Participante + organizador do Hackathon | `pedro.santos@aluno.uni.edu.br` | idem |
| Participantes | `maria.silva@aluno.uni.edu.br`, `juliana.costa@aluno.uni.edu.br` | idem |

Ao final o script imprime as contas e os IDs úteis para testes.

> 🔐 **Antes de publicar**, troque `ADMIN_SENHA` e `JWT_SECRET`. Para criar/redefinir um admin **sem apagar dados**, use `npm run criar-admin` (lê o `.env`) ou `npm run criar-admin -- email@dominio.com SenhaForte123`.

### 5. Rodar a API

```bash
npm run dev     # desenvolvimento (nodemon)
npm start       # produção
```

- API: <http://localhost:3000/api>
- Documentação Swagger: <http://localhost:3000/api-docs>
- Especificação JSON: <http://localhost:3000/api-docs.json>

### 6. Testar

Abra o arquivo **`requests.http`** no VS Code com a extensão [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) e execute as requisições de cima para baixo (os IDs criados são reaproveitados automaticamente). Também é possível testar tudo pelo Swagger.

## 🖥️ Front-end

### Rodar tudo junto (recomendado)

Na **raiz** do projeto:

```bash
npm run install:all   # instala dependências da API e do front (só na primeira vez)
npm run dev:all       # sobe API (porta 3000) e front (porta 5173) juntos
```

Acesse **<http://localhost:5173>**. Para parar os dois, use `Ctrl+C`.

### Rodar só o front

```bash
cd frontend
cp .env.example .env   # já vem apontando para http://localhost:3000/api
npm install
npm run dev
```

A URL da API é configurada em `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

> A API precisa estar rodando (`npm run dev` na raiz). O CORS já está habilitado no back-end.

### Áreas do site

| Endereço | Quem acessa | O que tem |
| --- | --- | --- |
| `/` | Todos | Catálogo de eventos (próximos ou todos), com busca e categoria |
| `/eventos/:id` | Todos | Detalhes do evento, palestrantes e vagas; botão **Inscrever-se** |
| `/login` e `/cadastro` | Visitantes | Entrar e criar conta (uma conta serve para participar **e** organizar) |
| `/minhas-inscricoes` | Participante | Inscrições do participante, **QR code** de cada inscrição, presença e cancelamento |
| `/perfil` | Participante | Editar nome, curso e telefone |
| `/criar-evento` | Usuário logado que ainda não organiza eventos | Formulário do **primeiro evento** (sem painel) |
| `/painel/*` | Quem organiza ao menos um evento (e o super admin) | **Painel do organizador**: só os eventos que a pessoa organiza (telas abaixo) |
| `/painel/check-in` | Organizador | **Check-in por QR code** dos próprios eventos |

### Organizadores: qualquer pessoa pode criar eventos

1. Toda conta nova é um **usuário comum**: vê os eventos, se inscreve, tem "Minhas inscrições" e "Meu perfil". **Não tem painel.**
2. Ao clicar em **Criar evento** (no topo do site), quem ainda não organiza nada vai para `/criar-evento`, uma página só com o formulário. Visitantes passam pelo login/cadastro e voltam direto para ela.
3. Ao salvar o primeiro evento, a pessoa vira **organizadora desse evento**: aparece **"Meus eventos"** no menu e ela é levada ao painel do evento. Se excluir todos os eventos, o painel deixa de aparecer.
4. No painel, cada organizador **só vê e gerencia os próprios eventos**: inscritos, presenças, check-in, palestrantes e relatório. A API garante isso (403 para eventos de outra pessoa).
5. No site, nos eventos que a pessoa organiza, o botão vira **"Gerenciar evento"**.
6. O **super admin** (`ADMIN_EMAIL`) é só para manutenção: vê todos os eventos e o cadastro geral de participantes.

Visitante que clica em **Inscrever-se** é levado ao login e volta para onde estava. Links antigos `/admin/...` (inclusive QR codes já baixados) redirecionam para `/painel/...`.

### Telas do painel do organizador

| Tela | O que faz |
| --- | --- |
| **Dashboard** | Totais de eventos, participantes, inscrições e taxa de presença; gráfico de eventos por categoria; eventos mais concorridos e presença por evento |
| **Eventos** | Cards com filtros (busca, categoria, status, local, período), ordenação, paginação, barra de vagas e criar/editar/excluir |
| **Detalhe do evento** | Dados completos, palestrantes, vagas, lista de inscritos, cancelar inscrição e marcar presença |
| **Inscrições** | Inscrições dos próprios eventos com filtros por evento, situação e presença; cancelar e registrar presença |
| **Palestrantes** | CRUD dos palestrantes do organizador (cada um tem a sua lista) |
| **Participantes** | Cadastro geral — **só o super admin** |

Erros da API (vagas esgotadas, inscrição duplicada, exclusão bloqueada, e-mail repetido) aparecem em **toasts**. Exclusões e cancelamentos pedem confirmação, e os formulários são validados antes do envio.

### QR code de validação (check-in)

1. Cada inscrição recebe um **código único** de 12 caracteres (ex.: `K7Q2-M9XD-4TPA`), gerado pela API.
2. O participante abre **Minhas inscrições → QR code** (ou "Ver meu QR code" na página do evento), mostra na tela ou **baixa a imagem**.
3. Na entrada, o organizador abre **Painel → Check-in**, liga a câmera e aponta para o QR code — ou digita o código. A tela mostra participante, evento e situação; um clique em **Confirmar presença** registra a presença com data e hora. Há a opção **Confirmar automaticamente** para filas.
4. Lido de novo, o QR code avisa **"Já validada"** com o horário do check-in. Inscrições canceladas e eventos cancelados não são validados.

O QR code contém o link `/painel/check-in?codigo=XXXX`: se o organizador ler com a câmera do próprio celular, o link abre direto a tela de check-in (pedindo login, se necessário). Só o organizador do evento consegue validar o QR code.

> 📷 A câmera do navegador só funciona em **https** ou em **localhost**. Com o site publicado (https) funciona em qualquer celular; em rede local sem https, use a opção de digitar o código.

### Scripts da raiz

| Script | Descrição |
| --- | --- |
| `npm run dev` | API com nodemon |
| `npm run seed` | Popula o banco (apaga os dados atuais) |
| `npm run criar-admin` | Cria/redefine um administrador sem apagar dados |
| `npm run front:dev` | Só o front |
| `npm run dev:all` | API + front juntos |
| `npm run install:all` | Instala dependências da API e do front |
| `npm run front:build` | Build de produção do front (`frontend/dist`) |

## ☁️ Deploy na Vercel (front + API juntos)

O projeto já está pronto para a Vercel em **um único projeto**: o front vira o site e a API roda como função serverless em `/api` (mesmo domínio, sem CORS). Arquivos envolvidos: `vercel.json` e `api/index.js`.

1. Em <https://vercel.com>, entre com o GitHub e clique em **Add New → Project**.
2. Importe o repositório `uniEventos`. Deixe **Root Directory** na raiz (`./`) e **Framework Preset** como **Other** — build, instalação e saída já vêm do `vercel.json`.
3. Em **Environment Variables**, cadastre:

| Variável | Valor |
| --- | --- |
| `MONGO_URI` | String de conexão do Atlas (a mesma do `.env`) |
| `JWT_SECRET` | Valor longo e aleatório (gere com o comando da seção do `.env`) |
| `NODE_ENV` | `production` |

4. Clique em **Deploy**. Ao final, o site fica em `https://<seu-projeto>.vercel.app`:
   - Site: `/` · Painel do organizador: `/painel` · Check-in: `/painel/check-in`
   - API: `/api/...` · Swagger: `/api/docs`
5. A cada `git push` na `main`, a Vercel publica a nova versão sozinha.

**Atenção**
- No Atlas, o **Network Access** precisa permitir `0.0.0.0/0` (a Vercel usa IPs variáveis).
- **Troque a senha do admin** de exemplo antes de divulgar o link: `npm run criar-admin -- admin@unieventos.com UmaSenhaForte` (redefine a senha sem apagar dados). As contas de participante de exemplo do seed também usam senha fraca — rode o seed apenas em ambiente de testes.
- A primeira requisição depois de um tempo parado pode levar alguns segundos (*cold start* da função + conexão com o banco).
- Com o site em **https**, a câmera do check-in funciona em qualquer celular.

## 🎬 Demonstração: Thunder Client + logs do servidor e do banco

Para mostrar cada requisição saindo do Thunder Client, chegando no servidor e virando comandos no MongoDB.

**1. Ligue o log do banco** no `.env` da raiz:

```env
LOG_DB=true
```

**2. Rode a API no computador** (os logs aparecem no terminal de quem roda a API, não na Vercel):

```bash
npm run dev        # só a API (demo de back-end)
npm run dev:all    # API + site em http://localhost:5173 (demo completa)
```

Cada requisição aparece assim no terminal:

```text
➜ POST /api/inscricoes
  🍃 MongoDB participantes.findOne({ _id: ... })
  🍃 MongoDB eventos.findOne({ _id: ... })
  🍃 MongoDB inscricoes.countDocuments({ evento: ..., status: 'confirmada' })
  🍃 MongoDB inscricoes.insertOne({ participante: ..., evento: ..., status: 'confirmada', ... })
POST /api/inscricoes 201 6.8 ms
```

**3. Importe no Thunder Client** (extensão do VS Code):

1. **Collections → ☰ → Import** → `thunder-client/thunder-collection_UniEventos.json`
2. **Env → ☰ → Import** → `thunder-client/thunder-environment_UniEventos-Local.json` (ou o `-Vercel`, para o site publicado)
3. Selecione o ambiente **UniEventos Local** (sem ambiente selecionado o token não é guardado).

A coleção tem 52 requisições em 10 pastas, na ordem da demonstração: login (o token é guardado sozinho), CRUD das 4 coleções, as regras de negócio (409 de vagas esgotadas, duplicada, evento cancelado, exclusão bloqueada), check-in por QR code, relatório, permissões e erros. Cada requisição confere o status esperado na aba **Tests**. Dá para rodar tudo com **Run All** logo depois de um `npm run seed`; ela apaga no fim o que criou, então pode ser repetida. As senhas no ambiente são as das contas de exemplo do seed. Para regerar a coleção: `node thunder-client/gerar-colecao.js`.

**4. Mostre o dado no banco:** MongoDB Atlas → **Browse Collections** (ou o MongoDB Compass / extensão MongoDB do VS Code) → abra a coleção e atualize depois de cada requisição.

> Com o site da Vercel os logs ficam no painel da Vercel (**Logs**), não no terminal. Para a demo com logs, use `localhost`.

## 🎨 Guia para quem vai trabalhar no design

Todo o visual está em `frontend/` (React + Tailwind CSS 4). A API não precisa ser alterada para mudar o design.

**Rodar o projeto**
1. `npm run install:all` na raiz.
2. Copie `.env.example` para `.env` (raiz) e `frontend/.env.example` para `frontend/.env`. Peça ao dono do projeto a `MONGO_URI` do banco — ou use um MongoDB próprio/local e rode `npm run seed`.
3. `npm run dev:all` e acesse <http://localhost:5173>.

**Onde mexer**

| O quê | Onde |
| --- | --- |
| Cores da marca, fonte e tema | `frontend/src/index.css` (bloco `@theme`: troque `--color-brand-*` e `--font-sans`) |
| Componentes base (botão, card, input, modal, tabela, badge…) | `frontend/src/components/ui/` |
| Barra de navegação do site e rodapé | `frontend/src/components/layout/LayoutPublico.jsx` |
| Sidebar do painel admin | `frontend/src/components/layout/Layout.jsx` |
| Logo | `frontend/src/components/layout/Logo.jsx` e `frontend/public/favicon.svg` |
| Páginas do participante (catálogo, evento, minhas inscrições, perfil) | `frontend/src/pages/participante/` |
| Login e cadastro | `frontend/src/pages/auth/` |
| Telas do painel admin | `frontend/src/pages/` |

As telas usam a cor `brand` (ex.: `bg-brand-600`), então trocar a paleta no `index.css` muda o site inteiro. Os serviços em `frontend/src/services/` e os hooks em `frontend/src/hooks/` fazem a comunicação com a API — normalmente não precisam ser alterados para mudanças visuais.

**Fluxo sugerido no Git:** crie uma branch (`git checkout -b design/nome-da-mudanca`), faça commits pequenos e abra um Pull Request para a `main`.

## 📚 Coleções

| Coleção | Campos |
| --- | --- |
| **palestrantes** | `nome`*, `email`* (único por organizador), `bio`, `area`, `criadoPor` (ref usuário, automático) |
| **eventos** | `organizador` (ref usuário, automático), `titulo`*, `descricao`, `data`*, `local`, `vagas`* (mín. 1), `categoria` (palestra, minicurso, workshop, semana_tecnologia, outro), `status` (aberto, encerrado, cancelado — padrão aberto), `palestrantes` (refs) |
| **participantes** | `nome`*, `email`* (único), `curso`, `telefone` |
| **inscricoes** | `participante`* (ref), `evento`* (ref), `status` (confirmada, cancelada — padrão confirmada), `presenca` (padrão false), `dataPresenca`, `dataInscricao` (padrão agora), `codigo` (único, usado no QR code) |
| **usuarios** | `nome`*, `email`* (único), `senha`* (hash bcrypt), `papel` (admin, participante), `participante` (ref) |

\* obrigatório. Todas as coleções possuem `createdAt` e `updatedAt`.

## 🔐 Autenticação e permissões

Login com **JWT**: `POST /api/auth/login` devolve um `token`, que deve ir no cabeçalho `Authorization: Bearer <token>`. No Swagger, use o botão **Authorize**. Senhas são guardadas com hash **bcrypt** e nunca são retornadas.

| Acesso | Rotas |
| --- | --- |
| **Público** | `POST /api/auth/login`, `POST /api/auth/registro`, `GET /api/eventos`, `GET /api/eventos/:id`, `GET /api/eventos/:id/vagas` |
| **Qualquer usuário logado** | `POST /api/eventos` (vira organizador), `/api/palestrantes` (só os próprios), `/api/relatorios/resumo` (só os próprios eventos), `GET /api/eventos?meus=true` |
| **Organizador do evento** | `PUT`/`DELETE /api/eventos/:id`, `/api/eventos/:id/inscritos`, `/api/inscricoes` (dos próprios eventos), cancelar, presença e check-in por QR code |
| **Participante** | `/api/me/*` (sempre sobre o próprio participante) e `GET /api/auth/me` |
| **Super admin** | Tudo, incluindo `/api/participantes` e `POST /api/inscricoes` (inscrever outra pessoa manualmente) |

Respostas: **401** sem token, token inválido ou expirado; **403** sem permissão (ex.: mexer no evento de outro organizador); **429** após 20 tentativas de login/cadastro falhas em 15 minutos.

### Autenticação — `/api/auth`

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/auth/login` | Login (admin ou participante), retorna `token` e `usuario` |
| POST | `/api/auth/registro` | Cadastro de participante (cria conta + participante e já retorna o token). Se o e-mail já existir como participante sem conta, vincula a ele |
| GET | `/api/auth/me` | Usuário logado |

### Área do participante — `/api/me`

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/me/inscricoes` | Minhas inscrições (`?status=`, paginação) |
| POST | `/api/me/inscricoes` | Inscrever-me em um evento (`{ "evento": "<id>" }`), com as mesmas regras de vagas/duplicidade/evento |
| PATCH | `/api/me/inscricoes/:id/cancelar` | Cancelar minha inscrição (só as próprias e de eventos futuros) |
| GET | `/api/me/perfil` | Meus dados |
| PUT | `/api/me/perfil` | Atualizar nome, curso e telefone |

## 🛣️ Rotas do painel

### Palestrantes — `/api/palestrantes`

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/palestrantes` | Cria palestrante |
| GET | `/api/palestrantes` | Lista (filtros `nome`, `area`) |
| GET | `/api/palestrantes/:id` | Busca por ID |
| PUT | `/api/palestrantes/:id` | Atualiza (parcial) |
| DELETE | `/api/palestrantes/:id` | Remove (bloqueado se vinculado a eventos) |

### Eventos — `/api/eventos`

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/eventos` | Cria evento |
| GET | `/api/eventos` | Lista (filtros `categoria`, `status`, `local`, `busca`, `dataInicio`, `dataFim`) |
| GET | `/api/eventos/:id` | Busca por ID (com palestrantes) |
| PUT | `/api/eventos/:id` | Atualiza (parcial) |
| DELETE | `/api/eventos/:id` | Remove (bloqueado se houver inscrições confirmadas) |
| GET | `/api/eventos/:id/inscritos` | Participantes inscritos (`?status=confirmada\|cancelada\|todas`) |
| GET | `/api/eventos/:id/vagas` | Total de vagas, ocupadas e disponíveis |

### Participantes — `/api/participantes`

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/participantes` | Cria participante |
| GET | `/api/participantes` | Lista (filtros `nome`, `curso`) |
| GET | `/api/participantes/:id` | Busca por ID |
| PUT | `/api/participantes/:id` | Atualiza (parcial) |
| DELETE | `/api/participantes/:id` | Remove (bloqueado se houver inscrições confirmadas) |

### Inscrições — `/api/inscricoes`

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/inscricoes` | Inscreve participante em evento |
| GET | `/api/inscricoes` | Lista (filtros `evento`, `participante`, `status`, `presenca`) |
| GET | `/api/inscricoes/:id` | Busca por ID |
| PUT | `/api/inscricoes/:id` | Atualiza `status` e/ou `presenca` |
| DELETE | `/api/inscricoes/:id` | Remove |
| PATCH | `/api/inscricoes/:id/cancelar` | Cancela e libera a vaga |
| PATCH | `/api/inscricoes/:id/presenca` | Registra presença (`{ "presenca": true }`) |
| GET | `/api/inscricoes/codigo/:codigo` | Consulta a inscrição pelo código do QR code (situação: `pode_validar`, `ja_validada`, `cancelada`, `evento_cancelado`) |
| POST | `/api/inscricoes/codigo/:codigo/validar` | Check-in: registra a presença pelo QR code (409 se já validada ou cancelada) |

### Relatórios — `/api/relatorios`

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/relatorios/resumo` | Aggregate: eventos por categoria, mais concorridos e taxa de presença (`?limite=5`) |

### Paginação e ordenação

Todas as listagens aceitam `page` (padrão 1), `limit` (padrão 10, máx. 100) e `sort` (ex.: `sort=-data,titulo`; `-` = decrescente):

```json
{ "total": 6, "page": 1, "limit": 10, "totalPaginas": 1, "dados": [ ... ] }
```

## ⚖️ Regras de negócio

1. **Vagas esgotadas** → `409` quando as inscrições *confirmadas* atingem o limite do evento.
2. **Inscrição duplicada** → `409` (checagem no controller + índice único composto `participante + evento`). Uma inscrição *cancelada* é reativada ao se inscrever novamente.
3. **Evento indisponível** → `409` para evento cancelado, encerrado ou com data passada.
4. `GET /api/eventos/:id/inscritos` lista os inscritos com `populate`.
5. `PATCH /api/inscricoes/:id/cancelar` muda o status para `cancelada` e libera a vaga.
6. `PATCH /api/inscricoes/:id/presenca` registra a presença (não permitido em inscrição cancelada).
7. `GET /api/eventos/:id/vagas` retorna `totalVagas`, `ocupadas` e `disponiveis`.
8. Filtros em `GET /api/eventos` por `categoria`, `status`, `local`, `dataInicio`, `dataFim` e busca no título (`busca`).
9. Paginação (`page`, `limit`) e ordenação (`sort`) com `total` e `totalPaginas`.
10. **Exclusão bloqueada** (`409`): participante ou evento com inscrições confirmadas; palestrante vinculado a eventos.
11. `GET /api/relatorios/resumo` com `aggregate` ($group, $lookup, $project, $sort).

Extras: não é possível reduzir as `vagas` de um evento abaixo das inscrições confirmadas, e todos os palestrantes informados em um evento precisam existir.

## ❗ Padrão de erros

Todas as respostas de erro seguem o formato:

```json
{
  "sucesso": false,
  "erro": {
    "status": 400,
    "mensagem": "Dados inválidos",
    "detalhes": [{ "campo": "email", "mensagem": "E-mail inválido" }]
  }
}
```

| Código | Quando |
| --- | --- |
| 200 | Sucesso |
| 201 | Recurso criado |
| 204 | Recurso removido |
| 400 | Dados inválidos, ID mal formatado, JSON malformado |
| 401 | Sem login, token inválido/expirado ou senha errada |
| 403 | Logado, mas sem permissão (ex.: participante em rota de admin) |
| 404 | Recurso ou rota não encontrada |
| 409 | E-mail duplicado ou violação de regra de negócio |
| 429 | Muitas tentativas de login/cadastro falhas |
| 500 | Erro interno |
