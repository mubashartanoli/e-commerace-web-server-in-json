
import express from 'express';
import Brand from '../models/BrandModel.js'
import isLogin from "../midlewares/isLogin.js"
import isAdmin from "../midlewares/isAdmin.js"
const router = express.Router();


router.get('/getall',isLogin,async(req,res)=>{
      try{
    const Brands = await Brand.find({})
    res.status(200).json(Brands)
  }catch(err){
    console.log(err)
  }
})

router.get('/getall/back',isAdmin,async(req,res)=>{
      try{
        // console.log('yess')
    const Brands = await Brand.find({})
    res.status(200).json(Brands)
  }catch(err){
    console.log(err)
  }
})

router.get('/getall/brand',isAdmin,async(req,res)=>{
      try{
    const Brands = await Brand.find({})
    res.status(200).json(Brands)
  }catch(err){
    console.log(err)
  }
})


router.post('/create',isAdmin,async(req,res)=>{
//    console.log(req.body.name);
try{
        let brand =new Brand({
           name:req.body.name
          })

        if(!brand){
            res.status(500).json({
                message: 'Thery have Some Error to add brand... ' ,
                error:err,
                status:false
            })
        }
        brand=await brand.save();
       
        res.status(200).json({ message: 'Brand has been added...' ,status:true});
}catch(err){
    console.log(err)
     res.status(500).json({ message: 'Thery have Some Error to add brand... ' ,error:err,status:false});
}
})

router.put('/update/:id',isAdmin,async(req,res)=>{
const id =req.params.id;
try{
    const Updatebrand= await Brand.findByIdAndUpdate(
        id,{
           name:req.body.name 
        },{ new: true }
    )
     if (!Updatebrand) {
      return res.status(404).json({ message: 'Brand name not found',status:false });
    }
    res.status(200).json({message: 'Brand Name Updated...',status:true })
}
catch(err){
    return res.status(404).json({ message: 'Brand name not Updated...',status:false });
    console.log(err)
}
})
router.delete('/delete/:id',isAdmin,async(req,res)=>{
   const id =req.params.id;
   try {
       const deleteBrand = await Brand.findByIdAndDelete(id);
       if (!deleteBrand) {
         return res.status(404).json({ message: 'Brand name not found' ,status:false});
       }
       res.status(200).json({ message: 'Brand name deleted successfully',status:true });
     } catch (error) {
       console.error(`Error deleting Brand name with id ${id}: `, error);
       res.status(500).json({ message: "Brand name Can't Delete try again..." ,status:false});
     }
})

export default router;