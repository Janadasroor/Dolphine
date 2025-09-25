const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { checkFileType } = require('./validators');
const { StorageError } = require('./errors');
const db =require('../config/mysql_config');

const uploadFolder = path.join(__dirname, '../uploads');

if (!fs.existsSync(uploadFolder)) fs.mkdirSync(uploadFolder, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadFolder),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});

const upload = multer({ storage });

async function uploadFile(req, type) {
  return new Promise((resolve, reject) => {

    const singleUpload = upload.single(type);
    singleUpload(req, null, (err) => {
        console.log( req.file.size);
      if (err) return reject(err);
      if (!req.file) return reject(new StorageError('No file uploaded'));
      // Check file type
      if (!checkFileType(req.file.mimetype, type)) {
       
        return reject(new StorageError('Invalid file type'));
      }
      resolve(req.file);
    });
  });
}

async function moveFile(oldPath, newPath) {
  const folder = path.dirname(newPath);
  await fs.promises.mkdir(folder, { recursive: true });
  console.log(oldPath);
  return fs.promises.rename(oldPath, newPath);
}

async function deleteFile(filePath) {
  if (fs.existsSync(filePath)) {
    return fs.promises.unlink(filePath);
  }
}

function getFileURL(filename, type) {
  return `/${type}s/${filename}`; // e.g., /images/xxx.png
}


async function setMetadata(file, filePath,res) {
  const file_name = file.filename;           // stored filename
  const orginal_name = file.originalname;    // original filename
  const file_size = file.size;
  let file_type = file.mimetype;

  if (file_type.startsWith("image/")) file_type = "image";
  if (file_type.startsWith("video/")) file_type = "video";

  // Build the FINAL file path (relative is best):
  // e.g. public/videos/filename.mp4
  const relativePath = filePath

  // Insert into DB using parameterized query
  const sql = `
    INSERT INTO media 
    (file_name, orginal_name, file_size, file_path, file_type) 
    VALUES (?, ?, ?, ?, ?)
  `;
  const [rows] = await db.execute(sql, [file_name, orginal_name, file_size, relativePath, file_type]);
  
  const mediaId = rows.insertId;
  res.json({ message: 'Uploaded', mediaId: mediaId });
  console.log('Metadata saved:', { file_name, orginal_name, file_size, relativePath, file_type });
}

async function deleteFileFromDB(id){
 const [rows] = await db.execute('DELETE FROM media WHERE id = ?', [id]);
 if (rows.affectedRows === 0) return res.status(404).send('File not found');
 
}
module.exports = {
  uploadFile,
  moveFile,
  deleteFile,
  deleteFileFromDB,
  getFileURL,
  setMetadata
};
