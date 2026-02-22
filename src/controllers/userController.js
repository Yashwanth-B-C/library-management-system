// ============================================================
// User Controller
// ============================================================
// Handles user-specific operations: browse books, borrow books, view borrowed books, view fines.

const Book = require('../models/Book');
const IssuedBook = require('../models/IssuedBook');
const emailService = require('../config/email');

/**
 * Get all available books for users
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getAvailableBooks = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 10;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';

    const books = await Book.getAll(search, limit, offset);
    const totalBooks = await Book.getBookCount(search);
    const totalPages = Math.ceil(totalBooks / limit);

    // Filter only available books
    const availableBooks = books.filter(book => book.available_copies > 0);

    res.json({
      success: true,
      data: availableBooks,
      pagination: {
        current_page: page,
        total_pages: totalPages,
        total_books: totalBooks,
        available_books: availableBooks.length,
        books_per_page: limit
      }
    });
  } catch (error) {
    console.error('Get available books error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while fetching books'
    });
  }
};

/**
 * Borrow a book
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const borrowBook = async (req, res) => {
  try {
    const { book_id } = req.body;
    const userId = req.user.id;

    // Check if book exists
    const book = await Book.getById(book_id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Check if book is available
    if (book.available_copies <= 0) {
      return res.status(400).json({
        success: false,
        message: 'This book is currently not available'
      });
    }

    // Check if user already has this book borrowed
    const alreadyBorrowed = await IssuedBook.isBookAlreadyBorrowed(userId, book_id);
    if (alreadyBorrowed) {
      return res.status(400).json({
        success: false,
        message: 'You have already borrowed this book. Please return it first.'
      });
    }

    // Calculate issue and due dates
    const issueDate = new Date().toISOString().split('T')[0];
    const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // 14 days

    // Issue the book
    const issuedBookId = await IssuedBook.issueBook(userId, book_id, issueDate, dueDate);

    // Reduce available copies
    await Book.reduceAvailableCopies(book_id, 1);

    // Get user details for email (use safe fallback for name)
    const userEmail = req.user?.email;
    const userName = req.user?.name || (userEmail ? userEmail.split('@')[0] : 'Reader');
    // Send confirmation email (don't fail if email fails)
    try {
      await emailService.sendBookIssueConfirmation(userEmail, userName, book.title, issueDate, dueDate);
    } catch (emailError) {
      console.error('Email sending failed (continuing anyway):', emailError.message);
    }

    res.status(201).json({
      success: true,
      message: 'Book borrowed successfully',
      data: {
        issued_book_id: issuedBookId,
        book_title: book.title,
        issue_date: issueDate,
        due_date: dueDate,
        slogan: 'A book today, knowledge forever'
      }
    });
  } catch (error) {
    console.error('Borrow book error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while borrowing the book'
    });
  }
};

/**
 * Get user's borrowed books
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getBorrowedBooks = async (req, res) => {
  try {
    const userId = req.user.id;
    const borrowedBooks = await IssuedBook.getUserIssuedBooks(userId);

    res.json({
      success: true,
      data: borrowedBooks,
      total_borrowed: borrowedBooks.length
    });
  } catch (error) {
    console.error('Get borrowed books error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while fetching borrowed books'
    });
  }
};

/**
 * Get user's fine details
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getFineDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    const fineDetails = await IssuedBook.getUserFineDetails(userId);

    res.json({
      success: true,
      data: {
        total_fine: fineDetails?.total_fine || 0,
        total_late_fine: fineDetails?.total_late_fine || 0,
        total_damage_fine: fineDetails?.total_damage_fine || 0,
        total_books_borrowed: fineDetails?.total_records || 0,
        books_returned: fineDetails?.returned_count || 0
      }
    });
  } catch (error) {
    console.error('Get fine details error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while fetching fine details'
    });
  }
};

/**
 * Get user dashboard data
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getDashboardData = async (req, res) => {
  try {
    const userId = req.user.id;

    const borrowedBooks = await IssuedBook.getUserIssuedBooks(userId);
    const fineDetails = await IssuedBook.getUserFineDetails(userId);
    const activeBorrows = borrowedBooks.filter(b => b.status === 'issued').length;

    res.json({
      success: true,
      data: {
        books_borrowed: borrowedBooks.length,
        active_borrows: activeBorrows,
        books_returned: borrowedBooks.filter(b => b.status === 'returned').length,
        total_fine: fineDetails?.total_fine || 0,
        borrowed_books_list: borrowedBooks
      }
    });
  } catch (error) {
    console.error('Get dashboard data error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while fetching dashboard data'
    });
  }
};

module.exports = {
  getAvailableBooks,
  borrowBook,
  getBorrowedBooks,
  getFineDetails,
  getDashboardData
};
