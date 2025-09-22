
import mongoose from 'mongoose';

const BrandSchema=mongoose.Schema({


 
  name:{type:String ,required:true},

 
 
})


const Brand = mongoose.model('Brand',BrandSchema);
export default Brand;