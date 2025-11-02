
import mongoose, { Types } from 'mongoose';

const CitiesSchema=mongoose.Schema({
citiesName:[{type:String,required:true }]
})


const Cities = mongoose.model('Cities',CitiesSchema);
export default Cities;