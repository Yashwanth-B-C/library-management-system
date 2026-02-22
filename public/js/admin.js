// ============================================================
// Admin Dashboard JavaScript
// ============================================================
// Handles admin dashboard functionality: manage books, handle issued books, calculate fines

const API_BASE_URL = 'http://localhost:3000/api';
let bookPage = 1;
let issuedBooksPage = 1;
let editingBookId = null;
let returningIssueId = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadDashboardStats();
    loadBooks();
    loadIssuedBooks();
    setReturnDate();
});

/**
 * Check authentication
 */
function checkAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token || !user) {
        window.location.href = '/login.html';
        return;
    }

    const userData = JSON.parse(user);
    if (userData.role !== 'admin') {
        window.location.href = '/';
    }
}

/**
 * Load dashboard statistics
 */
async function loadDashboardStats() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            const stats = data.data;
            document.getElementById('totalBooks').textContent = stats.total_books;
            document.getElementById('totalUsers').textContent = stats.total_users;
            document.getElementById('issuedBooks').textContent = stats.issued_books;
            document.getElementById('overdueBooks').textContent = stats.overdue_books;
            
            displayOverdueBooks(stats.overdue_details);
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

/**
 * Display overdue books details
 */
function displayOverdueBooks(overdueBooks) {
    const container = document.getElementById('overdueDetails');
    
    if (overdueBooks.length === 0) {
        container.innerHTML = '<p class="text-muted">No overdue books.</p>';
        return;
    }

    const tableHTML = `
        <table class="table table-sm">
            <thead class="table-light">
                <tr>
                    <th>User</th>
                    <th>Book</th>
                    <th>Due Date</th>
                    <th>Days Overdue</th>
                </tr>
            </thead>
            <tbody>
                ${overdueBooks.map(book => `
                    <tr>
                        <td>${book.name}</td>
                        <td>${book.title}</td>
                        <td>${formatDate(book.due_date)}</td>
                        <td><span class="badge bg-danger">${book.days_overdue} days</span></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    container.innerHTML = tableHTML;
}

/**
 * Load and display all books
 */
async function loadBooks() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/admin/books?page=${bookPage}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            displayBooksTable(data.data);
        }
    } catch (error) {
        console.error('Error loading books:', error);
        document.getElementById('booksAdminContainer').innerHTML = '<p class="text-danger">Error loading books</p>';
    }
}

/**
 * Display books in table format
 */
function displayBooksTable(books) {
    const container = document.getElementById('booksAdminContainer');
    
    if (books.length === 0) {
        container.innerHTML = '<p class="text-muted">No books found</p>';
        return;
    }

    const tableHTML = `
        <table class="table table-hover">
            <thead class="table-light">
                <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th>Total Copies</th>
                    <th>Available</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${books.map(book => `
                    <tr>
                        <td>${book.title}</td>
                        <td>${book.author}</td>
                        <td>${book.category}</td>
                        <td>${book.total_copies}</td>
                        <td>
                            <span class="badge bg-success">${book.available_copies}</span>
                        </td>
                        <td>
                            <button class="btn btn-sm btn-primary" onclick="showEditBookModal(${book.id})">Edit</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteBook(${book.id})">Delete</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    container.innerHTML = tableHTML;
}

/**
 * Search books (admin view)
 */
async function searchBooksAdmin() {
    const searchTerm = document.getElementById('searchBookAdmin').value;
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/admin/books?search=${encodeURIComponent(searchTerm)}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        if (data.success) {
            displayBooksTable(data.data);
        }
    } catch (error) {
        console.error('Search error:', error);
    }
}

/**
 * Add new book with image
 */
