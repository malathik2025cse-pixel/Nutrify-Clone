const express = require('express')
const mongoose = require('mongoose')
const bcrypt  = require('bcrypt')
const jwt = require('jsonwebtoken')
const userModel=require('./models/userSchema')
const foodModel = require('./models/foodSchema')
const trackModel = require('./models/trackSchema')
require('dotenv').config()
const helmet = require('helmet')
const limiter = require('express-rate-limit')
const cors = require('cors')
//Creating a Server
const app = express();

let range = limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"Please Try After 5 minutes"
})
app.use("/login",range)
app.use("/register",range)

//To get the Data from User
app.use(express.json())
// app.use(middleware)
app.use(helmet())
app.use(cors())

//Middleware
function middleware(req,res,next){
    let auth = req.headers.authorization;
    if(!auth){
        res.status(401).send({"message":"Unauthorized User"})
    }else{
        let token = auth.split(" ")[1];
        if(!token){
            res.status(401).send({"message":"Unauthorized User"})
        }else{
            jwt.verify(token,process.env.secret_Key,(err,success)=>{
                if(success){
                    req.user=success;
                    console.log(success)
                    next()
                }else{
                    res.status(401).send({"message":"Invalid token"})
                }
            })
        }
    }
}

//Auth Middleware
function AuthMiddleware(req,res,next){
    if(req.user.role!="admin"){
        res.status(401).send("Only Admins can Access")
    }else{
        next()
    }
}

app.post('/register',async(req,res)=>{
    let userCred = req.body;
    try{
        bcrypt.hash(userCred.password,10,(err,hashp)=>{
            if(hashp){
            userCred.password = hashp;
            let user =  userModel.create(userCred)
            res.status(201).send({"message":"User created uccessfully"}) 
            }
       })
        
    }
    catch(err){
        console.log(err)
    }
})

//Login Endpoint

app.post('/login',async(req,res)=>{
    let userCred = req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
        if(data){
            bcrypt.compare(userCred.password,data.password,(err,success)=>{
                if(!err){
                    jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_Key,(err,token)=>{     //Target@9907
                        if(token){
                            res.send({"message":"Login successfull",
                                "token":token
                            })
                        }else{
                            res.send({"message":"token not generated"})
                        }
                    })
                }else{
                    res.send({"message":"Incorrect Password"})
                }
            })
        }else{
            res.send({"message":"User not found"})
        }
    }
    catch(err){
        console.log(err)
    }
})

app.get('/foods',range,middleware,async(req,res)=>{
    try{
        let data = await foodModel.find()
        res.send(data)
    }
    catch(err){
        console.log(err)
    }
})

app.get('/foods/:name',middleware,async(req,res)=>{
   let userFood = req.params.name
   try{
    let data =await foodModel.find({name:{$regex:userFood,$options:'i'}})
    if(!data){
        res.status(404).send({"message":"Food Item Not Found"})
    }else{
        res.status(200).send(data)
    }
  }
   catch(err){      //catch is responsible for server errors
       res.status(500).send({"message":"Server Failed to Load"})
       console.log(err)
   }
})

//Adding food Data Into Track

app.post('/addfoodTrack',middleware,(req,res)=>{
    let userData = req.body;
    try{
        let data = trackModel.create(userData)
        res.status(201).send({"message":"Food Item Added To Your Track"})
    }
    catch(err){
       res.status(500).send({"message":"Server Failed to Load"})
       console.log(err)
    }
})


//Tracking My Food

app.get("/mytrack/:id",middleware,async(req,res)=>{
    let userId = req.params.id;
    try{
        let data = await trackModel.find({UserId:userId})
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server Failed To Load"})
        console.log(err)
    }
})


app.get("/mytrack/date",middleware,async(req,res)=>{
    let Date = req.query.date;
    try{
        let data = await trackModel.find({date:Date})
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server Failed To Load"})
        console.log(err)
    }
})

app.get("/mytrack/:id/:date",middleware,async(req,res)=>{
    let id = req.params.id;
    let userDate = new Date(req.params.date);
    let stringDate = userDate.getDate()+"/"+(userDate.getMonth()+1)+"/"+userDate.getFullYear()
    try{
    
      let data = await trackModel.find({UserId:id,date:stringDate}).populate("UserId").populate("foodId")
      res.send(data)
   }
   catch(err){
     res.status(500).send({"message":"Server Failed To Load"})
     console.log(err)
   }
})

app.get("/users",middleware,AuthMiddleware,async(req,res)=>{
    try{
    let data =await userModel.find()
    res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server Failed to load"})
        console.log(err)
    }
})

app.post("/addNewDish",(req,res)=>{
    let newdata = req.body;
    try{
        let data = foodModel.create(newdata)
        res.status(200).send({"message":"New Food added Successfully"}) 
    }
    catch(err){
        res.status(401).send({"message":"Server Couldnot load"})
        console.log(err)
    }
})
//Connecting to MongoDB
mongoose.connect(process.env.MONGODB_URI)
.then(()=>console.log("Connected to Database"))
.catch((err)=>console.log(err))



//Connection to Port Number
app.listen(process.env.port,()=>{
    console.log("Server is runnning on port 3000")
})