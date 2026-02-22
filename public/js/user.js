// ============================================================
// User Dashboard JavaScript
// ============================================================
// Handles user dashboard functionality: browse books, borrow, view borrowed books, view fines

const API_BASE_URL = 'http://localhost:3000/api';
let currentPage = 1;
let selectedBookId = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadUserName();
    loadDashboardData();
    loadAvailableBooks();
    loadBorrowedBooks();
    loadFineDetails();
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
    if (userData.role !== 'user') {
        window.location.href = '/';
    }
}

/**
 * Load and display user name
 */
function loadUserName() {
    const user = JSON.parse(localStorage.getItem('user'));
    document.getElementById('userName').textContent = user.name;
}

/**
 * Load dashboard overview data
 */
async function loadDashboardData() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/user/dashboard`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            const dashData = data.data;
            document.getElementById('totalBorrowed').textContent = dashData.books_borrowed;
            document.getElementById('activeBorrows').textContent = dashData.active_borrows;
            document.getElementById('booksReturned').textContent = dashData.books_returned;
            const totalFine = parseFloat(dashData.total_fine) || 0;
            document.getElementById('totalFine').textContent = `Rs. ${totalFine.toFixed(2)}`;
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

/**
 * Load and display available books
 */
async function loadAvailableBooks() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/user/books/available?page=${currentPage}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            displayBooks(data.data);
        }
    } catch (error) {
        console.error('Error loading books:', error);
        document.getElementById('booksContainer').innerHTML = '<p class="text-danger">Error loading books</p>';
    }
}

/**
 * Display books in grid layout
 */
function displayBooks(books) {
    const container = document.getElementById('booksContainer');
    
    if (books.length === 0) {
        container.innerHTML = '<p class="text-muted">No available books found</p>';
        return;
    }

    container.innerHTML = books.map(book => `
        <div class="col-md-4 mb-4">
            <div class="book-card">
                ${book.book_cover_image ? `<img src="/book-images/${book.book_cover_image}" alt="${book.title}" class="book-image" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">` : ''}<div class="book-image" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: ${book.book_cover_image ? 'none' : 'flex'}; align-items: center; justify-content: center; color: white; font-size: 3rem;"><i class="fas fa-book"></i></div>
                <h5>${book.title}</h5>
                <p><strong>Author:</strong> ${book.author}</p>
                <p><strong>Category:</strong> ${book.category}</p>
                ${book.description ? `<p><strong>Description:</strong> ${book.description}</p>` : ''}
                <p><strong>Available:</strong> ${book.available_copies}/${book.total_copies}</p>
                ${book.available_copies > 0 
                    ? `<button class="btn btn-primary custom btn-sm w-100" onclick="showBorrowModal(${book.id}, '${book.title.replace(/'/g, "\\'")}')"><i class="fas fa-book-reader"></i> Borrow</button>`
                    : `<button class="btn btn-secondary btn-sm w-100" disabled><i class="fas fa-ban"></i> Out of Stock</button>`
                }
            </div>
        </div>
    `).join('');
}

/**
 * Search books
 */
async function searchBooks() {
    const searchTerm = document.getElementById('searchBook').value;
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/user/books/available?search=${encodeURIComponent(searchTerm)}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        if (data.success) {
            displayBooks(data.data);
        }
    } catch (error) {
        console.error('Search error:', error);
    }
}

/**
 * Show borrow confirmation modal
 */
function showBorrowModal(bookId, bookTitle) {
    selectedBookId = bookId;
    document.getElementById('borrowBookTitle').textContent = `Book: ${bookTitle}`;
    new bootstrap.Modal(document.getElementById('borrowModal')).show();
}

/**
 * Confirm and process book borrowing
 */
async function confirmBorrow() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/user/books/borrow`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                book_id: selectedBookId
            })
        });

        const data = await response.json();

        if (data.success) {
            // Close borrow modal
            bootstrap.Modal.getInstance(document.getElementById('borrowModal')).hide();
            
            // Show success modal with slogan
            document.getElementById('sloganText').textContent = data.data.slogan;
            const successModal = new bootstrap.Modal(document.getElementById('borrowSuccessModal'));
            successModal.show();
            
            // Redirect after 3 seconds
            setTimeout(() => {
                successModal.hide();
                loadAvailableBooks();
                loadDashboardData();
                loadBorrowedBooks();
            }, 3000);
        } else {
            alert(data.message || 'Error borrowing book');
        }
    } catch (error) {
        console.error('Borrow error:', error);
        alert('An error occurred while borrowing the book');
    }
}

