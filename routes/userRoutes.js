const express = require('express');
const router = express.Router();

const { Login, Register, GetProfile, GetAllUsers } = require('../controllers/userControllers');
const { middleware, adminMiddleware } = require('../middlewares/Authmiddleware');
const ratelimit = require('../middlewares/rateLimiter');

router.post('/login', ratelimit, Login);
router.post('/register', ratelimit, Register);
router.get('/me', middleware, GetProfile);
router.get('/', middleware, adminMiddleware, GetAllUsers);

module.exports = router;