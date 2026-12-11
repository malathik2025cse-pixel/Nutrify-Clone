const express = require('express')
const helmet = require('helmet')
const cors = require('cors')

//Getting Route Config

const userRoutes = require('./routes/userRoutes')
const foodRoutes = require('./routes/foodRoutes')
const trackRoutes = require('./routes/trackRoutes')

//Creating Server
const app = express()

// Applying middleware and Security to All Routes

app.use(express.json())
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors())

//Routes

app.use("/api/users",userRoutes)
app.use("/api/foods",foodRoutes)
app.use("/api/tracks",trackRoutes)

module.exports = app;
