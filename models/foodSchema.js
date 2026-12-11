const mongoose = require('mongoose')
let foodSchema = mongoose.Schema({
    name : {
        type:String,
        required:[true,"Name is Required"],
        minlength:[3,"Atleast 3 char Required"]
    },
    category:{
        type:String,
        required:[true,"Category is Required"],
        enum:["Fruits","Indian Dishes","Grains"]
    },
    image:{
      type:String,
      required:[true,"Image is  Required"]
    },
    servingSize:{
        type:Number,
        required:[true,"ServingSize is  Required"]
    },
    servingUnit:{
        type:String,
        required:[true,"Serving Unit is  Required"]
    },
     calories:{
        type:Number,
        required:[true,"calories is  Required"]
    },
    protein:{
        type:Number,
        required:[true,"protein is  Required"]
    },
     carbs:{
        type:Number,
        required:[true,"carbs is  Required"]
    },
     fats:{
        type:Number,
        required:[true,"fats is  Required"]
    },
     fiber:{
        type:Number,
        required:[true,"fiber is  Required"]
    },
     sugar:{
        type:Number,
        required:[true,"sugar is  Required"]
    },
     saturatedFat:{
        type:Number,
        required:[true,"saturatedFat is  Required"]
    },
     cholesterol:{
        type:Number,
        required:[true,"cholesterol is  Required"]
    },
     sodium:{
        type:Number,
        required:[true,"sodium is  Required"]
    },
     potassium:{
        type:Number,
        required:[true,"potassium is  Required"]
    },
     vitaminC:{
        type:Number,
        required:[true,"vitaminC is  Required"]
    },
    calcium:{
        type:Number,
        required:[true,"calcium is  Required"]
    },
    iron:{
        type:Number,
        required:[true,"iron is  Required"]
    },
    foodType:{
        type:String,
        required:[true,"foodType is  Required"]
    },
},{timestamps:true})

let foodModel = mongoose.model("foods",foodSchema)

module.exports = foodModel