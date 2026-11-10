const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

const swaggerSpec = require('./config/swagger');
const routes = require('./routes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// Middlewares globais
app.use(cors());
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Raiz: informações básicas da API
app.get('/', (req, res) => {
  res.json({
    nome: 'UniEventos API',
    versao: '1.0.0',
    documentacao: '/api-docs',
    status: 'online',
  });
});

// Documentação Swagger
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'UniEventos API - Docs' }));

// Rotas da API
app.use('/api', routes);

// 404 e tratamento de erros (sempre por último)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
