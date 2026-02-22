// ============================================================
// Book Model
// ============================================================
// Handles all database operations related to books.
// Includes queries for book management, searching, and inventory.

const pool = require('../config/database');

/**
 * Get all books with optional search
 * @param {String} search - Search keyword for title/author/category
 * @param {Number} limit - Number of records per page
 * @param {Number} offset - Number of records to skip
 * @returns {Promise<Array>} Array of books
 */
const getAll = async (search = '', limit = 10, offset = 0) => {
  try {
    let query = 'SELECT * FROM books';
    let params = [];

    if (search && search.trim().length > 0) {
      query += ' WHERE title LIKE ? OR author LIKE ? OR category LIKE ?';
      const searchTerm = `%${search}%`;
      params = [searchTerm, searchTerm, searchTerm];
    }

    query += ' ORDER BY title ASC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await pool.query(query, params);
    return rows;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Get book count
 * @param {String} search - Search keyword
 * @returns {Promise<Number>} Total book count
 */
const getBookCount = async (search = '') => {
  try {
    let query = 'SELECT COUNT(*) as count FROM books';
    let params = [];

    if (search && search.trim().length > 0) {
      query += ' WHERE title LIKE ? OR author LIKE ? OR category LIKE ?';
      const searchTerm = `%${search}%`;
      params = [searchTerm, searchTerm, searchTerm];
    }

    const [rows] = await pool.query(query, params);
    return rows[0].count;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Get book by id
 * @param {Number} id - Book id
 * @returns {Promise<Object>} Book object
 */
const getById = async (id) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM books WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Create new book
 * @param {Object} bookData - Book data object
 * @returns {Promise<Number>} Book id
 */
const create = async (bookData) => {
  try {
    const [result] = await pool.query(
      'INSERT INTO books (title, author, category, total_copies, available_copies, book_cover_image, description) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        bookData.title,
        bookData.author,
        bookData.category,
        bookData.total_copies,
        bookData.available_copies,
        bookData.book_cover_image || null,
        bookData.description || null
      ]
    );
    return result.insertId;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Update book
 * @param {Number} id - Book id
 * @param {Object} bookData - Book data to update
 * @returns {Promise<Boolean>} Success status
 */
const update = async (id, bookData) => {
  try {
    let query = 'UPDATE books SET title = ?, author = ?, category = ?, total_copies = ?, available_copies = ?';
    let params = [
      bookData.title,
      bookData.author,
      bookData.category,
      bookData.total_copies,
      bookData.available_copies
    ];

    // Include book_cover_image if provided
    if (bookData.book_cover_image !== undefined) {
      query += ', book_cover_image = ?';
      params.push(bookData.book_cover_image);
    }

    // Include description if provided
    if (bookData.description !== undefined) {
      query += ', description = ?';
      params.push(bookData.description);
    }

    query += ' WHERE id = ?';
    params.push(id);

    const [result] = await pool.query(query, params);
    return result.affectedRows > 0;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Delete book
 * @param {Number} id - Book id
 * @returns {Promise<Boolean>} Success status
 */
const deleteBook = async (id) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM books WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Get available books only
 * @returns {Promise<Array>} Array of available books
 */
const getAvailableBooks = async () => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM books WHERE available_copies > 0 ORDER BY title ASC'
    );
    return rows;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Reduce available copies (when book is borrowed)
 * @param {Number} bookId - Book id
 * @param {Number} quantity - Quantity to reduce
 * @returns {Promise<Boolean>} Success status
 */
const reduceAvailableCopies = async (bookId, quantity = 1) => {
  try {
    const [result] = await pool.query(
      'UPDATE books SET available_copies = available_copies - ? WHERE id = ? AND available_copies >= ?',
      [quantity, bookId, quantity]
    );
    return result.affectedRows > 0;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Increase available copies (when book is returned)
 * @param {Number} bookId - Book id
 * @param {Number} quantity - Quantity to increase
 * @returns {Promise<Boolean>} Success status
 */
const increaseAvailableCopies = async (bookId, quantity = 1) => {
  try {
    const [result] = await pool.query(
      'UPDATE books SET available_copies = available_copies + ? WHERE id = ?',
      [quantity, bookId]
    );
    return result.affectedRows > 0;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

module.exports = {
  getAll,
  getBookCount,
  getById,
  create,
  update,
  deleteBook,
  getAvailableBooks,
  reduceAvailableCopies,
  increaseAvailableCopies
};
