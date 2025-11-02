
import mongoose from 'mongoose';

const CartSchema=mongoose.Schema({

product:{    type:mongoose.Schema.Types.ObjectId,
    default:[],
    ref: "product",
},
 
 userId: {    type:mongoose.Schema.Types.ObjectId,
     default:[],
     ref: "user",},
itemColor:{type:String,required:true},
itemSize:{type:String,required:true},
itemQuantity:{type:Number,required:true},
 subTotal:{type:Number,required:true}
})


const Cart = mongoose.model('Cart',CartSchema);
export default Cart;