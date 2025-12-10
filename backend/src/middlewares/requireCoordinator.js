module.exports = function requireCoordinator(req, res, next) {
  if (req.user.role !== 'coordinator') {
    return res.status(403).json({ error: 'Coordinator access only' });
  }
  next();
};
