
import mongoose from 'mongoose';

const OrderSchema=mongoose.Schema({
email:{ type: String, required:true },
contact:{ type:Number, required:true },
name:{ type: String, required:true },
Province:{ type: String, required:true },
city:{ type: String, required:true },
address:{ type: String, required:true },
products:[
    {itemColor: { type: String, required:true },
         subTotal: { type: Number, required:true }, 
         itemSize: { type: String, required:true }, 
         itemQuantity: { type: Number, required:true }, 
         productID: {type:mongoose.Schema.Types.ObjectId,
             required:true,
             ref: "product",}}
],
created:{ type: Date,
    default: Date.now
},
UserId:{type:mongoose.Schema.Types.ObjectId,
    required:true,
    ref: "user",},
isadminView:{type:Boolean,default:false},
total:{ type: Number, required:true },
orderStatus:{ type: String, required:true ,default:'Pending'},
TrackingId:{ type: String },
courierName:{ type: String },
DeliveryDate:{ type: String },
ShippedAt:{ type: String },

})


const Order = mongoose.model('Order',OrderSchema);
export default Order;