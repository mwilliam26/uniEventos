/**
 * Valida body, query e params com schemas Zod.
 * Os valores já convertidos (coerção/defaults) ficam em req.validated
 * e o body validado substitui req.body.
 * Erros (ZodError) são convertidos em 400 pelo middleware global de erros.
 *
 * @param {{body?: import('zod').ZodTypeAny, query?: import('zod').ZodTypeAny, params?: import('zod').ZodTypeAny}} schemas
 */
const validate = (schemas) => (req, res, next) => {
  try {
    req.validated = req.validated || {};

    if (schemas.params) req.validated.params = schemas.params.parse(req.params);
    if (schemas.query) req.validated.query = schemas.query.parse(req.query);
    if (schemas.body) {
      req.body = schemas.body.parse(req.body ?? {});
      req.validated.body = req.body;
    }
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = validate;
