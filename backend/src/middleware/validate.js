import { ZodError } from "zod";

/**
 * Validates body/query/params with Zod and exposes parsed values on req.valid.
 * Express 5 makes req.query a getter, so parsed query lives on req.valid.query.
 */
export function validate({ body, query, params }) {
  return (req, res, next) => {
    try {
      req.valid = {
        body: body ? body.parse(req.body) : req.body,
        query: query ? query.parse(req.query) : req.query,
        params: params ? params.parse(req.params) : req.params,
      };
      next();
    } catch (error) {
      if (error instanceof ZodError) return next(error);
      next(error);
    }
  };
}
