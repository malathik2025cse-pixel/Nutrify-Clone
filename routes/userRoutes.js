const express = require('express')
const router = express.Router()

const {Login,Register} = require('../controllers/userControllers')
const ratelimit = require('../middlewares/rateLimiter')

router.post("/login",ratelimit,Login)
router.post("/register",ratelimit,Register)

module.exports = router;