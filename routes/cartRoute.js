import express from 'express';
import Cart from '../models/CartSchema.js';
import User from '../models/UserModel.js';
import isLogin from "../midlewares/isLogin.js"
import isAdmin from "../midlewares/isAdmin.js" 
const router = express.Router();

router.post('/addtoCart',isLogin,async(req,res)=>{
    const{
        ProductQuantity,
        productSize,
         productColor,
         ProductId,
         userId,
         subTotal,
    }=req.body
 
  try{
    const findUser= await User.findById(userId).populate('Cart')
 if(!findUser){
     res.status(404).json({ message: 'User Cannot found',status:false });
     return;
 }

const cart= new Cart({
product:ProductId,
 userId:userId ,
itemColor:productColor,
itemSize:productSize,
itemQuantity: ProductQuantity,
 subTotal:subTotal,
})
try{
  const savedCart=await cart.save();
  if (!savedCart){
     res.status(500).json({ message: 'Error creating product',status:false });
 return
  }
res.status(200).json({ message: 'Product add to cart Sucessfully',status:true })
}catch(err){
        console.log(err);
 res.status(500).json({ message: 'Error creating product',status:false });
 return
}

  }catch(err){
    console.log(err);
 res.status(500).json({ message: 'Error creating product',status:false });
}
})

router.put('/Update/:id',isLogin,async(req,res)=>{
  const id =req.params.id
  const{
    subTotal,
    itemQuantity
  }=req.body
 
  try{
    const findCart=await Cart.findById(id)
    if(!findCart){
   res.status(404).json({ message: 'User Cannot found',status:false });
     return;
    }
  const updateCart=await Cart.findByIdAndUpdate(id, 
    { $set: { 
      itemQuantity,
 subTotal
     } }, { new: true });
     if(!updateCart){
      res.status(500).json({ message: 'Error creating product',status:false });
      return
     }

res.status(200).json({message: 'Cart Can be updated',status:true})

  }catch(err){
    res.status(500).json({ message: 'Error creating product',status:false });

  }
})
router.get('/getAllby/:id',isLogin,async(req,res)=>{
  const id = req.params.id
  try{
const findCart=await Cart.find({userId:id}).populate('product').populate('userId');
if(!findCart||findCart.length<=0){
  res.status(200).json({message: 'Cart Cannot found',Cart:findCart,status:false});
  return
}
res.status(200).json({message: 'Cart Can be found',Cart:findCart,status:true})
  }catch(err){
    res.status(500).json({message: 'Server Err',status:false})
  }
})

router.delete('/delete/:id',isLogin,async(req,res)=>{
const id=req.params.id
try{
const findCart= await Cart.findById(id);
if(!findCart){
   res.status(404).json({message: 'Cart can not found',status:false})
   return;
}
const deleteCart=await Cart.findByIdAndDelete(id);
if(!deleteCart){
  res.status(500).json({message: 'Server Err',status:false})
  return
}
res.status(200).json({message: 'Cart can be deleted ',status:true})
}catch(err){
  console.log(err)
  res.status(500).json({message: 'Server Err',status:false})
}
})

router.get('/getAll',async(req,res)=>{
  try{
const findCart=await Cart.find({}).populate('product').populate('userId');
if(!findCart){
  res.status(404).json({message: 'Cart Cannot found',status:false});
  return
}
res.status(200).json({message: 'Cart Can be found',Cart:findCart,status:true})
  }catch(err){
    res.status(500).json({message: 'Server Err',status:false})
  }
})



router.delete('/deleteAll/By/userid/:id',async(req,res)=>{
  const id=req.params.id
  try{
const DeleteCart= await Cart.deleteMany({userId:id});
if(!DeleteCart){
  res.status(500).json({message:'Cannot Delete Carts',status:false})
  return;
}
res.status(200).json({message: 'Carts Can Be deleted',status:true})
}catch(err){
    res.status(500).json({message:'Cannot Delete Carts',status:false})
  }
})




router.delete('/deleteAll',async(req,res)=>{
  try{
const DeleteCart= await Cart.deleteMany({});
if(!DeleteCart){
  res.status(500).json({message:'Cannot Delete Carts',status:false})
  return;
}
res.status(200).json({message: 'Carts Can Be deleted',status:true})
}catch(err){
    res.status(500).json({message:'Cannot Delete Carts',status:false})
  }
})


export default router;