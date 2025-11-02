import jwt from 'jsonwebtoken';
import User from '../models/UserModel.js'
import dotenv from 'dotenv';
dotenv.config()

const ADMIN_TYPE= process.env.ADMIN_TYPE;
const JWT_SECRET= process.env.JWT_SECRET;
const BAREAR_TOKEN= process.env.BAREAR_TOKEN_ADMIN
const isAdmin=async (req,res,next)=>{
 

         const authHeader=req.headers.authorization; 
         if(!authHeader || !authHeader.startsWith(`${BAREAR_TOKEN} `)){
return    res.status(500).json({ message: 'unauthorized user',status:false });
}
   const Token= authHeader.replace(`${BAREAR_TOKEN} `, '');
  jwt.verify(Token,JWT_SECRET,async (err, decoded) => {
  if (err && err.name === 'TokenExpiredError') {
  console.log('expired')
    return res.status(401).json({ message: 'expired token' });
  }
  if (err) {
  
    return res.status(401).json({ message: 'Invalid token' });
  }
    let user= await User.findById(decoded.id).select('-password');
  if(!user){
    return    res.status(500).json({ message: 'unauthorized user',status:false });
}
if(user.accountType!==ADMIN_TYPE){
 return    res.status(500).json({ message: 'unauthorized user',status:false });
}
     req.user=user;
  
next();
  
});

        
    
}
export default isAdmin; 