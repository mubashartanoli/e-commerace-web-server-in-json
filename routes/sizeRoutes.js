
import express from 'express';
import Size from '../models/SizeModel.js';
const router = express.Router();
import isLogin from "../midlewares/isLogin.js"
import isAdmin from "../midlewares/isAdmin.js"


router.get('/getall',isAdmin,async(req,res)=>{
      try{
    const Sizes = await Size.find({})
    if(!Size){
      res.status(404)
    }
    res.status(200).json(Sizes)
  }catch(err){
    console.log(err)
    res.send(500)
  }
})


router.post('/create',isAdmin,async(req,res)=>{
//    console.log(req.body.name);
try{
        let Sizes =new Size({
           name:req.body.name
          })

        if(!Sizes){
            res.status(500).json({
                message: 'Thery have Some Error to add Size... ' ,
                error:err,
                status:false
            })
        }
        Sizes=await Sizes.save();
       
        res.status(200).json({ message: 'Size has been added...' ,status:true});
}catch(err){
    console.log(err)
     res.status(500).json({ message: 'Thery have Some Error to add Size... ' ,error:err,status:false});
}
})

router.put('/update/:id',isAdmin,async(req,res)=>{
const id =req.params.id;
try{
    const UpdateSize= await Size.findByIdAndUpdate(
        id,{
           name:req.body.name 
        },{ new: true }
    )
     if (!UpdateSize) {
      return res.status(404).json({ message: 'Size name not found',status:false });
    }
    res.status(200).json({message: 'Size Name Updated...',status:true })
}
catch(err){
    console.log(err)
    return res.status(404).json({ message: 'Size name not Updated...',status:false });
}
})
router.delete('/delete/:id',isAdmin,async(req,res)=>{
   const id =req.params.id;
   try {
       const deleteSize = await Size.findByIdAndDelete(id);
       if (!deleteSize) {
         return res.status(404).json({ message: 'Size name not found',status:false });
       }
       res.status(200).json({ message: 'Size name deleted successfully',status:true });
     } catch (error) {
       console.error(`Error deleting Size name with id ${id}: `, error);
       res.status(500).json({ message: "Size name Can't Delete try again...",status:false });
     }
})

export default router;