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


dotenv.config();
const router = express.Router();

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

router.get('/get/user/:id',async(req,res)=>{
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

router.get('/Unblock/user/:id',async(req,res)=>{
    const id=req.params.id;
    
    try{
     
        const updatedUser = await User.findByIdAndUpdate(id, { $set: { isBlocked: false } }, { new: true });
    
res.status(200).json({success:true,message:'User Can Un Block Sucessfully...'})
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
})

router.get('/block/user/:id',async(req,res)=>{
    const id=req.params.id;
    
    try{
       
        const updatedUser = await User.findByIdAndUpdate(id, { $set: { isBlocked: true } }, { new: true });
 
res.status(200).json({success:true,message:'User Can Block Sucessfully...'})
   }catch(err){
       console.log(err);
return res.status(500).json({success:false,message:'Server Error'});
    }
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
       
        const {  username, email, password, contact  } = req.body.data;
        const accountType=req.body.accountType;
// console.log(req.body);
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
    tokenExpire:1,
     data: newUser });

        }

          }  });
        }); 
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
})

router.post('/signIn', async (req, res) => {
    try {
        const { email, password } = req.body.data;
        const accountType=req.body.accountType;
       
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
res.status(201).json({  success: true, message: 'User created successfully',token:token,
     data: userExist });
            
});
 
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server Error log In',error:error });
    }
})




export default router;