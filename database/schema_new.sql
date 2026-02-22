-- ============================================================
-- LIBRARY MANAGEMENT SYSTEM - DATABASE SETUP SCRIPT 
-- ============================================================

CREATE DATABASE library_management;
USE library_management;

-- ============================================================
-- Users Table
-- ============================================================
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'user') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Books Table 
-- ============================================================
CREATE TABLE books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT,
  total_copies INT NOT NULL DEFAULT 1,
  available_copies INT NOT NULL DEFAULT 1,
  book_cover_image VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_title (title),
  INDEX idx_author (author),
  INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Issued Books Table
-- ============================================================
CREATE TABLE issued_books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_date DATE,
  book_condition ENUM('good', 'damaged', 'pending') DEFAULT 'pending',
  late_fine DECIMAL(10, 2) DEFAULT 0,
  damage_fine DECIMAL(10, 2) DEFAULT 0,
  total_fine DECIMAL(10, 2) DEFAULT 0,
  status ENUM('issued', 'returned', 'overdue') DEFAULT 'issued',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_book_id (book_id),
  INDEX idx_status (status),
  INDEX idx_issue_date (issue_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Create Admin User (Password: Admin@123)
-- ============================================================
INSERT INTO users (name, email, password, role) 
VALUES ('Admin', 'admin@library.com', '$2b$10$iXFCaPcE3mmiqoP4tHjWWeQ5kf.60WEXPAnFcAVckXEkPiJShhKxS', 'admin')
ON DUPLICATE KEY UPDATE email=email;

-- ============================================================
-- Sample Books Data (WITH COVER IMAGES)
-- Note: Place corresponding image files in /public/book-images/ folder
-- ============================================================
INSERT INTO books (title, author, category, description, total_copies, available_copies, book_cover_image) VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', 'Fiction', 'A classic American novel set in the Jazz Age', 5, 5, 'the-great-gatsby.jpg'),
('To Kill a Mockingbird', 'Harper Lee', 'Fiction', 'A gripping tale of racial injustice and childhood innocence', 4, 4, 'to-kill-a-mockingbird.jpg'),
('1984', 'George Orwell', 'Fiction', 'A dystopian novel about totalitarianism', 6, 6, '1984.jpg'),
('Pride and Prejudice', 'Jane Austen', 'Romance', 'A romantic novel of manners', 3, 3, 'pride-and-prejudice.jpg'),
('The Catcher in the Rye', 'J.D. Salinger', 'Fiction', 'A story about teenage alienation', 4, 4, 'the-catcher-in-the-rye.jpg'),
('Sapiens', 'Yuval Noah Harari', 'Non-Fiction', 'A brief history of humankind', 5, 5, 'sapiens.jpg'),
('Thinking, Fast and Slow', 'Daniel Kahneman', 'Self-Help', 'Explore the two systems of human thought', 3, 3, 'thinking-fast-and-slow.jpg'),
('The Lean Startup', 'Eric Ries', 'Business', 'Build better products through lean methodology', 4, 4, 'the-lean-startup.jpg'),
('Atomic Habits', 'James Clear', 'Self-Help', 'Transform your life with tiny changes', 5, 5, 'atomic-habits.jpg'),
('Educated', 'Tara Westover', 'Biography', 'A memoir of a woman educated herself', 4, 4, 'educated.jpg');

-- ============================================================
-- Verify Data
-- ============================================================
SELECT 'Users Table' as status;
SELECT COUNT(*) as user_count FROM users;

SELECT 'Books Table' as status;
SELECT COUNT(*) as book_count FROM books;

SELECT 'Database Ready' as message;
