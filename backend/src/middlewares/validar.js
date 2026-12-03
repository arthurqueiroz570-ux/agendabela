/** Valida req[fonte] com um schema zod; erros viram HTTP 400 no middleware de erro. */
export const validar = (schema, fonte = 'body') => (req, _res, next) => {
  req[fonte] = schema.parse(req[fonte]);
  next();
};

/** Permite handlers async no Express 4. */
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
