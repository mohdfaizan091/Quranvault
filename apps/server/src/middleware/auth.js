const protect = (req, res, next) => {
  const auth = req.auth?.();
  if (!auth?.isAuthenticated || !auth.userId) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'A valid session is required' } });
  }
  req.userId = auth.userId;
  return next();
};

export default protect;
