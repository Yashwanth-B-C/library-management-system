// ============================================================
// IssuedBook Model
// ============================================================
// Handles all database operations related to issued books.
// Includes queries for borrowing, returning, and fine calculations.

const pool = require('../config/database');

/**
 * Issue a new book to user
 * @param {Number} userId - User id
 * @param {Number} bookId - Book id
 * @param {String} issueDate - Issue date (YYYY-MM-DD)
 * @param {String} dueDate - Due date (YYYY-MM-DD)
 * @returns {Promise<Number>} Issued book record id
 */
const issueBook = async (userId, bookId, issueDate, dueDate) => {
  try {
    const [result] = await pool.query(
      'INSERT INTO issued_books (user_id, book_id, issue_date, due_date, status) VALUES (?, ?, ?, ?, ?)',
      [userId, bookId, issueDate, dueDate, 'issued']
    );
    return result.insertId;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Get issued books for a specific user
 * @param {Number} userId - User id
 * @returns {Promise<Array>} Array of issued books
 */
const getUserIssuedBooks = async (userId) => {
  try {
    const [rows] = await pool.query(
      `SELECT ib.id, ib.user_id, ib.book_id, ib.issue_date, ib.due_date, 
              ib.return_date, ib.book_condition, ib.late_fine, ib.damage_fine, 
              ib.total_fine, ib.status,
              b.title, b.author, b.category,
              u.name
       FROM issued_books ib
       JOIN books b ON ib.book_id = b.id
       JOIN users u ON ib.user_id = u.id
       WHERE ib.user_id = ?
       ORDER BY ib.created_at DESC`,
      [userId]
    );
    return rows;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Get all issued books (for admin)
 * @param {String} status - Filter by status (issued, returned, overdue)
 * @param {Number} limit - Number of records per page
 * @param {Number} offset - Number of records to skip
 * @returns {Promise<Array>} Array of issued books
 */
const getAllIssuedBooks = async (status = '', limit = 10, offset = 0) => {
  try {
    let query = `SELECT ib.id, ib.user_id, ib.book_id, ib.issue_date, ib.due_date, 
                        ib.return_date, ib.book_condition, ib.late_fine, ib.damage_fine, 
                        ib.total_fine, ib.status,
                        b.title, b.author, b.category,
                        u.name, u.email
                 FROM issued_books ib
                 JOIN books b ON ib.book_id = b.id
                 JOIN users u ON ib.user_id = u.id`;
    
    let params = [];
    if (status && status.trim().length > 0) {
      query += ' WHERE ib.status = ?';
      params.push(status);
    }

    query += ' ORDER BY ib.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await pool.query(query, params);
    return rows;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Get issued book by id
 * @param {Number} id - Issued book record id
 * @returns {Promise<Object>} Issued book record
 */
const getById = async (id) => {
  try {
    const [rows] = await pool.query(
      `SELECT ib.id, ib.user_id, ib.book_id, ib.issue_date, ib.due_date, 
              ib.return_date, ib.book_condition, ib.late_fine, ib.damage_fine, 
              ib.total_fine, ib.status,
              b.title, b.author,
              u.name, u.email
       FROM issued_books ib
       JOIN books b ON ib.book_id = b.id
       JOIN users u ON ib.user_id = u.id
       WHERE ib.id = ?`,
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Return book and set fines
 * @param {Number} id - Issued book record id
 * @param {String} returnDate - Return date (YYYY-MM-DD)
 * @param {String} bookCondition - Book condition (good/damaged)
 * @param {Number} lateFine - Late fine amount
 * @param {Number} damageFine - Damage fine amount
 * @returns {Promise<Boolean>} Success status
 */
const returnBook = async (id, returnDate, bookCondition, lateFine, damageFine) => {
  try {
    const totalFine = lateFine + damageFine;
    const newStatus = lateFine > 0 || damageFine > 0 ? 'returned' : 'returned';

    const [result] = await pool.query(
      `UPDATE issued_books 
       SET return_date = ?, book_condition = ?, late_fine = ?, 
           damage_fine = ?, total_fine = ?, status = ?
       WHERE id = ?`,
      [returnDate, bookCondition, lateFine, damageFine, totalFine, newStatus, id]
    );

    return result.affectedRows > 0;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Get count of issued books
 * @param {String} status - Filter by status
 * @returns {Promise<Number>} Count of issued books
 */
const getIssuedBooksCount = async (status = '') => {
  try {
    let query = 'SELECT COUNT(*) as count FROM issued_books';
    let params = [];

    if (status && status.trim().length > 0) {
      query += ' WHERE status = ?';
      params.push(status);
    }

    const [rows] = await pool.query(query, params);
    return rows[0].count;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Get user's fine details
 * @param {Number} userId - User id
 * @returns {Promise<Object>} Fine details
 */
const getUserFineDetails = async (userId) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
        SUM(total_fine) as total_fine,
        SUM(late_fine) as total_late_fine,
        SUM(damage_fine) as total_damage_fine,
        COUNT(*) as total_records,
        SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) as returned_count
       FROM issued_books
       WHERE user_id = ?`,
      [userId]
    );
    return rows.length > 0 ? rows[0] : null;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Get overdue books
 * @returns {Promise<Array>} Array of overdue books
 */
const getOverdueBooks = async () => {
  try {
    const [rows] = await pool.query(
      `SELECT ib.id, ib.user_id, ib.book_id, ib.issue_date, ib.due_date, 
              ib.return_date, ib.status,
              b.title,
              u.name, u.email,
              DATEDIFF(CURDATE(), ib.due_date) as days_overdue
       FROM issued_books ib
       JOIN books b ON ib.book_id = b.id
       JOIN users u ON ib.user_id = u.id
       WHERE ib.status = 'issued' AND CURDATE() > ib.due_date
       ORDER BY ib.due_date ASC`
    );
    return rows;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Check if user already has this book borrowed (not returned)
 * @param {Number} userId - User id
 * @param {Number} bookId - Book id
 * @returns {Promise<Boolean>} True if book is already borrowed
 */
const isBookAlreadyBorrowed = async (userId, bookId) => {
  try {
    const [rows] = await pool.query(
      'SELECT id FROM issued_books WHERE user_id = ? AND book_id = ? AND status = ?',
      [userId, bookId, 'issued']
    );
    return rows.length > 0;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

module.exports = {
  issueBook,
  getUserIssuedBooks,
  getAllIssuedBooks,
  getById,
  returnBook,
  getIssuedBooksCount,
  getUserFineDetails,
  getOverdueBooks,
  isBookAlreadyBorrowed
};