/**
 * Load and display user's borrowed books
 */
async function loadBorrowedBooks() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/user/borrowed-books`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            displayBorrowedBooks(data.data);
        }
    } catch (error) {
        console.error('Error loading borrowed books:', error);
    }
}

/**
 * Display borrowed books in table format
 */
function displayBorrowedBooks(books) {
    const container = document.getElementById('borrowedBooksContainer');
    
    if (books.length === 0) {
        container.innerHTML = '<p class="text-muted">You have not borrowed any books yet</p>';
        return;
    }

    const tableHTML = `
        <table class="table table-hover">
            <thead class="table-light">
                <tr>
                    <th>Book Title</th>
                    <th>Author</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Fine</th>
                </tr>
            </thead>
            <tbody>
                ${books.map(book => `
                    <tr>
                        <td>${book.title}</td>
                        <td>${book.author}</td>
                        <td>${formatDate(book.issue_date)}</td>
                        <td>${formatDate(book.due_date)}</td>
                        <td>
                            <span class="status-badge status-${book.status}">
                                ${book.status.toUpperCase()}
                            </span>
                        </td>
                        <td>Rs. ${(parseFloat(book.total_fine) || 0).toFixed(2)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    container.innerHTML = tableHTML;
}

/**
 * Load and display fine details
 */
async function loadFineDetails() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/user/borrowed-books`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            displayFineDetails(data.data);
        }
    } catch (error) {
        console.error('Error loading fine details:', error);
    }
}

/**
 * Display fine details in table form
 */
function displayFineDetails(books) {
    const tbody = document.getElementById('finesTableBody');
    const totalDueEl = document.getElementById('totalDue');
    const payAllBtn = document.getElementById('payAllBtn');

    if (!tbody) {
        console.warn('Fines table missing');
        return;
    }

    const fines = books.filter(b => (parseFloat(b.total_fine) || 0) > 0 || (b.status === 'issued' && (new Date() > new Date(b.due_date))));

    if (fines.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-muted">You have no fines.</td></tr>';
        if (totalDueEl) totalDueEl.textContent = 'Rs. 0';
        if (payAllBtn) payAllBtn.disabled = true;
        return;
    }

    let total = 0;
    tbody.innerHTML = fines.map(item => {
        const daysOverdue = item.status === 'issued' ? Math.max(0, Math.floor((Date.now() - new Date(item.due_date)) / (24*60*60*1000))) : 0;
        const fineAmount = parseFloat(item.total_fine) || 0;
        total += fineAmount;
        const statusText = item.status === 'returned' ? 'Returned' : (fineAmount > 0 ? 'Unpaid' : 'Pending');
        return `
            <tr>
                <td>${item.title}</td>
                <td>${formatDate(item.due_date)}</td>
                <td>${daysOverdue}</td>
                <td>Rs. ${fineAmount.toFixed(2)}</td>
                <td><span class="fine-status-badge ${fineAmount === 0 ? 'fine-status-paid' : 'fine-status-unpaid'}">${statusText}</span></td>
                <td class="text-end">${fineAmount > 0 ? `<button class="btn btn-sm btn-primary" onclick="payFine(${item.id})">Pay</button>` : ''}</td>
            </tr>
        `;
    }).join('');

    if (totalDueEl) totalDueEl.textContent = `Rs. ${total.toFixed(2)}`;
    if (payAllBtn) payAllBtn.disabled = total === 0;
}

/**
 * Pay all fines (placeholder)
 */
function payAllFines() {
    if (confirm('Pay all fines now? This feature is not enabled. Please contact the library to process payments.')) {
        alert('Payment service is not yet integrated. Please contact library staff to pay fines.');
    }
}

/**
 * Pay single fine (placeholder)
 */
function payFine(issueId) {
    if (confirm('Pay this fine?')) {
        alert('Payment service is not yet integrated. Please contact library staff to pay fines.');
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

// Load borrowed books and fines when tabs are clicked
document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('[data-bs-toggle="tab"]');
    tabs.forEach(tab => {
        tab.addEventListener('shown.bs.tab', (e) => {
            const targetId = e.target.getAttribute('href');
            if (targetId === '#borrowed-books') {
                loadBorrowedBooks();
            } else if (targetId === '#fines') {
                loadFineDetails();
            }
        });
    });
});
