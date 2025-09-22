
import mongoose from 'mongoose';
import { config } from 'dotenv';
import dotenv from 'dotenv';

dotenv.config();


const URI=process.env.MONGO_URI
const connection= async()=>{
   try{
await mongoose.connect(URI), {
  bufferMaxEntries: 0,
  connectTimeoutMS: 1000000, // 1000 seconds
}

console.log('MongoDB connected successfully');
   }catch (err) {
    console.error('MongoDB connection error:', err);
 }}
export default connection;