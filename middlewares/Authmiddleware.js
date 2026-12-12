const jwt = require('jsonwebtoken');

function getJwtSecret() {
  return process.env.JWT_SECRET || process.env.secret_Key || process.env.secret_key;
}

const middleware = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).send({ message: 'Unauthorized User' });
  }

  const token = auth.split(' ')[1];
  if (!token) {
    return res.status(401).send({ message: 'Unauthorized User' });
  }

  const secret = getJwtSecret();
  if (!secret) {
    return res.status(500).send({ message: 'Server JWT configuration is missing' });
  }

  jwt.verify(token, secret, (err, success) => {
    if (err || !success) {
      return res.status(401).send({ message: 'Invalid token' });
    }
    req.user = success;
    next();
  });
};

const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).send({ message: 'Only Admins can Access' });
  }
  next();
};

module.exports = { middleware, adminMiddleware, getJwtSecret };