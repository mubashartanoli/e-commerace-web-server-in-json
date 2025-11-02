import express from 'express';
import Order from '../models/OrderSchema.js';
import User from '../models/UserModel.js';
import isLogin from "../midlewares/isLogin.js";
import isAdmin from "../midlewares/isAdmin.js";
import Cart from '../models/CartSchema.js';
const router = express.Router();


router.get('/getAll',isAdmin,async(req,res)=>{

    try{
        const findOrder=await Order.find({}).populate({
  path: 'products.productID',
  select: '_id name discount image'
});
        res.status(200).json({data:findOrder})

    }catch(err){
        console.log(err);
          res.status(404).json({ message: 'Error Fatching Order',status:false });
    }
})
router.get('/getOne/:id',async(req,res)=>{

    try{
        const findOrder=await Order.findById(req.params.id).populate({
  path: 'products.productID',
  select: '_id name discount image'
});
        res.status(200).json({data:findOrder})

    }catch(err){
        console.log(err);
          res.status(404).json({ message: 'Error Fatching Order',status:false });
    }
})

router.get('/get',isAdmin,async(req,res)=>{
    
     const page = parseInt(req.query.page)||1; 
     const perPage=parseInt(req.query.row)||3;
     const totalPost= await Order.countDocuments();
     const totalPage= Math.ceil(totalPost/perPage);
    try{
const orders=await Order.find().populate({
  path: 'products.productID',
  select: '_id name discount image'
}).skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
 res.status(200).json({
          "orders":orders,
          "totalPage":totalPage,
          "page":page
        })

    }catch(err){
         res.status(500).json({ message: 'Error fatching orders',status:false });
 return
    }
})
router.get('/getById/:id',isLogin,async(req,res)=>{
const {id}=req.params
    try{
        const findOrder=await Order.find({UserId:id}).populate({
  path: 'products.productID',
  select: '_id name discount image discount'
});
        res.status(200).json({data:findOrder})

    }catch(err){
        console.log(err);
          res.status(404).json({ message: 'Error Fatching Order',status:false });
    }
})

router.post('/add',isLogin,async(req,res)=>{
 
    const{
        email,
contact,
name,
Province,
city,
address,
products,
total,
UserId, 
    }=req.body
    try{
    
const New=new Order({
    email,
    contact,
    name,
    Province,
    city,
    address,
    products,
    total,
    UserId,
})
 
const saveOrder=await New.save();
if (!saveOrder){
     res.status(500).json({ message: 'Error creating Order',status:false });
 return
  }
  const DeleteCart= await Cart.deleteMany({userId:UserId});
if(!DeleteCart){
  res.status(500).json({message:'Error creating Order',status:false})
  return;
} 
res.status(200).json({ message: 'Order Can Be Publish Sucessfully',status:true })
    }catch(err){
        console.log(err);
          res.status(500).json({ message: 'Error Adding Order',status:false });
    }
})
router.delete('/delete/One/:id',isAdmin,async(req,res)=>{
     const id=req.params.id

   try{
    const findorder=await Order.findById(id);
if(!findorder){
    console.log('not find')
    res.status(404)
    return;
}

    const deleteOrder=await Order.findByIdAndDelete(id)
if(!deleteOrder){
  res.status(500).json({message:'Cannot Delete Order',status:false})
  return;
}
res.status(200).json({message: 'Order Can Be deleted',status:true})
       }catch(err){
         res.status(500).json({ message: 'Error Deleting Order',status:false });
 return
    } 
})
router.get('/setAdminView/:id',isAdmin,async(req,res)=>{
     const id=req.params.id
    try{
const orders=await Order.findByIdAndUpdate(id, { $set: { isadminView: true } }, { new: true });
if(!orders){
    res.status(404)
    return;
}
 res.status(200).json({ message:'admin Can View Order',status:false });

    }catch(err){
         res.status(500).json({ message: 'Error View Order',status:false });
 return
    }
})
router.get('/Pending/:id',isAdmin,async(req,res)=>{
    const id=req.params.id;
    
    try{

        const updatedOrder = await Order.findByIdAndUpdate(id, { $set: { orderStatus: 'pending' } }, { new: true });
 if(!updatedOrder){
    return res.status(500).json({success:false,message:'Server Error'});
 }
res.status(200).json({success:true,message:'Order Can Be Pending Sucessfully...'})
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
})
router.get('/confirm/:id',isAdmin,async(req,res)=>{
    const id=req.params.id;
    
    try{

        const updatedOrder = await Order.findByIdAndUpdate(id, { $set: { orderStatus: 'confirmed' } }, { new: true });
 if(!updatedOrder){
    return res.status(500).json({success:false,message:'Server Error'});
 }
res.status(200).json({success:true,message:'Order Can Be Confirmed Sucessfully...'})
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
})
router.post('/shipped/:id',isAdmin,async(req,res)=>{
    const id=req.params.id;
    const{
        DeliveryDate,
        TrackingId,
        courierName
    }=req.body
    try{
        const CreatedDate=new Date(Date.now())
       const datePublish=  CreatedDate.toLocaleString('en-GB',{
    month: '2-digit',
  day: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
})
console.log(datePublish)
        const updatedOrder = await Order.findByIdAndUpdate(id, { $set: 
            { orderStatus: 'shipped',
               ShippedAt:datePublish,
               DeliveryDate,
               TrackingId,
               courierName
   
             } }, { new: true });
 if(!updatedOrder){
    return res.status(500).json({success:false,message:'Server Error'});
 }
res.status(200).json({success:true,message:'Order Can Be Shipped Sucessfully...'})
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
})
export default router;