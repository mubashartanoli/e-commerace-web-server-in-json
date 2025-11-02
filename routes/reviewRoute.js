import express from 'express';
import ReviewModel from '../models/ReviewModel.js'
import isLogin from "../midlewares/isLogin.js"
import isAdmin from "../midlewares/isAdmin.js"
const router = express.Router();


router.post('/add',isLogin,async(req,res)=>{
    const{
        product,
         userId,
        Review,
        Ratting,
    }=req.body

    const addreview= new ReviewModel({
          product,
         userId,
        Review,
        Ratting,
    })
    try{
  const saveReview=  await addreview.save();
  if(!saveReview){
     res.status(500).json({ message: 'Error creating review',status:false });
 return;
  }
   res.status(200).json({ message: 'Review can be Publish sucessfully',status:false });

    }catch(err){
        console.log(err);
         res.status(500).json({ message: 'Error creating review',status:false });
 return
    }
})

router.get('/get',isAdmin,async(req,res)=>{
     
     const page = parseInt(req.query.page)||1;
     const perPage=parseInt(req.query.row)||3;
     const totalPost= await ReviewModel.countDocuments();
     const totalPage= Math.ceil(totalPost/perPage);
    try{
const review=await ReviewModel.find().populate('product').populate('userId')
.skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
 res.status(200).json({
          "review":review,
          "totalPage":totalPage,
          "page":page
        })

    }catch(err){
         res.status(500).json({ message: 'Error fatching review',status:false });
 return
    }
})
router.get('/getall',isAdmin,async(req,res)=>{
     const id=req.params.id
    try{
const review=await ReviewModel.find().populate('product').populate('userId');
 res.status(200).json({ data: review,status:false });

    }catch(err){
         res.status(500).json({ message: 'Error fatching review',status:false });
 return
    }
})
router.get('/getOne/Back/:id',isAdmin,async(req,res)=>{
     const id=req.params.id
    try{
const review=await ReviewModel.findById(id).populate('product').populate('userId');
if(!review){
    res.status(404)
    return;
}
 res.status(200).json({ data: review,status:false });

    }catch(err){
         res.status(500).json({ message: 'Error fatching review',status:false });
 return
    }
})
router.get('/setAdminView/:id',isAdmin,async(req,res)=>{
     const id=req.params.id
    try{
const review=await ReviewModel.findByIdAndUpdate(id, { $set: { isAdminView: true } }, { new: true });
if(!review){
    res.status(404)
    return;
}
 res.status(200).json({ message:'admin Can View Product',status:false });

    }catch(err){
         res.status(500).json({ message: 'Error fatching review',status:false });
 return
    }
})
router.get('/getOne/:id',isLogin,async(req,res)=>{
     const id=req.params.id
    try{
const review=await ReviewModel.findById(id).populate('product').populate('userId');
if(!review){
    res.status(404)
    return;
}
 res.status(200).json({ data: review,status:false });

    }catch(err){
         res.status(500).json({ message: 'Error fatching review',status:false });
 return
    }
})
router.put('/update/back/:id',isAdmin,async(req,res)=>{
    const id=req.params.id
    const{
        Ratting,
        Review,
        Reply
    }=req.body
try{
const findreview=await ReviewModel.findById(id);
if(!findreview){
    res.status(404)
    return;
}
const updatereview= await ReviewModel.findByIdAndUpdate(id,
     { $set: { 
        Review,
        Ratting,
        Reply
     } }, 
     { new: true });
     
   if(!updatereview){
    res.status(404)
    return;
}
 res.status(200).json({ message:  'Review can Be Update Sucessfully',status:false });
}catch(err){
    console.log(err)
    res.status(500).json({ message: 'Error accur during Update review',status:false });
}

})
router.put('/setReply/:id',isAdmin,async(req,res)=>{
     const id=req.params.id
     const {Reply}=req.body;
     console.log(Reply)
    try{
const review=await ReviewModel.findByIdAndUpdate(id, { $set: { Reply} }, { new: true });
if(!review){
    console.log('not Found')
    res.status(404)
    return;
}
 res.status(200).json({ message:'Reply Can Be Publish Sucessfully',status:true });

    }catch(err){
        console.log(err);
         res.status(500).json({ message: 'Error fatching review',status:false });
 return
    }
})
router.put('/update/:id',isLogin,async(req,res)=>{
    const id=req.params.id
    const{
        Ratting,
        Review
    }=req.body
try{
const findreview=await ReviewModel.findById(id);
if(!findreview){
    res.status(404)
    return;
}
const updatereview= await ReviewModel.findByIdAndUpdate(id,
     { $set: { 
        Review,
        Ratting
     } }, 
     { new: true });
     
   if(!updatereview){
    res.status(404)
    return;
}
 res.status(200).json({ message:  'Review can Be Update Sucessfully',status:false });
}catch(err){
    console.log(err)
    res.status(500).json({ message: 'Error accur during Update review',status:false });
}

})
router.get('/get/All/ProductId/:id',isAdmin,async(req,res)=>{
     const id=req.params.id
    try{
const review=await ReviewModel.find({product:id}).populate('product').populate('userId');
 res.status(200).json({ data: review,status:true });

    }catch(err){
         res.status(500).json({ message: 'Error fatching review',status:false });
 return
    }
})
router.get('/getAll/:id',isLogin,async(req,res)=>{
     const id=req.params.id
    try{
const review=await ReviewModel.find({product:id}).populate('product').populate('userId');
 res.status(200).json({ data: review,status:false });

    }catch(err){
         res.status(500).json({ message: 'Error fatching review',status:false });
 return
    }
})
router.delete('/delete/One/Back/:id',isAdmin,async(req,res)=>{
     const id=req.params.id

   try{
    const findreview=await ReviewModel.findById(id);
if(!findreview){
    console.log('not find')
    res.status(404)
    return;
}

    const deleteReview=await ReviewModel.findByIdAndDelete(id)
if(!deleteReview){
  res.status(500).json({message:'Cannot Delete reviews',status:false})
  return;
}
res.status(200).json({message: 'Review Can Be deleted',status:true})
       }catch(err){
         res.status(500).json({ message: 'Error Deleting reviews',status:false });
 return
    } 
})
router.delete('/delete/One/:id',isLogin,async(req,res)=>{
     const id=req.params.id

   try{
    const findreview=await ReviewModel.findById(id);
if(!findreview){
    console.log('not find')
    res.status(404)
    return;
}

    const deleteReview=await ReviewModel.findByIdAndDelete(id)
if(!deleteReview){
  res.status(500).json({message:'Cannot Delete reviews',status:false})
  return;
}
res.status(200).json({message: 'Review Can Be deleted',status:true})
       }catch(err){
         res.status(500).json({ message: 'Error Deleting reviews',status:false });
 return
    } 
})
router.delete('/delete/All',isAdmin,async(req,res)=>{
   try{
    const deleteReview=await ReviewModel.deleteMany({});
if(!deleteReview){
  res.status(500).json({message:'Cannot Delete reviews',status:false})
  return;
}
res.status(200).json({message: 'Review Can Be deleted',status:true})
       }catch(err){
         res.status(500).json({ message: 'Error Deleting reviews',status:false });
 return
    } 
})
router.delete('/delete',async(req,res)=>{
   try{
    const deleteReview=await ReviewModel.deleteMany({});
if(!deleteReview){
  res.status(500).json({message:'Cannot Delete reviews',status:false})
  return;
}
res.status(200).json({message: 'Review Can Be deleted',status:true})
       }catch(err){
         res.status(500).json({ message: 'Error Deleting reviews',status:false });
 return
    } 
})

export default router;