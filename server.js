const app = require('./app')
const connectDB = require('./config/db')
require('dotenv').config()

const startServer = ()=>{
    connectDB();
    app.listen(process.env.port,()=>{
        console.log(`Server is Running on Port ${process.env.port}`)
    })
}

startServer()