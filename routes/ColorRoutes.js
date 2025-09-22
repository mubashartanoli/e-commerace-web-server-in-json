import isLogin from "../midlewares/isLogin.js"
import isAdmin from "../midlewares/isAdmin.js"
import express from 'express';
import Color from '../models/ColorModel.js';
const router = express.Router();

router.get('/getall',isAdmin,async(req,res)=>{
      try{
    const Colors = await Color.find({})
    res.status(200).json(Colors)
  }catch(err){
    console.log(err)
  }
})


router.post('/create',isAdmin,async(req,res)=>{
//    console.log(req.body);
try{
        let Colors =new Color({
           name:req.body.name
          })

        if(!Colors){
            res.status(500).json({
                message: 'Thery have Some Error to add Color... ' ,
                error:err,
                status:false
            })
        }

     Colors=Colors.save();
       
        res.status(200).json({ message: 'Color has been added...' ,status:true});
}catch(err){
    console.log(err)
     res.status(500).json({ message: 'Thery have Some Error to add Color... ' ,error:err,status:false});
}
})

router.put('/update/:id',isAdmin,async(req,res)=>{
const id =req.params.id;
try{
    const UpdateColor= await Color.findByIdAndUpdate(
        id,{
           name:req.body.name 
        },{ new: true }
    )
     if (!UpdateColor) {
      return res.status(404).json({ message: 'Color name not found',status:false });
    }
    res.status(200).json({message: 'Color Name Updated...',status:true })
}
catch(err){
    console.log(err)
    return res.status(404).json({ message: 'Color name not Updated...',status:false });
}
})
router.delete('/delete/:id',isAdmin,async(req,res)=>{
   const id =req.params.id;
   try {
       const deleteColor = await Color.findByIdAndDelete(id);
       if (!deleteColor) {
         return res.status(404).json({ message: 'Color name not found',status:false });
       }
       res.status(200).json({ message: 'Color name deleted successfully',status:true });
     } catch (error) {
       console.error(`Error deleting Color name with id ${id}: `, error);
       res.status(500).json({ message: "Color name Can't Delete try again...",status:false });
     }
})


export default router;