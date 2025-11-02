import express from 'express';
import WhilistModel from '../models/WhilistModel.js';
import isLogin from '../midlewares/isLogin.js';

const router = express.Router();


router.post('/add',isLogin,async(req,res)=>{
    const {product,userId}=req.body;    

    try {
        const existingWhilist = await WhilistModel.findOne({ product, userId });
        if (existingWhilist) {
            return res.status(200).json({ message: "Product Already Exist in your Whilist",status: false });
        }
        const newWhilist = new WhilistModel({ product, userId });
        await newWhilist.save();
        res.status(201).json({ message: "Product added to whilist Sucessfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
router.post('/delete',isLogin,async(req,res)=>{
    const {product,userId}=req.body;    

    try {
        const existingWhilist = await WhilistModel.findOne({ product, userId });
        if (!existingWhilist) {
            return res.status(200).json({ message: "Product Not Found in your Whilist",status: false });
        }
        const DeleteWhilist = await WhilistModel.findOneAndDelete({ product, userId });
           if (!DeleteWhilist) {
            return res.status(200).json({ message: "Product Can't remove ,Please try again Later",status: false });
        }
        res.status(201).json({ message: "Product removed from whilist Sucessfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
router.get('/get/:id',isLogin,async(req,res)=>{
    const {id}=req.params;
    try {
        const whilists = await WhilistModel.find( { userId:id }).populate('product');
        res.status(200).json({Product:whilists});
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
router.get('/all',async(req,res)=>{
    try {
        const whilists = await WhilistModel.find().populate('product').populate('userId');
        res.status(200).json(whilists);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router