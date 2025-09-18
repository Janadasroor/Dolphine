const db =require("../config/mysql_config");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'secret';
const path =require("path");

const fs =require("fs");
const multer =require("multer");
const storage =require("../utils/storage.js");
const  folderPath =path.join(__dirname,'../public');



const uploadPath =path.join(__dirname,'../uploads');
if(!fs.existsSync(uploadPath)){
    fs.mkdirSync(uploadPath)
}

exports.uploadDocument =async (req, res) => {
    const file =await  storage.uploadFile(req, 'document');
    const newPath = path.join(__dirname, '../public/documents', file.filename);
     await  storage.moveFile(file.path, newPath);
      const url = storage.getFileURL(file.filename, 'document');
      await storage.setMetadata(file,newPath);
      res.send(`Uploaded! <a href="${url}" target="_blank">View Document</a>`);

};