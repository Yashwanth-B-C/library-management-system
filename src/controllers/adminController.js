// ============================================================
// Admin Controller
// ============================================================
// Handles admin-specific operations: book management, issued books management, fine calculations.

const Book = require('../models/Book');
const IssuedBook = require('../models/IssuedBook');
const User = require('../models/User');
const emailService = require('../config/email');

/**
 * Get all books with pagination
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getBooks = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 10;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';

    const books = await Book.getAll(search, limit, offset);
    const totalBooks = await Book.getBookCount(search);
    const totalPages = Math.ceil(totalBooks / limit);

    res.json({
      success: true,
      data: books,
      pagination: {
        current_page: page,
        total_pages: totalPages,
        total_books: totalBooks,
        books_per_page: limit
      }
    });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while fetching books'
    });
  }
};

/**
 * Create new book
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const createBook = async (req, res) => {
  try {
    const { title, author, category, total_copies, available_copies, description } = req.body;

    // Handle book cover image if uploaded
    let bookCoverImage = null;
    if (req.file) {
      // Store just the filename from the uploaded file
      bookCoverImage = req.file.filename;
    }

    const bookId = await Book.create({
      title,
      author,
      category,
      total_copies,
      available_copies,
      description: description || null,
      book_cover_image: bookCoverImage
    });

    res.status(201).json({
      success: true,
      message: 'Book added successfully',
      data: {
        id: bookId,
        title,
        author,
        category,
        total_copies,
        available_copies,
        description: description || null,
        book_cover_image: bookCoverImage
      }
    });
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while adding the book'
    });
  }
};

/**
 * Update book
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, category, total_copies, available_copies, description } = req.body;

    // Check if book exists
    const book = await Book.getById(id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    const updateData = {
      title,
      author,
      category,
      total_copies,
      available_copies,
      description: description || null
    };

    // Handle image upload if provided
    if (req.file) {
      updateData.book_cover_image = req.file.filename;
    }

    const success = await Book.update(id, updateData);

    if (!success) {
      return res.status(400).json({
        success: false,
        message: 'Failed to update book'
      });
    }

    res.json({
      success: true,
      message: 'Book updated successfully'
    });
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while updating the book'
    });
  }
};

/**
 * Delete book
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if book exists
    const book = await Book.getById(id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    const success = await Book.deleteBook(id);
    if (!success) {
      return res.status(400).json({
        success: false,
        message: 'Failed to delete book'
      });
    }

    res.json({
      success: true,
      message: 'Book deleted successfully'
    });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while deleting the book'
    });
  }
};

/**
 * Get all issued books
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getIssuedBooks = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 10;
    const offset = (page - 1) * limit;
    const status = req.query.status || '';

    const issuedBooks = await IssuedBook.getAllIssuedBooks(status, limit, offset);
    const totalIssued = await IssuedBook.getIssuedBooksCount(status);
    const totalPages = Math.ceil(totalIssued / limit);

    res.json({
      success: true,
      data: issuedBooks,
      pagination: {
        current_page: page,
        total_pages: totalPages,
        total_issued: totalIssued,
        books_per_page: limit
      }
    });
  } catch (error) {
    console.error('Get issued books error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while fetching issued books'
    });
  }
};

/**
 * Return book and calculate fines
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const returnBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { return_date, book_condition } = req.body;

    // Get issued book details
    const issuedBook = await IssuedBook.getById(id);
    if (!issuedBook) {
      return res.status(404).json({
        success: false,
        message: 'Issued book record not found'
      });
    }

    if (issuedBook.status !== 'issued') {
      return res.status(400).json({
        success: false,
        message: 'This book has already been returned'
      });
    }

    // Calculate late fine
    const returnDateObj = new Date(return_date);
    const dueDate = new Date(issuedBook.due_date);
    const daysLate = Math.max(0, Math.floor((returnDateObj - dueDate) / (1000 * 60 * 60 * 24)));
    const lateFine = daysLate * 10; // 10 per day

    // Calculate damage fine
    const damageFine = book_condition === 'damaged' ? 100 : 0;

    // Update issued book record
    const success = await IssuedBook.returnBook(id, return_date, book_condition, lateFine, damageFine);
    if (!success) {
      return res.status(400).json({
        success: false,
        message: 'Failed to return book'
      });
    }

    // Increase available copies of the book
    await Book.increaseAvailableCopies(issuedBook.book_id, 1);

    // Send email notification if there's a fine
    const totalFine = lateFine + damageFine;
    if (totalFine > 0) {
      await emailService.sendFineNotification(
        issuedBook.email,
        issuedBook.name,
        issuedBook.title,
        lateFine,
        damageFine,
        totalFine
      );
    }

    // Send return confirmation email
    await emailService.sendBookReturnConfirmation(
      issuedBook.email,
      issuedBook.name,
      issuedBook.title,
      totalFine
    );

    res.json({
      success: true,
      message: 'Book returned successfully',
      data: {
        book_title: issuedBook.title,
        return_date: return_date,
        book_condition: book_condition,
        late_fine: lateFine,
        damage_fine: damageFine,
        total_fine: totalFine
      }
    });
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while returning the book'
    });
  }
};

/**
 * Get dashboard statistics for admin
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getDashboardStats = async (req, res) => {
  try {
    const totalBooks = await Book.getBookCount();
    const totalUsers = await User.getUserCount();
    const issuedBooksCount = await IssuedBook.getIssuedBooksCount('issued');
    const overdueBooks = await IssuedBook.getOverdueBooks();

    res.json({
      success: true,
      data: {
        total_books: totalBooks,
        total_users: totalUsers,
        issued_books: issuedBooksCount,
        overdue_books: overdueBooks.length,
        overdue_details: overdueBooks
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while fetching dashboard statistics'
    });
  }
};

module.exports = {
  getBooks,
  createBook,
  updateBook,
  deleteBook,
  getIssuedBooks,
  returnBook,
  getDashboardStats
};
