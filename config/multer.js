import multer from "multer";
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads')
  }, limits: {
    files: 5 // limit the number of files to 5
  }
,
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix)
  }


})
// const storage= multer.memoryStorage();
const upload = multer({ storage: storage })
export default upload;