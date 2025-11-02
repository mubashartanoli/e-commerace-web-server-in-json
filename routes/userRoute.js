import express from 'express';
import User from '../models/UserModel.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import fs from 'fs';
import {generateToken} from '../utils/generateToken.js';
import isLogin from "../midlewares/isLogin.js"
import isAdmin from "../midlewares/isAdmin.js"
const SecretKey=process.env.JWT_SECRET;
import upload from '../config/multerMemry.js'
import cloudinary from '../config/CloudinaryConfig.js';
import {sendEmail} from '../utils/sendEmail.js'
dotenv.config();
const router = express.Router();

router.post('/upload/img/:id',isLogin,upload.any(),async(req,res)=>{
try{
const id=req.params.id;
const img=req.files[0].buffer
console.log(img);

const result = await new Promise((resolve, reject) => {
cloudinary.uploader.upload_stream(
{ folder: 'uploads' },
(error, result) => {
if (error) {
    console.log(error);
    reject(error)
    return res.status(500).json({success:false,message:'Server Error'});
};
resolve(result);
}
).end(img);
});

const url=result.secure_url


const updatedUser = await User.findByIdAndUpdate(id, { $set: { picture: url } }, { new: true });
if(!updatedUser){
return res.status(500).json({success:false,message:'Server Error'});
}
res.status(200).json({success:true,message:'Account Iamge can be Upload Sucessfully...'})
}catch(err){
console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
}
})

router.get('/get/allUsers',async(req,res)=>{
    try{
        const users= await User.find({});
        res.status(200).json({success:true,data:users});
    }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
});
router.get('/get/Users',async(req,res)=>{
    const page=parseInt(req.query.page)
    const perPage=parseInt(req.query.perPage)
    const totalPost= await User.countDocuments();
    const totalPage= Math.ceil(totalPost/perPage);

    try{
        // console.log('perPage',perPage)
        // console.log('page',page)
        const users= await User.find({}).skip((page - 1)*(perPage))
        .limit(perPage)
        .exec();
        if(!users){
                   console.log(err);
return res.status(404).json({success:false,message:'user Not Found'});
        }
        res.status(200).json({success:true,data:users,
             "totalPage":totalPage,
          "page":page,});
    }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
});

