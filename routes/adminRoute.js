import express from 'express';
import User from '../models/UserModel.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();
const router = express.Router();
const SecretKey=process.env.JWT_SECRET;
const AdminType=process.env.ADMIN_TYPE;
import {generateToken} from '../utils/generateToken.js';
import upload from '../config/multerMemry.js'
import cloudinary from '../config/CloudinaryConfig.js';
import isLogin from "../midlewares/isLogin.js"
import isAdmin from "../midlewares/isAdmin.js"
import {sendEmail} from '../utils/sendEmail.js'


router.post('/upload/img/:id',upload.any(),async(req,res)=>{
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
router.get('/getAdmin/:id',async(req,res)=>{
const id=req.params.id;
try{
const finduser= await User.findById(id).select('-password -accountType')
if(!finduser){
return res.status(404).json({success:false,message:'User not found'});
}

res.status(200).json({success:true,message:'User Fatch successfully',data:finduser});
}catch(err){
console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
}
})

router.post('/deleteAdmin/:id',async (req,res)=>{
const id= req.params.id
const {pass}=req.body
console.log('hello')
try{
const finduser= await User.findOne({_id:id ,accountType:AdminType})
if(!finduser){
res.status(200).json({success:false,message:'User Not Found '});
}
     bcrypt.compare(pass, finduser.password).then(async function(result) {
   if(result!==true){
   
   return res.json({ success: false, message: 'Please Enter Correct Password'});
   }
const deleteuser= await User.findByIdAndDelete(id);
        if(!deleteuser){
            return res.status(404).json({success:false,message:'User not found'});
        }
        res.status(200).json({success:true,message:'Admin deleted successfully'});
            
});

}catch{
console.log(err)
return res.status(500).json({success:false,message:'Server Error'});
}
})
router.post('/create',async (req,res)=>{
     const OTP=Math.floor(100000+Math.random()+Math.random()*900000).toString(); 
      const OTPEXP=new Date(Date.now()+600000);
try{
const {  username, email, password, contact  } = req.body.data;
const accountType=req.body.accountType;
if(accountType!==AdminType){

return res.json({ success: false, message: 'Unothorize Error' });
}
const existAdmin=await  User.find({accountType:accountType})
if(existAdmin.length>=1){
return res.json({ success: false, message: 'User already exists' });
}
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

}catch(err){
res.status(500).json({message:'server Err'})
}
})

router.post('/signIn',async (req,res)=>{
     const OTP=Math.floor(100000+Math.random()+Math.random()*900000).toString(); 
      const OTPEXP=new Date(Date.now()+600000);
const { email, password } = req.body.data;
const accountType=req.body.accountType;

if(accountType!==AdminType){
   
return res.status(200).json({ success: false, message: 'Unothorize Error' });
}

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
    return;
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



});





router.post('/changePassword/:id',async(req,res)=>{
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
router.post('/signUpWithGoogle',async(req,res)=>{
const {  username, email, picture, contact ,accountType ,accountStatus} = req.body;
if(accountType!==AdminType){

return res.status(200).json({ success: false, message: 'Unothorize Error' });
}

try{
const exist=await User.find({ accountType:accountType  });
if(exist.length>0){
return res.status(200).json({ success: false, message: 'User already exists' });
}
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
return res.status(200).json({ success: false, message: 'Error saving user' });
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


router.post('/signInWithGoogle',async(req,res)=>{
console.log(req.body)
const {  username, email, picture, contact ,accountType ,accountStatus} = req.body;
if(accountType!==AdminType){
return res.status(200).json({ success: false, message: 'Unothorize Error...' });
}
try{

const userExist=await User.findOne({email:email,accountType:accountType})
if (!userExist){

return res.status(200).json({ success: false, message: 'User Not Found Please Go to SignUp Page ..'})
}
const token=generateToken(userExist);
res.status(201).json({  success: true, message: 'User SignIn Sucessfull successfully',token:token,
data: userExist });


} catch (error) {
console.error(error);
res.status(500).json({ success: false, message: 'Error occur',error:error });
}
})

export default router;