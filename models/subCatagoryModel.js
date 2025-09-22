
import mongoose from 'mongoose';

const subCatagorySchema=mongoose.Schema({
 images:[  {type:String ,required:true}],
 
catagory:{type:mongoose.Schema.Types.ObjectId,ref:"catagory",required:true},
 
  name: {type:String ,required:true},
  
  color: {type:String ,required:true},
 
})


const subCatagory = mongoose.model('subCatagory',subCatagorySchema);
export default subCatagory;