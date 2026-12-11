const mongoose = require('mongoose')
let userSchema = mongoose.Schema({
    name :{
        type:String,
        required:[true,"Name is Required"],
        minlength:[3,"Atleast 3 char  Needed In Name"]
    },
    Age:{
        type:Number,
        required:[true,"Age is Required"],
        min:[16,"Age should be Atleast 16"]
    },
    email:{
        type:String,
        unique:[true,"Email Already Registered"],
        required:[true,"Password Is Required"]
    },
    password:{
       type:String,
       required:[true,"Password Is Required"],
       minlength:[8,"Min 8 char Are Required"]
    },
    height:{
        type:Number,
        required:[true,"Height is Mandatory"],
    },
    weight:{
        type:Number,
        required:[true,"Weight is Mandatory"]
    },
    role:{
        type:String,
        required:[true,"Role Field is mandatory"],
        enum:["user","admin"]
    }
},{timestamps:true})

let userModel = mongoose.model("users",userSchema);


//Export usermodel so that we can use the model in another files
module.exports=userModel;