async function addNewBook() {
    const title = document.getElementById('bookTitle').value.trim();
    const author = document.getElementById('bookAuthor').value.trim();
    const category = document.getElementById('bookCategory').value.trim();
    const description = document.getElementById('bookDescription').value.trim();
    const total_copies = parseInt(document.getElementById('bookTotalCopies').value);
    const available_copies = parseInt(document.getElementById('bookAvailableCopies').value);
    const bookCoverImageInput = document.getElementById('bookCoverImage');

    try {
        const token = localStorage.getItem('token');

        // Create FormData to handle file upload
        const formData = new FormData();
        formData.append('title', title);
        formData.append('author', author);
        formData.append('category', category);
        formData.append('description', description);
        formData.append('total_copies', total_copies);
        formData.append('available_copies', available_copies);
        
        // Append file if selected
        if (bookCoverImageInput.files.length > 0) {
            formData.append('book_cover_image', bookCoverImageInput.files[0]);
        }

        const response = await fetch(`${API_BASE_URL}/admin/books`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
                // Note: Don't set Content-Type header when using FormData
            },
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            alert('Book added successfully');
            bootstrap.Modal.getInstance(document.getElementById('addBookModal')).hide();
            document.getElementById('addBookForm').reset();
            loadBooks();
            loadDashboardStats();
        } else {
            alert(data.message || 'Error adding book');
            if (data.errors) {
                data.errors.forEach(error => alert(error));
            }
        }
    } catch (error) {
        console.error('Add book error:', error);
        alert('An error occurred while adding the book');
    }
}

/**
 * Preview book image
 */
document.addEventListener('DOMContentLoaded', () => {
    const bookImageInput = document.getElementById('bookImage');
    if (bookImageInput) {
        bookImageInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            const previewContainer = document.getElementById('imagePreview');
            
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    previewContainer.innerHTML = `<img src="${event.target.result}" style="max-width: 100px; max-height: 150px; border-radius: 5px;" alt="Preview">`;
                };
                reader.readAsDataURL(file);
            } else {
                previewContainer.innerHTML = '';
            }
        });
    }
});

/**
 * Show edit book modal
 */
async function showEditBookModal(bookId) {
    editingBookId = bookId;
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/admin/books?page=1`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        
        // Find the book with the given ID
        let allBooks = data.data;
        // If not found, we need to search for it
        const book = allBooks.find(b => b.id === bookId);
        
        if (book) {
            document.getElementById('editBookId').value = book.id;
            document.getElementById('editBookTitle').value = book.title;
            document.getElementById('editBookAuthor').value = book.author;
            document.getElementById('editBookCategory').value = book.category;
            document.getElementById('editBookDescription').value = book.description || '';
            document.getElementById('editBookTotalCopies').value = book.total_copies;
            document.getElementById('editBookAvailableCopies').value = book.available_copies;
            
            new bootstrap.Modal(document.getElementById('editBookModal')).show();
        }
    } catch (error) {
        console.error('Error loading book:', error);
        alert('Error loading book details');
    }
}

/**
 * Update book
 */
async function updateBook() {
    const bookId = document.getElementById('editBookId').value;
    const title = document.getElementById('editBookTitle').value.trim();
    const author = document.getElementById('editBookAuthor').value.trim();
    const category = document.getElementById('editBookCategory').value.trim();
    const description = document.getElementById('editBookDescription').value.trim();
    const total_copies = parseInt(document.getElementById('editBookTotalCopies').value);
    const available_copies = parseInt(document.getElementById('editBookAvailableCopies').value);
    const bookCoverImageInput = document.getElementById('editBookCoverImage');

    try {
        const token = localStorage.getItem('token');

        // Create FormData to handle file upload
        const formData = new FormData();
        formData.append('title', title);
        formData.append('author', author);
        formData.append('category', category);
        formData.append('description', description);
        formData.append('total_copies', total_copies);
        formData.append('available_copies', available_copies);
        
        // Append file if selected
        if (bookCoverImageInput.files.length > 0) {
            formData.append('book_cover_image', bookCoverImageInput.files[0]);
        }

        const response = await fetch(`${API_BASE_URL}/admin/books/${bookId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
                // Note: Don't set Content-Type header when using FormData
            },
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            alert('Book updated successfully');
            bootstrap.Modal.getInstance(document.getElementById('editBookModal')).hide();
            loadBooks();
            loadDashboardStats();
        } else {
            alert(data.message || 'Error updating book');
        }
    } catch (error) {
        console.error('Update book error:', error);
        alert('An error occurred while updating the book');
    }
}

