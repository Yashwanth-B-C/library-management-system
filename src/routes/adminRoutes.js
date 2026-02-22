// ============================================================
// Admin Routes
// ============================================================
// Routes for admin operations: book management, issued books management.

const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');
const { validateBook } = require('../middleware/validation');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/book-images/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// All admin routes require authentication and admin role
router.use(verifyToken, verifyAdmin);

// Book management routes
router.get('/books', adminController.getBooks);
router.post('/books', upload.single('book_cover_image'), validateBook, adminController.createBook);
router.put('/books/:id', upload.single('book_cover_image'), validateBook, adminController.updateBook);
router.delete('/books/:id', adminController.deleteBook);

// Issued books management routes
router.get('/issued-books', adminController.getIssuedBooks);
router.put('/issued-books/:id/return', adminController.returnBook);

// Dashboard statistics
router.get('/dashboard', adminController.getDashboardStats);

module.exports = router;
