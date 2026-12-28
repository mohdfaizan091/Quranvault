import crypto from 'node:crypto';

export const requestContext = (req, res, next) => {
  req.requestId = req.get('x-request-id') || crypto.randomUUID();
  res.setHeader('x-request-id', req.requestId);
  req.setTimeout(15_000, () => {
    if (!res.headersSent) res.status(408).json({ success: false, error: { code: 'REQUEST_TIMEOUT', message: 'Request timed out' } });
  });
  next();
};
