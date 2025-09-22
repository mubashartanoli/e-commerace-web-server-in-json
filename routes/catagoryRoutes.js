
import express from 'express';
import Catagory from '../models/catagoryModel.js';
import {DeleteImage} from '../utils/DeleteImage.js';
const router = express.Router();
import plimit from 'p-limit'
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import fs from 'fs';
import isLogin from "../midlewares/isLogin.js"
import isAdmin from "../midlewares/isAdmin.js"
dotenv.config();

const limit = plimit(2);

    // Configuration
    cloudinary.config({ 
        cloud_name: process.env.CLOUD_NAME, 
        api_key: process.env.API_KEY, 
        api_secret:process.env.API_SECRET // Click 'View API Keys' above to copy your API secret
    });
router.get('/getallCat',isLogin,async(req,res)=>{
  try{
    const catagories = await Catagory.find({})
    res.status(200).json(catagories)
  }catch(err){
    console.log(err)
  }
})

router.get('/getallCat/Back',isAdmin,async(req,res)=>{
  try{
    const catagories = await Catagory.find({})
    res.status(200).json(catagories)
  }catch(err){
    console.log(err)
  }
})

router.get('/getall',isAdmin, async (req, res) => {
    try {
const page = parseInt(req.query.page)||1;
const perPage=5;
const totalPost= await Catagory.countDocuments();
const totalPage= Math.ceil(totalPost/perPage);



        const catagories = await Catagory.find({})
        .skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if (!catagories){
          res.status(204).json({sucess:false});
        }
        res.status(200).json({
          "catagories":catagories,
          "totalPage":totalPage,
          "page":page
        })


    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});


router.post('/create',isAdmin,async(req,res)=>{
 
    const limit= plimit(2)
    const imageToUpload= req.body.images.map((image)=>{
        return limit (async()=>{

            try{
                  const result= await cloudinary.uploader.upload(image);
            // console.log(`sucessfully upload ${image}`)
            return result; 
            }
            catch(err){ console.log('they have some err to upload image : ' + err)}
          
        })
    })
    const uploadStatus= await Promise.all(imageToUpload);

    const imgurl = uploadStatus.map((item)=>{
        return item.secure_url;
    })
    if(!uploadStatus){
        return res.status(500).json({
            errror: 'image cannot upload',
             status :false
        })
    }
  



    let catagory =new Catagory({
        images :imgurl,
         name:req.body.name,
         color:req.body.color,
       
    })
    if(!catagory){
        res.status(500).json({
            error:err,
            status:false
        })
    }
    catagory=await catagory.save();
    //   console.log(catagory)
    res.json({ message: 'Category has been created' });
})



router.post('/create/Catagory',isAdmin, async (req, res) => {
const {
  images,
  name,
  color
}=req.body

    let catagory =new Catagory({
        images ,
         name,
         color,
       
    })
    if(!catagory){
        res.status(500).json({
            error:err,
            status:false
        })
    }
    catagory=await catagory.save();

    res.json({ message: 'Category has been created' });
});


router.get('/getCatagory/:id',isAdmin, async (req, res) => {
  const id = req.params.id;
  try{
    const findCatagory = await Catagory.findById(id);
    if (!findCatagory) {
      return res.status(404).json({ message: 'Catagory not found' });
    }
    res.status(200).json(findCatagory);
  }
  catch(error) {
    console.error(`they have some error to get catagory by id ${id}: `, error);
    res.status(500).json({ message: 'Server error' });
  }
})

router.delete('/deleteCatagory/:id',isAdmin, async (req, res) => {
  const id = req.params.id;
  try {
    const deleteCatImg= await Catagory.findById(id);
    const paths = deleteCatImg.images
   
    if (paths!==0){
       DeleteImage(paths);
      }




    const deletedCatagory = await Catagory.findByIdAndDelete(id);
    if (!deletedCatagory) {
      return res.status(404).json({ message: 'Catagory not found' });
    }
    res.status(200).json({ message: 'Catagory deleted successfully' });
  } catch (error) {
    console.error(`Error deleting catagory with id ${id}: `, error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/updateCatagory/:id',isAdmin, async (req, res) => {	
    
  const id = req.params.id;
  const { name, color,  images } = req.body;

   try{
    const updatedCatagory = await Catagory.findByIdAndUpdate(
      id,
      { name,
         color,
         images },
      { new: true }
    );

    if (!updatedCatagory) {
      return res.status(404).json({ message: 'Catagory not found' });
    }

    res.status(200).json('catagory update sucessfully' )
  } catch (error) {
    console.error(`Error updating catagory with id ${id}: `, error);
    res.status(500).json({ message: 'Server error' });
  }
})

// router.put('/updateCatagory/:id', async (req, res) => {	
    
//   const id = req.params.id;
//   const { name, color,  images } = req.body;

//     const limit= plimit(2)
//     const imageToUpload= req.body.images.map((image)=>{
//         return limit (async()=>{

//             try{
//                   const result= await cloudinary.uploader.upload(image);
//             // console.log(`sucessfully upload ${image}`)
//             return result; 
//             }
//             catch(err){ console.log('they have some err to upload image : ' + err)}
          
//         })
//     })
//     const uploadStatus= await Promise.all(imageToUpload);

//     const imgurl = uploadStatus.map((item)=>{
//         return item.url;
//     })
//     if(!uploadStatus){
//         return res.status(500).json({
//             errror: 'image cannot upload',
//              status :false
//         })
//     }

//   try {
//     const updatedCatagory = await Catagory.findByIdAndUpdate(
//       id,
//       { name,
//          color,
         
//            images:imgurl },
//       { new: true }
//     );

//     if (!updatedCatagory) {
//       return res.status(404).json({ message: 'Catagory not found' });
//     }

//     res.status(200).json('catagory update sucessfully' )
//   } catch (error) {
//     console.error(`Error updating catagory with id ${id}: `, error);
//     res.status(500).json({ message: 'Server error' });
//   }
// })

export default router;