import mongoose from "mongoose";
const UserSchema= mongoose.Schema({
 username:{type:String},
  email: { type: String, required:true ,unique:true},
  password:{type:String,required:true},
  accountType:{type:String,default:'user'},
  Cart:[{
    type:mongoose.Schema.Types.ObjectId,
    default:[],
    ref: "product",
  }],
  Orders:Array,
  contact:{type:Number,required:true,unique:true},
  picture:{type:String},
  googleId:{type:String},
  accountStatus:{type:String,default:"unVerfied"},
  isBlocked:{type:String,default:false},
  dateCreated:{type:Date,default:Date.now},
})
const User= mongoose.model('user',UserSchema);
export default User;