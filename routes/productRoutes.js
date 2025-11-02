
import express from 'express';
import multer from 'multer';
import upload from '../config/multer.js'
import Product from '../models/productModel.js';
import Catagory from '../models/catagoryModel.js';
import SubCatagory from '../models/subCatagoryModel.js';
import RecentlyViewed from '../models/recentlyViewed.js';
import { v2 as cloudinary } from 'cloudinary';
import {DeleteImage} from '../utils/DeleteImage.js';
import fs from 'fs';
import dotenv from 'dotenv';
import plimit from 'p-limit';
import isLogin from "../midlewares/isLogin.js"
import isAdmin from "../midlewares/isAdmin.js"
const router = express.Router();
dotenv.config();

    // Configuration
    cloudinary.config({ 
        cloud_name: process.env.CLOUD_NAME, 
        api_key: process.env.API_KEY, 
        api_secret:process.env.API_SECRET // Click 'View API Keys' above to copy your API secret
    });


router.get('/getall',isAdmin, async (req, res) => { 
    try {
       

        const page = parseInt(req.query.page)||1;
const perPage=parseInt(req.query.perPage);
const totalPost= await Product.countDocuments();
const totalPage= Math.ceil(totalPost/perPage);
const catagoryId=req.query.catagory;
// console.log(catagoryId);
if (catagoryId==='All'){
        const products = await Product.find({}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }
        res.status(200).json({Product:products ,
             "totalPage":totalPage,
          "page":page,
          status:true});
        }
          else{


            const categoryCount = await Product.countDocuments({ catagory: catagoryId });


   const products = await Product.find({catagory:catagoryId}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error',status:false });
    }
}   );


// fronted Api
router.get('/get/products/all',isLogin, async (req, res) => {
    try {
          const stock = req.query.stock;
          const minPrice = req.query.minPrice;
          const maxPrice = req.query.maxPrice;
        const page = parseInt(req.query.page)||1;
const perPage=parseInt(req.query.perPage);
const totalPost= await Product.countDocuments();
const totalPage= Math.ceil(totalPost/perPage);
const catagoryId=req.query.catagory||'All';
const SubCatagory=req.query.SubCatagory||'All';
const Brand=req.query.Brand||'All';


// let products=[];


if(page>totalPage){
    return res.status(404).json({ message: 'Page Not Found',status:false });
}

if (catagoryId==='All'&&SubCatagory=== 'All'&&Brand=== 'All'&& stock==='null' ){
   
 const totalProduct=  await Product.find({});
       const  products = await Product.find({}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();



 
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }
        res.status(200).json({Product: products ,
             "totalPage":Math.ceil(totalProduct.length/perPage),
          "page":page,
          status:true});
        }            else if (catagoryId==='All' &&SubCatagory=== 'All'&& stock==='Out-of-Stock'){


          const  categoryCount = await Product.find({price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory');

const products = await Product.find({price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }  else if (catagoryId==='All'&&Brand=== 'All'&&SubCatagory=== 'All' && stock==='In-Stock'){


          const  categoryCount = await Product.find({countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory');

const products = await Product.find({countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();

   


        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }
    
    else if (catagoryId==='All'&&SubCatagory=== 'All'&&Brand!== 'All'&& stock==='null' ){
   
 const totalProduct=  await Product.find({brand:Brand});
       const  products = await Product.find({brand:Brand}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();



 
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }
        res.status(200).json({Product: products ,
             "totalPage":Math.ceil(totalProduct.length/perPage),
          "page":page,
          status:true});
    } else if (catagoryId==='All'&&SubCatagory=== 'All'&&Brand!== 'All' && stock==='Out-of-Stock'){


          const  categoryCount = await Product.find({brand:Brand,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory');

const products = await Product.find({brand:Brand,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }  else if (catagoryId==='All'&&SubCatagory=== 'All'&&Brand!== 'All' && stock==='In-Stock'){


          const  categoryCount = await Product.find({brand:Brand,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory');

const products = await Product.find({brand:Brand,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();

   


        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }
 
    
    else if (catagoryId==='All'&&SubCatagory!== 'All'&&Brand!== 'All'&& stock==='null' ){

 const totalProduct=  await Product.find({subCatagory:SubCatagory,brand:Brand});
       const  products = await Product.find({subCatagory:SubCatagory,brand:Brand}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();



 
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }
        res.status(200).json({Product: products ,
             "totalPage":Math.ceil(totalProduct.length/perPage),
          "page":page,
          status:true});
    } else if (catagoryId==='All'&&SubCatagory!== 'All'&&Brand!== 'All' && stock==='Out-of-Stock'){


          const  categoryCount = await Product.find({brand:Brand,subCatagory:SubCatagory,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory');

const products = await Product.find({brand:Brand,subCatagory:SubCatagory,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }  else if (catagoryId==='All'&&SubCatagory!== 'All'&&Brand!== 'All' && stock==='In-Stock'){


          const  categoryCount = await Product.find({brand:Brand,subCatagory:SubCatagory,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory');

const products = await Product.find({brand:Brand,subCatagory:SubCatagory,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();

   


        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }
 

    else if (catagoryId!=='All'&&SubCatagory!== 'All'&&Brand=== 'All' && stock==='null'){


          const  categoryCount = await Product.find({catagory:catagoryId,subCatagory:SubCatagory,price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory');

const products = await Product.find({catagory:catagoryId,subCatagory:SubCatagory,price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec(); 

   


        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }    else if (catagoryId!=='All'&&SubCatagory!== 'All'&&Brand=== 'All' && stock==='Out-of-Stock'){


          const  categoryCount = await Product.find({catagory:catagoryId,subCatagory:SubCatagory,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory');

const products = await Product.find({catagory:catagoryId,subCatagory:SubCatagory,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }  else if (catagoryId!=='All'&&SubCatagory!== 'All'&&Brand=== 'All' && stock==='In-Stock'){


          const  categoryCount = await Product.find({catagory:catagoryId,subCatagory:SubCatagory,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory');

const products = await Product.find({catagory:catagoryId,subCatagory:SubCatagory,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();

   


        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }
 
 
 

    else if (catagoryId!=='All'&&SubCatagory=== 'All'&&Brand=== 'All' && stock==='null'){


          const  categoryCount = await Product.find({catagory:catagoryId,price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory');

const products = await Product.find({catagory:catagoryId,price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec(); 

   


        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }    else if (catagoryId!=='All'&&SubCatagory=== 'All'&&Brand=== 'All' && stock==='Out-of-Stock'){


          const  categoryCount = await Product.find({catagory:catagoryId,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory');

const products = await Product.find({catagory:catagoryId,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }  else if (catagoryId!=='All'&&SubCatagory=== 'All'&&Brand=== 'All' && stock==='In-Stock'){


          const  categoryCount = await Product.find({catagory:catagoryId,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory');

const products = await Product.find({catagory:catagoryId,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();

   


        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }
 
 

    else if (catagoryId!=='All'&&SubCatagory=== 'All'&&Brand!== 'All' && stock==='null'){


          const  categoryCount = await Product.find({catagory:catagoryId,brand:Brand,price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory');

const products = await Product.find({catagory:catagoryId,brand:Brand,price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec(); 

   


        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }    else if (catagoryId!=='All'&&SubCatagory=== 'All'&&Brand!== 'All' && stock==='Out-of-Stock'){


          const  categoryCount = await Product.find({catagory:catagoryId,brand:Brand,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory');

const products = await Product.find({catagory:catagoryId,brand:Brand,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }  else if (catagoryId!=='All'&&SubCatagory=== 'All'&&Brand!== 'All' && stock==='In-Stock'){


          const  categoryCount = await Product.find({catagory:catagoryId,brand:Brand,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory');

const products = await Product.find({catagory:catagoryId,brand:Brand,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();

   


        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }
 


    else if (catagoryId!=='All'&&SubCatagory!== 'All'&&Brand!== 'All' && stock==='null'){


          const  categoryCount = await Product.find({catagory:catagoryId,subCatagory:SubCatagory,brand:Brand,price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory');

const products = await Product.find({catagory:catagoryId,subCatagory:SubCatagory,brand:Brand,price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();

   


        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }    else if (catagoryId!=='All'&&SubCatagory!== 'All'&&Brand!== 'All' && stock==='Out-of-Stock'){


          const  categoryCount = await Product.find({catagory:catagoryId,subCatagory:SubCatagory,brand:Brand,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory');

const products = await Product.find({catagory:catagoryId,subCatagory:SubCatagory,brand:Brand,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }  else if (catagoryId!=='All'&&SubCatagory!== 'All'&&Brand!== 'All' && stock==='In-Stock'){


 
          const  categoryCount = await Product.find({catagory:catagoryId,subCatagory:SubCatagory,brand:Brand,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory');

const products = await Product.find({catagory:catagoryId,subCatagory:SubCatagory,brand:Brand,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();

   


        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }
 
          else if (catagoryId!=='All' && stock==='Out-of-Stock'){


          const  categoryCount = await Product.find({catagory:catagoryId,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory');

const products = await Product.find({catagory:catagoryId,price:{$gte:minPrice,$lte:maxPrice},countInStock :{ $lte: 0 }}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }  else if (catagoryId!=='All' && stock==='In-Stock'){


          const  categoryCount = await Product.find({catagory:catagoryId,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory');

const products = await Product.find({catagory:catagoryId,countInStock :{  $gt: 0 },price:{$gte:minPrice,$lte:maxPrice}}).populate('catagory').populate('subCatagory').populate('brand').skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();

   


        if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }

        const CatProduct=Math.ceil(categoryCount.length/perPage);
        // console.log(CatProduct);
        res.status(200).json({Product:products ,
             "totalPage":CatProduct,
          "page":page,
          status:true});
            
        
    }else  if (stock==='Out-of-Stock' ){
       
    const outStock=await Product.find({ countInStock :{ $lte: 0 } ,price:{$gte:minPrice,$lte:maxPrice} }).populate('catagory').populate('subCatagory').populate('brand');
      const  products = await Product.find({ countInStock :{ $lte: 0 },price:{$gte:minPrice,$lte:maxPrice}  }).populate('catagory').populate('subCatagory').populate('brand')
        .skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();




           if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }
        res.status(200).json({Product:products,
              "totalPage":Math.ceil(outStock.length/perPage),
          "page":page
          ,status:true});
        
    }else if(stock==='In-Stock'){

       
       const  InStock=await Product.find({ countInStock :{  $gt: 0 } ,price:{$gte:minPrice,$lte:maxPrice} }).populate('catagory').populate('subCatagory').populate('brand');
const  products = await Product.find({ countInStock :{  $gt: 0 } ,price:{$gte:minPrice,$lte:maxPrice} }).populate('catagory').populate('subCatagory').populate('brand')
 .skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
 
//    const  FilterProduct = products.filter(product => {
//     if(minPrice && product.price < parseInt(+minPrice)) return false;
//     if(maxPrice && product.price > parseInt(+maxPrice)) return false;
//     return true;
//    });

//    const  FilterInStockPage = InStock.filter(InStock => {
//     if(minPrice && InStock.price < parseInt(+minPrice)) return false;
//     if(maxPrice && InStock.price > parseInt(+maxPrice)) return false;
//     return true;
//    });

           if(!products){
 res.status(204).json({ message: 'Server error',status:false });
        }
        res.status(200).json({Product:products ,
              "totalPage":Math.ceil(InStock.length/perPage),
          "page":page,
          status:true});
        }
        else{
               res.status(500).json({ message: 'Server error',status:false }); 
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error',status:false });
    }
}   );


router.get('/getallProduct',isLogin, async (req, res) => {
    try {
        
        const products = await Product.find({}).populate('catagory').populate('subCatagory').populate('brand');
        res.status(200).json({Product:products ,status:true});
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error',status:false });
    }
}   );
router.get('/getallProduct/Back',isAdmin, async (req, res) => {
    try {
        
        const products = await Product.find({}).populate('catagory').populate('subCatagory').populate('brand');
        res.status(200).json({Product:products ,status:true});
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error',status:false });
    }
}   );
// fronted Api
router.get('/getLastProduct',isLogin, async (req, res) => {
    try {
        
   
        const products = await Product.find({}).populate('catagory').populate('subCatagory').populate('brand')
        .sort({ _id: -1 })
  .limit(10)
  .exec();

        res.status(200).json({Product:products ,status:true});
    } catch (error) {
        console.error("'Error fetching last products:'",error);
        res.status(500).json({ message: 'Server error',status:false });
    }
}   );
// fronted Api
router.get('/get/related/product/:id',isLogin, async (req, res) => {
    const  id = req.params.id;
    try {
        const products = await Product.find({subCatagory:id}).populate('catagory').populate('subCatagory').populate('brand')

        res.status(200).json({Product:products ,status:true});
    } catch (error) {
        console.error("'Error fetching last products:'",error);
        res.status(500).json({ message: 'Server error',status:false });
    }
}   );


router.get('/get/featured/products',isLogin, async (req, res) => {
    try {
        const products = await Product.find({ featured: true }).populate('catagory').populate('subCatagory').populate('brand');
        res.status(200).json({Product:products ,status:true});
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error',status:false });
    }
}   );


router.get('/getProduct/back/:id', async (req, res) => {
      const id =req.params.id;
    //   console.log(id)
    try {
        // console.log(id)
        const product = await Product.findById(id).populate('subCatagory').populate('catagory').populate('brand');
        if(!product){res.status(404).json({
         message:'Product Not Found',
         status:false
        })}
        res.status(200).json({Product:product,status:true});
    } catch (error) {

        console.error(error);
        res.status(500).json({ message: `they have some error to get product by ${id}: ${error}  `,status:false });
    }

}   );
router.get('/getProduct/:id',isLogin, async (req, res) => {
      const id =req.params.id;
    //   console.log(id)
    try {
        // console.log(id)
        const product = await Product.findById(id).populate('subCatagory').populate('catagory').populate('brand');
        if(!product){res.status(404).json({
         message:'Product Not Found',
         status:false
        })}
        res.status(200).json({Product:product,status:true});
    } catch (error) {

        console.error(error);
        res.status(500).json({ message: `they have some error to get product by ${id}: ${error}  `,status:false });
    }

}   );

router.get('/get/recently/viewed',isLogin,async (req,res)=>{
    const userId=req.query.userId;

    try{
        console.log(userId)
const recentlyviewed=await RecentlyViewed.find({userId}).populate('productId');

 res.status(200).json({Product:recentlyviewed ,status:true});
    }catch(err){
 console.error(err);
        res.status(500).json({ message: 'Server error',status:false });
    }

})
router.post('/create/recently/viewed',isLogin, async (req, res) => {
    const { userId, productId } = req.body;
     try{

const findProduct= await Product.findById(productId);
if(!findProduct){return res.status(404).json({ message: 'Product not found', status: false });}

const existingEntry = await RecentlyViewed.findOne({ userId, productId });
if (existingEntry) {
    return res.status(200).json({ message: 'Recently viewed product already exists', recentlyViewed: existingEntry, status: true });
}
  
        let recentlyViewed= new RecentlyViewed({
            userId, productId
        })

        recentlyViewed= await recentlyViewed.save();
        res.status(201).json({ message: 'Recently viewed product added',  recentlyViewed ,status:true});
    }catch(err){
        console.error(err);
        res.status(404).json({ message: 'Server error', status: false });
    }
});


router.delete('/recently-viewed/:userId',isLogin, async (req, res) => {
    try{
  const userId = req.params.userId;
  await RecentlyViewed.deleteMany({ userId });
  res.send({ message: 'All recently viewed products deleted' });
    }catch{
  res.status(500).json({message:'Cant Delete Product '})
    }
});

 //cannot use
router.post('/create', async (req, res) => {
    const {   name,
  discription,
  image,
  price,
  discount,
  brand,
  catagory,
 countInStock,
rating,
size,
color} = req.body;
     const FindCatagory= await Catagory.findById(catagory);
     if(!FindCatagory){return res.status(404).send('invalid Category!')}

    const limit= plimit(6)
    const imageToUpload= image.map((image)=>{
        return limit (async()=>{

            try{
                  const result= await cloudinary.uploader.upload(image);
            // console.log(`sucessfully upload ${image}`)
            return result; 
            }
            catch(err){
                res.status(500).send("upload Image");
                 console.log('they have some err to upload image : ' + err)}
          
        })
    })
    const uploadStatus= await Promise.all(imageToUpload);

    const imgurl = uploadStatus.map((item)=>{
        return item.url;
    })
    if(!uploadStatus){
        return res.status(500).json({
            errror: 'image cannot upload',
             status :false
        })
    }


    let product = new Product({
        image:imgurl,
       name,
  discription,
  price,
  discount,
  brand,
  catagory,
 countInStock,
rating,
size,
color,
featured
    });

    try {
        product = await product.save();
        res.status(201).json({ message: 'Product created successfully',Product: product ,status:true});
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating product',status:true });
    }
});



router.post('/createProduct', async (req, res) => {
// console.log(req.body)
    const {   name,
  discription,
  image,
  subCatagory,
  price,
  discount,
  brand,
  catagory,
 countInStock,
rating,
size,
color,
featured} = req.body;
     const FindCatagory= await Catagory.findById(catagory);
     const FindSubCatagory= await SubCatagory.findById(subCatagory);
     if(!FindCatagory){return res.status(404).send('invalid Category!')}else
     if(!FindSubCatagory){return res.status(404).send('invalid Sub Category!')}

    let product = new Product({
        image,
       name,
  discription,
  price,
  discount,
  brand,
  catagory,
  subCatagory,
 countInStock,
rating,
size,
color,
featured
    });

    try {
        product = await product.save();
// console.log(product)
        res.status(201).json({ message: 'Product created successfully', product });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating product',err : error });
    }
});



router.delete('/deleteProduct/:id',async(req,res)=>{
  try{
    const id=req.params.id;

    const Products= await Product.findById(id)
          const images=Products.image
     
      if (images!==0){
       DeleteImage(images);
      }

    const Recently= await RecentlyViewed.find({productId:id});

    if (Recently.length > 0) {
      const deleteRecent=  await RecentlyViewed.deleteMany({ productId: id });
      if (!deleteRecent) {
        return res.status(500).json({
          message: 'Failed to delete Product',
          status: false
        });
      }
    }

      const deleteProduct= await Product.findByIdAndDelete(id);
if (!deleteProduct){return res.status(204).json({
        massege:'product not found',
        status:false
    })}
     res.status(200).send({
         massege:'product deleted',
        status:true
     })
  }catch(err){
     console.error(err);
        res.status(500).json({ message: `they have some error to delete product ... `,status:false });
  }
    
})

router.put('/updateProduct/:id',async(req,res)=>{
    const id= req.params.id;
        const {   name,
  discription,
  image,
  price,
  discount,
  brand,
  catagory,
  subCatagory,
 countInStock,
rating,
size,
color,
featured} = req.body;
         
         try{
       const updateProduct=await Product.findByIdAndUpdate(
        id,
        {   image,
        name,
  discription,
  price,
  discount,
  brand,
  catagory,
  subCatagory,
 countInStock,
rating,
size,
color,
featured},
        { new: true }
       )
             if (!updateProduct) {
      return res.status(404).json({ message: 'Product not found',status:false });
    }

    res.status(200).json({message:'Product update sucessfully',status:true});
  } catch (error) {
    console.error(`they have some error to Update product by ${id}: `, error);
    res.status(500).json({ message: 'Server error' ,status:false});
  }

})

router.get('/search/',async(req,res)=>{
const searchRegex = req.query.q;
  if (!searchRegex) {
    return res.status(400).json({ message: 'Search query is required' });
  }
  console.log(searchRegex)
  try {
    const products = await Product.aggregate([
      {
        $lookup: {
          from: 'brands',
          localField: 'brand',
          foreignField: '_id',
          as: 'brand'
        }
      },
      
{
  $lookup: {
    from: 'catagories',
    localField: 'catagory',
    foreignField: '_id',
    as: 'catagory'
  }
},
{
  $lookup: {
    from: 'subcatagories',
    localField: 'subCatagory',
    foreignField: '_id',
    as: 'subCatagory'
  }
},
      {
        $unwind: {
    path: "$brand",
    preserveNullAndEmptyArrays: true
  }},
  {
  $unwind: {
    path: "$catagory",
    preserveNullAndEmptyArrays: true
  }
},
{
  $unwind: {
    path: "$subCatagory",
    preserveNullAndEmptyArrays: true
  }
},
      {
        $match: {
          $or: [
            { name: new RegExp(searchRegex, 'i') },
            { discription: new RegExp(searchRegex, 'i') },
            { 'brand.name': new RegExp(searchRegex, 'i') },
            { 'catagory.name': new RegExp(searchRegex, 'i') },
            { 'subCatagory.name': new RegExp(searchRegex, 'i') }
          ]
        }
      }
    ]);
    if(products?.length<=0){
return res.status(200).json({message:'Product Not Found',data:products,sucess:false});
    }
    res.status(200).json({data:products,sucess:true});
  } catch (err) {
    console.log(err)
    res.status(500).json({ message: 'Error searching products' });
  }
});





export default router;