const limiter = require('express-rate-limit');

const ratelimit = limiter.rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again after 5 minutes.' },
});

module.exports = ratelimit;