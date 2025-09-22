import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();
const SecretKey=process.env.JWT_SECRET;

export function generateToken (user){
  
    return jwt.sign({email: user.email, id: user._id, 
        accountType: user.accountType},
        SecretKey,
        {expiresIn:'2d'});


}
 
