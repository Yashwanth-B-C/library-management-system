// ============================================================
// Authentication JavaScript
// ============================================================
// Handles registration and login form submissions

const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Handle user registration
 * @param {Event} event - Form submission event
 */
async function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    const alertContainer = document.getElementById('alertContainer');
    alertContainer.innerHTML = '';

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name,
                email,
                password,
                confirmPassword
            })
        });

        const data = await response.json();

        if (data.success) {
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('user', JSON.stringify(data.data));
            
            showAlert('Registration successful! Redirecting...', 'success', alertContainer);
            
            setTimeout(() => {
                if (data.data.role === 'admin') {
                    window.location.href = '/admin-dashboard.html';
                } else {
                    window.location.href = '/user-dashboard.html';
                }
            }, 1500);
        } else {
            showAlert(data.message || 'Registration failed', 'danger', alertContainer);
            if (data.errors) {
                data.errors.forEach(error => {
                    showAlert(error, 'danger', alertContainer);
                });
            }
        }
    } catch (error) {
        console.error('Registration error:', error);
        showAlert('An error occurred during registration', 'danger', alertContainer);
    }
}

/**
 * Handle user login
 * @param {Event} event - Form submission event
 */
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    const alertContainer = document.getElementById('alertContainer');
    alertContainer.innerHTML = '';

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (data.success) {
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('user', JSON.stringify(data.data));
            
            showAlert('Login successful! Redirecting...', 'success', alertContainer);
            
            setTimeout(() => {
                if (data.data.role === 'admin') {
                    window.location.href = '/admin-dashboard.html';
                } else {
                    window.location.href = '/user-dashboard.html';
                }
            }, 1500);
        } else {
            showAlert(data.message || 'Login failed', 'danger', alertContainer);
        }
    } catch (error) {
        console.error('Login error:', error);
        showAlert('An error occurred during login', 'danger', alertContainer);
    }
}

/**
 * Display alert message
 * @param {String} message - Message to display
 * @param {String} type - Alert type (success, danger, warning, info)
 * @param {Element} container - Container element to append alert
 */
function showAlert(message, type = 'info', container = null) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.role = 'alert';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    if (container) {
        container.appendChild(alertDiv);
    } else {
        document.body.insertAdjacentElement('afterbegin', alertDiv);
    }

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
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

/**
 * Check authentication and redirect if needed
 */
function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/login.html';
    }
}
