const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || (err.name === 'CastError' ? 400 : 500);
    
    res.status(statusCode).json({
      success: false,
      error: {
        code: statusCode === 400 ? 'BAD_REQUEST' : statusCode === 409 ? 'CONFLICT' : statusCode >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR',
        message: statusCode >= 500 ? 'An unexpected error occurred' : (err.message || 'Request failed'),
      }
    });
  };
  
  export default errorHandler;
