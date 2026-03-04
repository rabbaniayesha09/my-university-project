const multer = require('multer');
const path = require('path');

// Set storage engine
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // folder path
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // unique filename
    },
});

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        // Check file extension
        const allowedExtensions = /jpeg|jpg|png|pdf/;
        const ext = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
        
        // Check MIME type
        const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
        const isValidMime = allowedMimes.includes(file.mimetype);
        
        if (ext && isValidMime) {
            return cb(null, true);
        }
        cb(new Error('Invalid file type! Only JPEG, PNG images and PDF files are allowed.'));
    },
});

module.exports = upload;
