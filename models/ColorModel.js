
import mongoose from 'mongoose';

const ColorSchema=mongoose.Schema({


 
 name: {type:String ,required:true},


 
})


const Color = mongoose.model('Color',ColorSchema);
export default Color;