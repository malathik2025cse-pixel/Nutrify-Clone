const mongoose = require('mongoose')


const connectDB = async()=>{
    try{
    let data = await mongoose.connect(process.env.MONGODB_URI)
    console.log("Connected to Database")
    }
    catch(err){
        console.log(err,"Failed to Connect With MongoDB")
    }
}

module.exports = connectDB;
