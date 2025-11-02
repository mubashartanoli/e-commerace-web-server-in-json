

import mongoose from 'mongoose';

const ReviewSchema=mongoose.Schema({

product:{    type:mongoose.Schema.Types.ObjectId,
    required:true,
    ref: "product",
},
 
 userId: {    type:mongoose.Schema.Types.ObjectId,
     required:true,
     ref: "user",},
Review:{type:String,required:true},
Ratting:{type:String,required:true},
Reply:{type:String,required:true,default:"none" },
isAdminView:{type:Boolean,
    default:false
},
CreatedDate:{ type: Date,
    default: Date.now
}
})


const Review = mongoose.model('Review',ReviewSchema);
export default Review;