/**
 * Delete book
 */
async function deleteBook(bookId) {
    if (!confirm('Are you sure you want to delete this book?')) {
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/admin/books/${bookId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            alert('Book deleted successfully');
            loadBooks();
            loadDashboardStats();
        } else {
            alert(data.message || 'Error deleting book');
        }
    } catch (error) {
        console.error('Delete book error:', error);
        alert('An error occurred while deleting the book');
    }
}

/**
 * Load and display issued books
 */
async function loadIssuedBooks() {
    try {
        const token = localStorage.getItem('token');
        const status = document.getElementById('statusFilter').value;
        const url = status 
            ? `${API_BASE_URL}/admin/issued-books?status=${status}&page=${issuedBooksPage}`
            : `${API_BASE_URL}/admin/issued-books?page=${issuedBooksPage}`;
        
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            displayIssuedBooksTable(data.data);
        }
    } catch (error) {
        console.error('Error loading issued books:', error);
        document.getElementById('issuedBooksContainer').innerHTML = '<p class="text-danger">Error loading issued books</p>';
    }
}

/**
 * Display issued books in table format
 */
function displayIssuedBooksTable(issuedBooks) {
    const container = document.getElementById('issuedBooksContainer');
    
    if (issuedBooks.length === 0) {
        container.innerHTML = '<p class="text-muted">No issued books found</p>';
        return;
    }

    const tableHTML = `
        <table class="table table-hover">
            <thead class="table-light">
                <tr>
                    <th>User</th>
                    <th>Book</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Fine</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${issuedBooks.map(book => `
                    <tr>
                        <td>${book.name}</td>
                        <td>${book.title}</td>
                        <td>${formatDate(book.issue_date)}</td>
                        <td>${formatDate(book.due_date)}</td>
                        <td>
                            <span class="status-badge status-${book.status}">
                                ${book.status.toUpperCase()}
                            </span>
                        </td>
                        <td>Rs. ${(parseFloat(book.total_fine) || 0).toFixed(2)}</td>
                        <td>
                            ${book.status === 'issued' 
                                ? `<button class="btn btn-sm btn-success" onclick="showReturnBookModal(${book.id})">Return</button>`
                                : '<span class="text-muted">-</span>'
                            }
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    container.innerHTML = tableHTML;
}

/**
 * Filter issued books by status
 */
function filterIssuedBooks() {
    issuedBooksPage = 1;
    loadIssuedBooks();
}

/**
 * Show return book modal
 */
function showReturnBookModal(issueId) {
    returningIssueId = issueId;
    setReturnDate();
    new bootstrap.Modal(document.getElementById('returnBookModal')).show();
}

/**
 * Confirm and process book return
 */
async function confirmReturn() {
    const return_date = document.getElementById('returnDate').value;
    const book_condition = document.getElementById('bookCondition').value;

    if (!return_date || !book_condition) {
        alert('Please fill in all fields');
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/admin/issued-books/${returningIssueId}/return`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                return_date,
                book_condition
            })
        });

        const data = await response.json();

        if (data.success) {
            alert(`Book returned successfully\nLate Fine: Rs. ${data.data.late_fine.toFixed(2)}\nDamage Fine: Rs. ${data.data.damage_fine.toFixed(2)}\nTotal Fine: Rs. ${data.data.total_fine.toFixed(2)}`);
            bootstrap.Modal.getInstance(document.getElementById('returnBookModal')).hide();
            loadIssuedBooks();
            loadDashboardStats();
        } else {
            alert(data.message || 'Error returning book');
        }
    } catch (error) {
        console.error('Return book error:', error);
        alert('An error occurred while returning the book');
    }
}

/**
 * Set return date to today
 */
function setReturnDate() {
    const today = new Date().toISOString().split('T')[0];
    const returnDateInput = document.getElementById('returnDate');
    if (returnDateInput) {
        returnDateInput.value = today;
    }
}

/**
 * Format date to readable format
 */
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-IN', options);
}

/**
 * Logout user
 */
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    }
}
