
import mongoose from 'mongoose';

const catagorySchema=mongoose.Schema({
 images:[  {type:String ,required:true}],

 
  name: {type:String ,required:true},

  color: {type:String ,required:true},
 
})


const Catagory = mongoose.model('catagory',catagorySchema);
export default Catagory;