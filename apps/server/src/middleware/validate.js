const validate = (schema, target = 'body') => (req, res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Validation failed', details: result.error.flatten().fieldErrors }
      });
    }
    if (target === 'query') req.validatedQuery = result.data;
    else req[target] = result.data;
    next();
  };
  
  export default validate;
