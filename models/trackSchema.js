const mongoose = require('mongoose')
let trackSchema = mongoose.Schema({
    UserId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"UserId is Required"]
    },
    foodId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"foods",
        required:[true,"foodId is Reqired"]
    },
    date:{
        type:String,
        required:[true,"Date is Required"],
        default : new Date().toLocaleDateString()
    },
    quantity:{
        type:Number,
        required:[true,"Quantity is Mandatory"]
    }
},{timestamps:true})


let trackModel = mongoose.model("tracks",trackSchema)

module.exports = trackModel;