// ============================================================
// User Model
// ============================================================
// Handles all database operations related to users.
// Includes queries for authentication, user management, and profile.

const pool = require('../config/database');

/**
 * Find user by email
 * @param {String} email - User email
 * @returns {Promise<Object>} User object or null
 */
const findByEmail = async (email) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows.length > 0 ? rows[0] : null;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Find user by id
 * @param {Number} id - User id
 * @returns {Promise<Object>} User object or null
 */
const findById = async (id) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Create new user
 * @param {String} name - User name
 * @param {String} email - User email
 * @param {String} hashedPassword - Hashed password
 * @returns {Promise<Number>} User id
 */
const create = async (name, email, hashedPassword) => {
  try {
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'user']
    );
    return result.insertId;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Get all users with pagination
 * @param {Number} limit - Number of records per page
 * @param {Number} offset - Number of records to skip
 * @returns {Promise<Array>} Array of users
 */
const getAllUsers = async (limit = 10, offset = 0) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    return rows;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Get total count of users
 * @returns {Promise<Number>} Total user count
 */
const getUserCount = async () => {
  try {
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM users');
    return rows[0].count;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Update user
 * @param {Number} id - User id
 * @param {Object} data - Data to update
 * @returns {Promise<Boolean>} Success status
 */
const update = async (id, data) => {
  try {
    const [result] = await pool.query(
      'UPDATE users SET name = ?, email = ? WHERE id = ?',
      [data.name, data.email, id]
    );
    return result.affectedRows > 0;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

/**
 * Delete user
 * @param {Number} id - User id
 * @returns {Promise<Boolean>} Success status
 */
const deleteUser = async (id) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM users WHERE id = ? AND role != ?',
      [id, 'admin']
    );
    return result.affectedRows > 0;
  } catch (error) {
    throw new Error(`Database error: ${error.message}`);
  }
};

module.exports = {
  findByEmail,
  findById,
  create,
  getAllUsers,
  getUserCount,
  update,
  deleteUser
};
