import mongoose from "mongoose";
const UserSchema= mongoose.Schema({
 username:{type:String},
  email: { type: String, required:true ,unique:true},
  password:{type:String},
  accountType:{type:String,default:'user'},
  Cart:[{
    type:mongoose.Schema.Types.ObjectId,
    default:[],
    ref: "product",
  }],
  Orders:Array,
  contact:{type:String,unique:true},
  picture:{type:String},
  googleId:{type:String},
  accountStatus:{type:Boolean,default:false},
  isBlocked:{type:Boolean,default:false},
  dateCreated:{type:Date,default:Date.now},
  otp:{type:String},
  isAction:{type:String,default:'none'},
  otpExp:{type:Date}
})
const User= mongoose.model('user',UserSchema);
export default User;