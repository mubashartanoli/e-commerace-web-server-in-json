

import mongoose from 'mongoose'

const productSchema=mongoose.Schema({
image:[  {type:String ,required:true}],
  name:{type:String ,required:true},
  price:{type:Number ,required:true},
  discount:{type:Number,default:0},
  discription:{type:String ,required:true},
  brand:{type:mongoose.Schema.Types.ObjectId ,ref:"Brand",required:true},
  catagory:{type:mongoose.Schema.Types.ObjectId,ref:"catagory",required:true},
  subCatagory:{type:mongoose.Schema.Types.ObjectId,ref:"subCatagory",required:true},

  countInStock:{type:Number,default:0},
  rating:{type:Number,default:0},
  size:[{type:String }],
  color:[{type:String }],
  featured:{type:Boolean,default:false},
  dateCreated:{type:Date,default:Date.now},
 
})
const Product= mongoose.model('product',productSchema);
export default Product;