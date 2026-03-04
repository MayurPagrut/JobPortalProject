import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = path.join(__dirname, '..');

// Ensure upload directories exist
const uploadDirs = [
  path.join(rootDir, 'uploads', 'resumes'),
  path.join(rootDir, 'uploads', 'profiles'),
  path.join(rootDir, 'uploads', 'companies')
];
uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = path.join(rootDir, 'uploads');
    
    if (file.fieldname === 'resume') {
      uploadPath = path.join(uploadPath, 'resumes');
    } else if (file.fieldname === 'profile_image') {
      uploadPath = path.join(uploadPath, 'profiles');
    } else if (file.fieldname === 'company_logo') {
      uploadPath = path.join(uploadPath, 'companies');
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'resume') {
    // Accept resumes in PDF, DOC, DOCX format
    const allowedExtensions = /\.(pdf|doc|docx)$/i;
    const allowedMimeTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    const extValid = allowedExtensions.test(path.extname(file.originalname));
    const mimeValid = allowedMimeTypes.includes(file.mimetype);
    
    if (extValid && mimeValid) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed for resumes'));
    }
  } else if (file.fieldname === 'profile_image' || file.fieldname === 'company_logo') {
    // Accept images
    const allowedExtensions = /\.(jpeg|jpg|png|gif)$/i;
    const allowedMimeTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif'
    ];
    const extValid = allowedExtensions.test(path.extname(file.originalname));
    const mimeValid = allowedMimeTypes.includes(file.mimetype);
    
    if (extValid && mimeValid) {
      return cb(null, true);
    } else {
      cb(new Error('Only JPEG, JPG, PNG, and GIF files are allowed for images'));
    }
  } else {
    cb(new Error('Unexpected field'));
  }
};

// Create multer upload instance
export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// Upload single file
export const uploadSingle = (fieldName) => {
  return upload.single(fieldName);
};

// Upload multiple files
export const uploadMultiple = (fieldName, maxCount = 5) => {
  return upload.array(fieldName, maxCount);
};

// Upload fields
export const uploadFields = (fields) => {
  return upload.fields(fields);
};
