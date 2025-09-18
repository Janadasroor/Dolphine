const router = require('express').Router();
const {uploadImage,uploadVideo,getMedia,deleteFile}=require('../controllers/media_controller.js');

router.post("/upload/image",uploadImage);
router.post("/upload/video",uploadVideo);
router.get("/media",getMedia);
router.delete("/delete/:id",deleteFile);
module.exports = router;