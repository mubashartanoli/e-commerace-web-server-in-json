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

router.post('/create',async (req,res)=>{
try{
            const {  username, email, password, contact  } = req.body.data;
        const accountType=req.body.accountType;
        if(accountType!==AdminType){

    return res.status(400).json({ success: false, message: 'Unothorize Error' });
        }
      const existAdmin=await  User.find({accountType:accountType})
      if(existAdmin.length>=1){
     return res.status(400).json({ success: false, message: 'User already exists' });
      }
    const existingUserbyemail = await User.find({ email:email  });
    if (existingUserbyemail.length > 0) {
        return res.status(400).json({ success: false, message: 'User already exists' });
    }
    const existingUserbycontact = await User.find({ contact: contact  });
    if (existingUserbycontact.length > 0) {
        return res.status(400).json({ success: false, message: 'User already exists' });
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
                    accountType
                });

        if (!newUser) {
            return res.status(500).json({ success: false, message: 'Error saving user' });
        }else{
const token= generateToken(newUser);
res.status(201).json({  success: true, message: 'User created successfully',token:token,
  
     data: newUser });

        }

          }  });
        }); 

}catch(err){
    res.status(500).json({message:'server Err'})
}
})

router.post('/signIn',async (req,res)=>{
            const { email, password } = req.body.data;
        const accountType=req.body.accountType;
    // console.log(req.body)
    if(accountType!==AdminType){
return res.status(400).json({ success: false, message: 'Unothorize Error' });
    }
  const userExist=await User.findOne({email:email,accountType:accountType})
        if (!userExist){
            console.log(err);
         return res.status(401).json({ success: false, message: 'User Not Found Please Go to SignUp'})
        }
       
        bcrypt.compare(password, userExist.password).then(function(result) {
   if(result!==true){
   return res.status(500).json({ success: false, message: 'Incorect Password'});
   }
  const token=generateToken(userExist);
res.status(201).json({  success: true, message: 'User login successfully',token:token,
     data: userExist });
            
});



})

export default router;