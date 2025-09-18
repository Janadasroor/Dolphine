const router = require('express').Router();
const {uploadDocument}=require('../controllers/documents_controller.js');

router.post("/upload/document",uploadDocument);
module.exports = router;
