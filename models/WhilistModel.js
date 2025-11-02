

import mongoose from 'mongoose';

const WhilistSchema=mongoose.Schema({

product:{    type:mongoose.Schema.Types.ObjectId,
    required:true,
    ref: "product",
},
 
 userId: {    type:mongoose.Schema.Types.ObjectId,
     required:true,
     ref: "user",},


})


const Whilist = mongoose.model('Whilist',WhilistSchema);
export default Whilist;