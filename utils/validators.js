// utils/validators.js
function checkFileType(mime, type) {
  if (type === 'image') return mime.startsWith('image/');
  if (type === 'video') return mime.startsWith('video/');

  if (type === 'document') {
    // Common/allowed document MIME types
    const documentTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'text/html',   // HTML files
      'text/css',    // CSS files
      'application/xhtml+xml'
    ];
    // Allow any 'text/*' except some binary text-like types if you want stricter rules:
    if (mime.startsWith('text/')) return true;
    return documentTypes.includes(mime);
  }

  return false;
}

module.exports = { checkFileType };