router.get('/get/user/:id',isLogin,async(req,res)=>{
    const id=req.params.id;
    try{
        const user= await User.findById(id).populate('Cart');
        if(!user){
            return res.status(404).json({success:false,message:'User not found'});
        }
        res.status(200).json({success:true,data:user});
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
})

router.get('/Unblock/user/:id',isAdmin,async(req,res)=>{
    const id=req.params.id;
    
    try{
     
        const updatedUser = await User.findByIdAndUpdate(id, { $set: { isBlocked: false } }, { new: true });
    
res.status(200).json({success:true,message:'User Can Un Block Sucessfully...'})
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
})

router.get('/block/user/:id',isAdmin,async(req,res)=>{
    const id=req.params.id;
    
    try{
       
        const updatedUser = await User.findByIdAndUpdate(id, { $set: { isBlocked: true } }, { new: true });
 if(!updatedUser){
    return res.status(500).json({success:false,message:'Server Error'});
 }
res.status(200).json({success:true,message:'User Can Block Sucessfully...'})
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
})

router.post('/upload/img/:id',isAdmin,upload.single('images'),async(req,res)=>{
    const id=req.params.id;
    const img=req.file
    console.log(img);
//     try{
       
//         const updatedUser = await User.findByIdAndUpdate(id, { $set: { isBlocked: true } }, { new: true });
//  if(!updatedUser){
//     return res.status(500).json({success:false,message:'Server Error'});
//  }
// res.status(200).json({success:true,message:'User Can Block Sucessfully...'})
//    }catch(err){
//        console.log(err);
// return res.status(500).json({success:false,message:'Server Error'});
//     }
})

router.post('/changePassword/:id',isLogin,async(req,res)=>{
    const id=req.params.id;
    const {oldPassword,newPassword}=req.body;
console.log(req.body)
    try{
          const userExist=await User.findById(id)
        if (!userExist){
            console.log(err);
         return res.status(401).json({ success: false, message: 'User Not Found Please Go to SignUp'})
        }
        bcrypt.compare(oldPassword, userExist.password).then(function(result) {
            console.log(result)
            if(result!==true){
   return res.status(200).json({ success: false, message: 'Incorect Old Password'});
   }
     bcrypt.genSalt(10, function(err, salt) {
            if (err) {
                console.log('err in genrate salt', err);
                return res.status(500).json({ success: false, message: 'Server error' });
            }
            bcrypt.hash(newPassword, salt, async function(err, hash) {
                if (err) {
                    console.log('err in genrate hash', err);
                    return res.status(500).json({ success: false, message: 'Server error password' });
                }else{
   const updateUser = await User.findByIdAndUpdate(id, { $set: { password: hash } }, { new: true });
             if(!updateUser){
             return res.status(500).json({ success: false, message: 'Server error password' });   
             }
res.status(200).json({  success: true, message: 'Password Change successfully',})
          }  });
        }); 

        })
    }catch(err){
        console.log(err)
    return res.status(500).json({ success: false, message: 'Server Error'})}
})
router.post('/ResetPassword',async(req,res)=>{
    
    const {isAction,email,Password}=req.body;

    try{
        if(isAction!== 'Reset Password'){
     return res.status(200).json({ success: false, message: 'Unauthorized Action'})
        }
          const userExist=await User.findOne({email:email});
        if (!userExist){
         return res.status(200).json({ success: false, message: 'User Not Found Please Go to SignUp'})
        } 
         if(userExist.isAction!==isAction){
            return res.status(200).json({ success: false, message: 'Unauthorized Action '})
        }
      
        bcrypt.genSalt(10, function(err, salt) {
            if (err) {
                console.log('err in genrate salt', err);
                return res.status(500).json({ success: false, message: 'Server error' });
            }
            bcrypt.hash(Password, salt, async function(err, hash) {
                if (err) {
                    console.log('err in genrate hash', err);
                    return res.status(500).json({ success: false, message: 'Server error password' });
                }else{
                    const updateUser = await User.findByIdAndUpdate(userExist._id, { $set: { 
                        password: hash,
                        isAction:'none'
                     } }, { new: true });
                    if(!updateUser){
                        return res.status(500).json({ success: false, message: 'Server error password' });
                    }
                    res.status(200).json({  success: true, message: 'Password Change successfully',})
                }
            });
        });
    
    }catch(err){
        console.log(err)
    return res.status(500).json({ success: false, message: 'Server Error'})}
})



router.delete('/delete/all/user',isAdmin,async(req,res)=>{
    
    try{

        const deleteuser= await User.deleteMany({accountType:'user'});
        if(!deleteuser){
            return res.status(404).json({success:false,message:'User not found'});
        }
        res.status(200).json({success:true,message:'User deleted successfully'});
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
})

router.delete('/delete/user/by/admin:id',isAdmin,async(req,res)=>{
    const id=req.params.id;
    try{
        const finduser= await User.findById(id);
        if(!finduser){
            return res.status(404).json({success:false,message:'User not found'});
        }
        const deleteuser= await User.findByIdAndDelete(id);
        if(!deleteuser){
            return res.status(404).json({success:false,message:'User not found'});
        }
        res.status(200).json({success:true,message:'User deleted successfully'});
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
})

router.delete('/delete/user/:id',async(req,res)=>{
    const id=req.params.id;
    try{
        const finduser= await User.findById(id);
        if(!finduser){
            return res.status(404).json({success:false,message:'User not found'});
        }
        const deleteuser= await User.findByIdAndDelete(id);
        if(!deleteuser){
            return res.status(404).json({success:false,message:'User not found'});
        }
        res.status(200).json({success:true,message:'User deleted successfully'});
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
})

router.post('/signUp', async (req, res) => {
    try {
      const OTP=Math.floor(100000+Math.random()+Math.random()*900000).toString(); 
      const OTPEXP=new Date(Date.now()+600000);
        const {  username, email, password, contact  } = req.body.data;
        const accountType=req.body.accountType;

        const existingUserbyemail = await User.find({ email:email  });
        if (existingUserbyemail.length > 0) {
         
            return res.json({ success: false, message: 'Email already exists' });
        }
        const existingUserbycontact = await User.find({ contact: contact  });
        if (existingUserbycontact.length > 0) {
            return res.json({ success: false, message: 'Phone Number already exists' });
        }

        
        bcrypt.genSalt(10, function(err, salt) {
            if (err) {
                console.log('err in genrate salt', err);
                return res.status(500).json({ success: false, message: 'Server error' });
            }
            bcrypt.hash(password, salt, async function(err, hash) {
                if (err) {
                    console.log('err in genrate hash', err);
                    return res.status(500).json({ success: false, message: 'Server error password' });
                }else{
               
               const newUser = await User.create({
                     username,
                    email,
                    password: hash,
                    contact,
                    accountType,
                    otpExp:OTPEXP,
                    otp:OTP,
                });

        if (!newUser) {
            return res.status(500).json({ success: false, message: 'Error saving user' });
        }else{
const resp=sendEmail(email,'Verify Email','','Your OTP is '+OTP)
res.status(201).json({  success: true,OTPEXP:OTPEXP,
    message: 'User created successfully',isVerify:false});

        }

          }  });
        }); 
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
})

router.post('/verifyEmail',async(req,res)=>{
    const{email,Otp,isAction}=req.body;
    const findUser=await User.find({email:email})
    if(!findUser){
        return res.status(200).json({success:false,message:'User Not Found Please Sign Up'})
    }
    const existUser= await User.findOne({email})
   const OtpExp=new Date(existUser.otpExp);
 
   if(Date.now()>=OtpExp){
    return res.status(200).json({success:false,message:'OTP has been expire...'})
   }

   if(existUser.otp!==Otp){
    return res.status(200).json({success:false,message:'Wrong OTP Please Try Again..'})
   }
   
        try{
       
        const updatedUser = await User.findByIdAndUpdate(existUser._id,
             { $set: {
                isAction,
                 accountStatus:true,
                 otp:null,
                 otpExp:null 
                } }, { new: true });
 if(!updatedUser){
    console.log('not update')
    return res.status(500).json({success:false,message:'Server Error'});
 }
 
res.status(200).json({success:true,message:'Your email Can Be Verify Sucessfully...'})
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
   }
)
router.post('/resendOTP',async(req,res)=>{
       const OTP=Math.floor(100000+Math.random()+Math.random()*900000).toString(); 
      const OTPEXP=new Date(Date.now()+600000);
    const{email}=req.body;
    const existUser=await User.findOne({email})
    if(!existUser){
        return res.status(200).json({success:false,message:'User Not Found Please Sign Up'})
    }
    
   
        try{
       
        const updatedUser = await User.findByIdAndUpdate(existUser._id,
             { $set: {
                  otpExp:OTPEXP,
                    otp:OTP,
                } }, { new: true });
 if(!updatedUser){
    console.log('not update')
    return res.status(500).json({success:false,message:'Server Error'});
 }
const resp=sendEmail(email,'Verify Email','','Your OTP is '+OTP)
res.status(201).json({  success: true,OTPEXP:OTPEXP,
    message: 'OTP Resended ....',isVerify:false});
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
   }
)

router.post('/signIn', async (req, res) => {
       const OTP=Math.floor(100000+Math.random()+Math.random()*900000).toString(); 
      const OTPEXP=new Date(Date.now()+600000);
    try {
        const { email, password } = req.body.data;
       
        const accountType=req.body.accountType;
      
        const userExist=await User.findOne({email:email,accountType:accountType})
        if (!userExist){
           
         return res.json({ success: false, message: 'User Not Found Please Go to SignUp'})
        }
        if(userExist.isBlocked===true){
              
         return res.status(200).json({ success: true,
            isBlocked:true, 
            message: "Can't Login Because You Can Be BlocKed By Admin..."})
            
        }
       if (userExist.accountStatus===false){
        try{
       
        const updatedUser = await User.findByIdAndUpdate(userExist._id,
             { $set: {
                  otpExp:OTPEXP,
                    otp:OTP,
                } }, { new: true });
 if(!updatedUser){
    return res.status(500).json({success:false,message:'Server Error'});
 }
const resp=sendEmail(email,'Verify Email','','Your OTP is '+OTP)
res.status(201).json({  success: true,OTPEXP:OTPEXP,
    message: 'Please Verify Your Account ....',isVerify:false});
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
    return
       }
        bcrypt.compare(password, userExist.password).then(function(result) {
   if(result!==true){
    console.log('inCorect')
   return res.json({ success: false, message: 'Please Enter Correct Password'});
   }
  const token=generateToken(userExist);
res.status(201).json({  success: true, message: 'User Login successfully',token:token,
     data: userExist });
            
});
 
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server Error log In',error:error });
    }
})

router.post('/signInWithGoogle',async(req,res)=>{
    const {  username, email, picture, contact ,accountType ,accountStatus} = req.body;
    
    try{
        const existinguser=await User.find({ email:email,accountType:accountType  });
        
        if (existinguser.length<=0){
                const result = await new Promise((resolve, reject) => {
                cloudinary.uploader.upload(picture,
                { folder: 'uploads' },
                (error, result) => {
                if (error) {
                    console.log(error);
                    reject(error)
                    return res.status(500).json({success:false,message:'Server Error'});
                };
                resolve(result);
                }
                )
                });
                
                const url=result.secure_url
            
             const newUser = await User.create({
                     username,
                    email,
                   picture:url,
                    contact,
                    accountType
                    ,accountStatus
                });

        if (!newUser) {
            return res.status(200).json({ success: false, message: 'Cannot create user please try agaon later..' });
        }else{
const token= generateToken(newUser);
return res.status(201).json({  success: true, message: 'User created successfully',token:token,
    tokenExpire:1,
     data: newUser }); }
     }
     const userExist=await User.findOne({email:email,accountType:accountType})
  const token=generateToken(userExist);
res.status(201).json({  success: true, message: 'User SignIn Sucessfull successfully',token:token,
     data: userExist });
            

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error occur',error:error });
    }
})


export default router;