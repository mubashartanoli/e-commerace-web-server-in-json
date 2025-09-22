

import cloudinary from '../config/CloudinaryConfig.js';



export function DeleteImage(urls) {
    try{
  const publicIds = urls.map(url => {
    const regex = /\/upload\/v\d+\/(.+)\./;
    const match = url.match(regex);
    return match ? match[1] : null;
  }).filter(Boolean);

  return Promise.all(publicIds.map(publicId => {
    return new Promise((resolve, reject) => {
      cloudinary.uploader.destroy(publicId, (error, result) => {
        if (error) reject(error);
        resolve(result);
      });
    });
  }));
}catch(error){
    console.log('Error deleting images:', error);
}
}

