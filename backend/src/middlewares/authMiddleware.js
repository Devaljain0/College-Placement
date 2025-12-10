const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  
  const authHeader = req.headers['authorization'];
  const token = authHeader?.split(' ')[1]; // Get token after "Bearer"

  if (!token) return res.status(401).json({ error: 'Token missing' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user; // user = { id: ... }
    next();
  });
};

module.exports = authenticateToken;
