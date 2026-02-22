// ============================================================
// User Routes
// ============================================================
// Routes for user operations: browse books, borrow books, view borrowed books, view fines.

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, verifyUser } = require('../middleware/auth');

// All user routes require authentication and user role
router.use(verifyToken, verifyUser);

// Book browsing and borrowing
router.get('/books/available', userController.getAvailableBooks);
router.post('/books/borrow', userController.borrowBook);

// User's borrowed books
router.get('/borrowed-books', userController.getBorrowedBooks);

// Fine details
router.get('/fines', userController.getFineDetails);

// Dashboard data
router.get('/dashboard', userController.getDashboardData);

module.exports = router;
