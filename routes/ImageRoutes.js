import express from 'express';
// import upload from '../config/multer.js'
const router = express.Router();
import fs from 'fs';
import cloudinary from '../config/CloudinaryConfig.js';
import dotenv from 'dotenv';
import upload from '../config/multerMemry.js'
import isLogin from "../midlewares/isLogin.js"
import isAdmin from "../midlewares/isAdmin.js"
dotenv.config();
      




router.post('/Upload/Image/Cloud',isAdmin,upload.array('images'),async(req,res)=>{
try {
    const urls = [];
    for (const file of req.files) {
      const result = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: 'uploads' },
          (error, result) => {
            if (error) reject(error);
            resolve(result);
          }
        ).end(file.buffer);
      });
    
      urls.push(result.secure_url);
    }
 
    res.json({Files:urls ,Massage:'Image Uploaded Sucessfully...',status:true});
  } catch (error) {
    console.error(error);
    res.status(500).json({ Massage: 'Error uploading images' });
  }


})

router.post('/delete/image/cloud',isAdmin,async(req,res)=>{ 

    const url = req.body.Path;
  const regex = /\/upload\/v\d+\/(.+)\./;
  const match = url.match(regex);
   

  const publicId = match[1];

  cloudinary.uploader.destroy(publicId, (error, result) => {
    if (error) {
      res.status(500).json({Massage: 'Error deleting image' });
    } else {
      res.json({ Massage: 'Image deleted successfully' });
    }
  });

})


router.post('/upload/image',isAdmin, upload.array('images'), async (req, res) => {
  try {

       const files = req.files.map(file => ({
      filename: file.filename,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path
      
    }));

    // console.log(req.files);
    // console.log(files);
    res.status(200).json({Files:files ,Massage:'Image Uploaded Sucessfully...',status:true});
  } catch (err) {
    res.status(404).json({Massage:'They have some err to upload Img ...',error:err,status:false})
}
})

router.post('/DeleteImg',isAdmin,async(req,res)=>{
// console.log(req.body.Path);
const Path=req.body.Path;

if (fs.existsSync(Path)) {
     try{
               fs.unlinkSync(Path);
               res.status(200).send({massage:'Image Deleted Sucessfully...',status:true}) 
            }catch(err){
                console.log(err);
                return res.status(404).json({
        massege:"Can't delete Img...",
        status:false})
            }
}else{
  
                return res.status(404).json({
        massege:"Img Can't exists....",
        status:false})
}
}
    

)
export default router;