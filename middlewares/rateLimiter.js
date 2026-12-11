const limiter = require('express-rate-limit')


let ratelimit = limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"Please Try After 5 minutes"
})


module.exports = ratelimit;