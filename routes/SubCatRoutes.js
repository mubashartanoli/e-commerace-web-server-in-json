import express from 'express';
import subCatagory from '../models/subCatagoryModel.js';
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import {DeleteImage} from '../utils/DeleteImage.js';
const router = express.Router();
import fs from 'fs';
import isLogin from "../midlewares/isLogin.js"
import isAdmin from "../midlewares/isAdmin.js"



router.get('/get',isLogin,async(req,res)=>{
    try{
    const SubCatagories = await subCatagory.find({}).populate('catagory')
    res.status(200).json(SubCatagories)
  }catch(err){
    console.log(err)
  } 
})

router.get('/get/Back',isAdmin,async(req,res)=>{
    try{
    const SubCatagories = await subCatagory.find({}).populate('catagory')
    res.status(200).json(SubCatagories)
  }catch(err){
    console.log(err)
  } 
})


router.get('/getall',isAdmin, async (req, res) => {
    try {
const page = parseInt(req.query.page)||1;
const perPage=parseInt(req.query.perPage);
const totalPost= await subCatagory.countDocuments();
const totalPage= Math.ceil(totalPost/perPage);
const catagoryId=req.query.catagory;


if(catagoryId==='All'){
        const SubCatagory = await subCatagory.find({}).populate('catagory')
        .skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if (!SubCatagory){
          res.status(204).json({sucess:false});
        }
        
        res.status(200).json({
          "catagories":SubCatagory,
          "totalPage":totalPage,
          "page":page
        })}else{
          const categoryCount = await subCatagory.countDocuments({ catagory: catagoryId });
          const SubCatagory = await subCatagory.find({catagory:catagoryId}).populate('catagory')
          .skip((page - 1)*(perPage))
          .limit(perPage)
          .exec();
          if (!SubCatagory){
            res.status(204).json({sucess:false});
          }
const CatProduct=Math.ceil(categoryCount/perPage);
          res.status(200).json({
            "catagories":SubCatagory,
            "totalPage":CatProduct,
            "page":page
          })
        }


    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});


router.post('/create',isAdmin, async (req, res) => {
const {
  images,
  catagory,
  name,
  color
}=req.body

try{
    let SubCatagories =new subCatagory({
        images ,
        catagory,
         name,
         color,
       
    })
    if(!SubCatagories){
        res.status(500).json({
            message:"Can'ty create Subcatagory..",
            error:err,
            status:false
        })
    }
    SubCatagories=await SubCatagories.save();

    res.json({ message: 'Sub Category has been created' });
  }catch(err){
    console.log(err)
        res.status(500).json({
            message:"Server err..",
            error:err,
            status:false
        })
  }
});


router.get('/get/:id',isAdmin, async (req, res) => {
  const id = req.params.id;
  try{
    const findCatagory = await subCatagory.findById(id).populate('catagory');
    if (!findCatagory) {
      return res.status(404).json({ message: 'Sub Catagory not found' });
    }
    res.status(200).json(findCatagory);
  }
  catch(error) {
    console.error(`they have some error to get sub catagory by id ${id}: `, error);
    res.status(500).json({ message: 'Server error' });
  }
})

router.delete('/delete/:id',isAdmin, async (req, res) => {
  const id = req.params.id;
  try {
    const deleteCatImg= await subCatagory.findById(id);
    const paths = deleteCatImg.images
   
       if (paths!==0){
       DeleteImage(paths);
      }


    const deletedCatagory = await subCatagory.findByIdAndDelete(id);
    if (!deletedCatagory) {
      return res.status(404).json({ message: 'Sub Catagory not found' });
    }
    res.status(200).json({ message: 'Sub Catagory deleted successfully' });
  } catch (error) {
    console.error(`Error deleting sub catagory with id ${id}: `, error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/update/:id',isAdmin, async (req, res) => {	
    
  const id = req.params.id;
  const { name,catagory, color,  images } = req.body;

   try{
    const updatedCatagory = await subCatagory.findByIdAndUpdate(
      id,
      { name,
        catagory,
         color,
         images },
      { new: true }
    );

    if (!updatedCatagory) {
      return res.status(404).json({ message: 'Sub Catagory not found' });
    }

    res.status(200).json('Sub catagory update sucessfully' )
  } catch (error) {
    console.error(`Error updating sub catagory with id ${id}: `, error);
    res.status(500).json({ message: 'Server error' });
  }
})


export default router;