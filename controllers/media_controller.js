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

exports.uploadImage =async (req, res) => {
try {
    const file =await  storage.uploadFile(req, 'image');
    const newPath = path.join(__dirname, '../public/images', file.filename);
   await  storage.moveFile(file.path, newPath);
    const url = storage.getFileURL(file.filename, 'image');
    await storage.setMetadata(file,newPath,res);
  //  res.send(`Uploaded! <a href="${url}" target="_blank">View Image</a>`);
  } catch (err) {
    res.status(400).send(err.message);
  }
};

exports.uploadVideo =async (req, res) => {
    const file =await  storage.uploadFile(req, 'video');
    const newPath = path.join(__dirname, '../public/videos', file.filename);
     await  storage.moveFile(file.path, newPath);
      const url = storage.getFileURL(file.filename, 'video');
      await storage.setMetadata(file,newPath,res);
     // res.send(`Uploaded! <a href="${url}" target="_blank">View Video</a>`);

};
exports.deleteFile =async (req, res) => {
    try {
      const id = req.params.id;
      // 1️⃣ Get file info from DB by id
      const [rows] = await db.execute('SELECT file_path FROM media WHERE id = ?', [id]);
      if (rows.length === 0) return res.status(404).send('File not found');
  
      const filePath = rows[0].file_path;
  
      // 2️⃣ Delete file from disk
      await storage.deleteFile(filePath);
  
      // 3️⃣ Delete DB record
      await storage.deleteFileFromDB(id);
  
      res.send("Deleted successfully");
    } catch (err) {
      console.error(err);
      res.status(500).send('Error deleting file');
    }
};

exports.getMedia=async(req,res)=>{
     try {
    const type = req.query.type || 'image';
    const page = parseInt(req.query.page || '1', 10);//prevent sql injection
    const limit = parseInt(req.query.limit || '10', 10);
    const offset = (page - 1) * limit;

    // Build the query string safely
    const sql = `SELECT * FROM media WHERE file_type = ? LIMIT ${limit} OFFSET ${offset}`;
    const [rows] = await db.execute(sql, [type]);

    res.json({ page, limit, results: rows });
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};

