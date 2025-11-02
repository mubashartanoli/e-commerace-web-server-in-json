import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();
const Password=process.env.APP_PASSWORD;
const MY_Email=process.env.EMAIL;

export const sendEmail=async(email,subject,message,html,text)=>{
    const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: MY_Email,
    pass:Password,
  },
});

try{
  const info = await transporter.sendMail({
    from:MY_Email ,
     to:email,
    subject,
    text, // plain‑text body
    html,
  });

  console.log("Message sent:", info.messageId);
}catch(error){
    console.error('Error in sending email:',error)
    return {sucess:false,message:`Error in sending email: ${error.message}`}
}
}
