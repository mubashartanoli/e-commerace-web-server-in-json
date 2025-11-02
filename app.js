
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';


import  session  from 'express-session';
import connection from './config/mongodb.js'

import bodyParser from 'body-parser';
import citiesRoute from "./routes/citiesRoute.js";
import reviewRoute from "./routes/reviewRoute.js";
import catagoryRoutes from "./routes/catagoryRoutes.js";
import ProductRoutes from './routes/productRoutes.js';
import ColorRoutes from './routes/ColorRoutes.js';
import BrandRoutes from './routes/brandRoutes.js';
import SizeRoutes from './routes/sizeRoutes.js';
import ImageRoutes from './routes/ImageRoutes.js';
import SubCat from './routes/SubCatRoutes.js';
import userRoute from './routes/userRoute.js';
import adminRoute from './routes/adminRoute.js';
import cartRoute from './routes/cartRoute.js';
import OrderRoute from './routes/OrderRoute.js';
import WhilistRoute from './routes/WhilistRoute.js';
import  path from 'path';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);


const app =express();
dotenv.config();
connection();


app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));




app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret:process.env.COOKIE_KEY,
    resave:false,
   saveUninitialized:false,
 
}))

app.use('/api/catagory',catagoryRoutes);
app.use('/api/product',ProductRoutes);
app.use('/api/size',SizeRoutes);
app.use('/api/color',ColorRoutes);
app.use('/api/brand',BrandRoutes);
app.use('/api/subCatagory',SubCat);
app.use('/api/image',ImageRoutes);
app.use('/api/auth',userRoute);
app.use('/api/admin',adminRoute);
app.use('/api/cart',cartRoute)
app.use('/api/review',reviewRoute)
app.use('/api/Cities',citiesRoute)
app.use('/api/Order',OrderRoute)
app.use('/api/Whilist',WhilistRoute)

const port= process.env.port || 4000;
app.listen(port,'0.0.0.0', ()=>{
    console.log(`server is running at  http://localhost:${port}`);		
})