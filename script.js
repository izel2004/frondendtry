// Configuration
const API_BASE_URL = 'https://library-5-uy4z.onrender.com/api'; // Update with your deployed backend URL
// For local development: 'http://localhost:5000/api'

// State management
let currentTab = 'dashboard';
let currentAction = 'add';
let currentId = null;
let allData = {
    books: [],
    members: [],
    loans: []
};

// Toastr configuration
toastr.options = {
    positionClass: "toast-top-right",
    timeOut: 3000,
    closeButton: true,
    debug: false,
    newestOnTop: true,
    progressBar: true,
    preventDuplicates: true,
    onclick: null,
    showDuration: "300",
    hideDuration: "1000",
    extendedTimeOut: "1000",
    showEasing: "swing",
    hideEasing: "linear",
    showMethod: "fadeIn",
    hideMethod: "fadeOut"
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('Library Management System Initializing...');
    console.log('API Base URL:', API_BASE_URL);
    
    // Update footer with API URL
    document.getElementById('api-url').textContent = API_BASE_URL;
    
    // Setup navigation
    setupNavigation();
    
    // Setup event listeners
    setupEventListeners();
    
    // Load initial data
    loadDashboardData();
    
    // Show success message
    setTimeout(() => {
        showSuccess('Library Management System loaded successfully!');
    }, 1000);
});

// Setup navigation
function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            switchTab(tab);
        });
    });
}

// Setup event listeners
function setupEventListeners() {
    // Add buttons
    document.getElementById('add-book-btn').addEventListener('click', () => showBookForm());
    document.getElementById('add-member-btn').addEventListener('click', () => showMemberForm());
    document.getElementById('add-loan-btn').addEventListener('click', () => showLoanForm());
    
    // Search functionality
    document.getElementById('book-search').addEventListener('input', searchBooks);
    document.getElementById('member-search').addEventListener('input', searchMembers);
    document.getElementById('loan-search').addEventListener('input', searchLoans);
    
    // Modal close
    document.querySelector('.close-btn').addEventListener('click', closeModal);
    document.getElementById('modal').addEventListener('click', function(e) {
        if (e.target === this) closeModal();
    });
}

// Tab switching
function switchTab(tab) {
    console.log('Switching to tab:', tab);
    currentTab = tab;
    
    // Update active nav button
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-tab') === tab) {
            btn.classList.add('active');
        }
    });
    
    // Show active section
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(`${tab}-section`).classList.add('active');
    
    // Load data for the tab
    switch(tab) {
        case 'books':
            loadBooks();
            break;
        case 'members':
            loadMembers();
            break;
        case 'loans':
            loadLoans();
            break;
        case 'dashboard':
            loadDashboardData();
            break;
    }
}

// Load dashboard data
async function loadDashboardData() {
    try {
        console.log('Loading dashboard data...');
        
        const [booksResponse, membersResponse, loansResponse] = await Promise.all([
            fetch(`${API_BASE_URL}/books`),
            fetch(`${API_BASE_URL}/members`),
            fetch(`${API_BASE_URL}/loans`)
        ]);
        
        const books = await booksResponse.json();
        const members = await membersResponse.json();
        const loans = await loansResponse.json();
        
        // Update counts
        document.getElementById('total-books').textContent = books.length;
        document.getElementById('total-members').textContent = members.length;
        
        const activeLoans = loans.filter(loan => loan.status === 'Active');
        const overdueLoans = loans.filter(loan => loan.status === 'Overdue');
        
        document.getElementById('active-loans').textContent = activeLoans.length;
        document.getElementById('overdue-loans').textContent = overdueLoans.length;
        
        // Show recent loans (last 5)
        const recentLoans = loans.slice(-5).reverse();
        renderRecentLoans(recentLoans);
        
        showSuccess('Dashboard data loaded successfully!');
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showError('Failed to load dashboard data');
    }
}

// Load books
async function loadBooks() {
    try {
        console.log('Loading books...');
        showLoading('books-body', 'Loading books...');
        
        const response = await fetch(`${API_BASE_URL}/books`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        allData.books = await response.json();
        renderBooks(allData.books);
        
        console.log(`Loaded ${allData.books.length} books`);
        showSuccess('Books loaded successfully!');
        
    } catch (error) {
        console.error('Error loading books:', error);
        showError('books-body', 'Failed to load books. Please check your API connection.');
    }
}

// Load members
async function loadMembers() {
    try {
        console.log('Loading members...');
        showLoading('members-body', 'Loading members...');
        
        const response = await fetch(`${API_BASE_URL}/members`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        allData.members = await response.json();
        renderMembers(allData.members);
        
        console.log(`Loaded ${allData.members.length} members`);
        showSuccess('Members loaded successfully!');
        
    } catch (error) {
        console.error('Error loading members:', error);
        showError('members-body', 'Failed to load members. Please check your API connection.');
    }
}

// Load loans
async function loadLoans() {
    try {
        console.log('Loading loans...');
        showLoading('loans-body', 'Loading loans...');
        
        const response = await fetch(`${API_BASE_URL}/loans`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        allData.loans = await response.json();
        renderLoans(allData.loans);
        
        console.log(`Loaded ${allData.loans.length} loans`);
        showSuccess('Loans loaded successfully!');
        
    } catch (error) {
        console.error('Error loading loans:', error);
        showError('loans-body', 'Failed to load loans. Please check your API connection.');
    }
}

// Render functions
function renderBooks(books) {
    const tbody = document.getElementById('books-body');
    tbody.innerHTML = '';
    
    if (!books || books.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">No books found</td></tr>';
        return;
    }
    
    books.forEach(book => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td><code>${book.isbn}</code></td>
            <td><span class="badge">${book.copies}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-secondary btn-sm" onclick="editBook('${book._id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteBook('${book._id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function renderMembers(members) {
    const tbody = document.getElementById('members-body');
    tbody.innerHTML = '';
    
    if (!members || members.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center">No members found</td></tr>';
        return;
    }
    
    members.forEach(member => {
        const row = document.createElement('tr');
        const joinedDate = new Date(member.joinedAt).toLocaleDateString();
        
        row.innerHTML = `
            <td>${member.name}</td>
            <td>${member.email}</td>
            <td>${joinedDate}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-secondary btn-sm" onclick="editMember('${member._id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteMember('${member._id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function renderLoans(loans) {
    const tbody = document.getElementById('loans-body');
    tbody.innerHTML = '';
    
    if (!loans || loans.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No loans found</td></tr>';
        return;
    }
    
    loans.forEach(loan => {
        const row = document.createElement('tr');
        const loanedDate = new Date(loan.loanedAt).toLocaleDateString();
        const dueDate = new Date(loan.dueAt).toLocaleDateString();
        const today = new Date();
        const status = loan.status || (new Date(loan.dueAt) < today ? 'Overdue' : 'Active');
        
        row.innerHTML = `
            <td>${loan.memberId?.name || 'Unknown Member'}</td>
            <td>${loan.bookId?.title || 'Unknown Book'}</td>
            <td>${loanedDate}</td>
            <td>${dueDate}</td>
            <td><span class="status status-${status.toLowerCase()}">${status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-secondary btn-sm" onclick="editLoan('${loan._id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteLoan('${loan._id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function renderRecentLoans(loans) {
    const tbody = document.getElementById('recent-loans-body');
    tbody.innerHTML = '';
    
    if (!loans || loans.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center">No recent loans</td></tr>';
        return;
    }
    
    loans.forEach(loan => {
        const row = document.createElement('tr');
        const dueDate = new Date(loan.dueAt).toLocaleDateString();
        const today = new Date();
        const status = loan.status || (new Date(loan.dueAt) < today ? 'Overdue' : 'Active');
        
        row.innerHTML = `
            <td>${loan.memberId?.name || 'Unknown'}</td>
            <td>${loan.bookId?.title || 'Unknown'}</td>
            <td>${dueDate}</td>
            <td><span class="status status-${status.toLowerCase()}">${status}</span></td>
        `;
        tbody.appendChild(row);
    });
}

// Modal functions
function openModal() {
    document.getElementById('modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
    document.getElementById('modal-form').innerHTML = '';
    currentAction = 'add';
    currentId = null;
}

// Form functions
function showBookForm(book = null) {
    currentAction = book ? 'edit' : 'add';
    currentId = book ? book._id : null;
    
    document.getElementById('modal-title').textContent = `${book ? 'Edit' : 'Add'} Book`;
    
    document.getElementById('modal-form').innerHTML = `
        <div class="form-group">
            <label for="title">Title *</label>
            <input type="text" id="title" value="${book ? book.title : ''}" required>
        </div>
        <div class="form-group">
            <label for="author">Author *</label>
            <input type="text" id="author" value="${book ? book.author : ''}" required>
        </div>
        <div class="form-group">
            <label for="isbn">ISBN *</label>
            <input type="text" id="isbn" value="${book ? book.isbn : ''}" required>
        </div>
        <div class="form-group">
            <label for="copies">Copies *</label>
            <input type="number" id="copies" value="${book ? book.copies : 1}" min="0" required>
        </div>
        <div class="form-buttons">
            <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary">${book ? 'Update' : 'Create'} Book</button>
        </div>
    `;
    
    document.getElementById('modal-form').onsubmit = function(e) {
        e.preventDefault();
        if (currentAction === 'edit') {
            updateBook();
        } else {
            createBook();
        }
    };
    
    openModal();
}

function showMemberForm(member = null) {
    currentAction = member ? 'edit' : 'add';
    currentId = member ? member._id : null;
    
    document.getElementById('modal-title').textContent = `${member ? 'Edit' : 'Add'} Member`;
    
    document.getElementById('modal-form').innerHTML = `
        <div class="form-group">
            <label for="name">Name *</label>
            <input type="text" id="name" value="${member ? member.name : ''}" required>
        </div>
        <div class="form-group">
            <label for="email">Email *</label>
            <input type="email" id="email" value="${member ? member.email : ''}" required>
        </div>
        <div class="form-buttons">
            <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary">${member ? 'Update' : 'Create'} Member</button>
        </div>
    `;
    
    document.getElementById('modal-form').onsubmit = function(e) {
        e.preventDefault();
        if (currentAction === 'edit') {
            updateMember();
        } else {
            createMember();
        }
    };
    
    openModal();
}

async function showLoanForm(loan = null) {
    currentAction = loan ? 'edit' : 'add';
    currentId = loan ? loan._id : null;
    
    try {
        // Load books and members for dropdowns
        const [booksResponse, membersResponse] = await Promise.all([
            fetch(`${API_BASE_URL}/books`),
            fetch(`${API_BASE_URL}/members`)
        ]);
        
        const books = await booksResponse.json();
        const members = await membersResponse.json();
        
        document.getElementById('modal-title').textContent = `${loan ? 'Edit' : 'Create'} Loan`;
        
        document.getElementById('modal-form').innerHTML = `
            <div class="form-group">
                <label for="memberId">Member *</label>
                <select id="memberId" required>
                    <option value="">Select a member</option>
                    ${members.map(m => 
                        `<option value="${m._id}" ${loan?.memberId?._id === m._id ? 'selected' : ''}>
                            ${m.name} (${m.email})
                        </option>`
                    ).join('')}
                </select>
            </div>
            <div class="form-group">
                <label for="bookId">Book *</label>
                <select id="bookId" required>
                    <option value="">Select a book</option>
                    ${books.map(b => 
                        `<option value="${b._id}" ${loan?.bookId?._id === b._id ? 'selected' : ''}>
                            ${b.title} by ${b.author} (${b.copies} available)
                        </option>`
                    ).join('')}
                </select>
            </div>
            ${loan ? `
            <div class="form-group">
                <label for="status">Status</label>
                <select id="status">
                    <option value="Active" ${loan.status === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Returned" ${loan.status === 'Returned' ? 'selected' : ''}>Returned</option>
                    <option value="Overdue" ${loan.status === 'Overdue' ? 'selected' : ''}>Overdue</option>
                </select>
            </div>
            ` : ''}
            <div class="form-buttons">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">${loan ? 'Update' : 'Create'} Loan</button>
            </div>
        `;
        
        document.getElementById('modal-form').onsubmit = function(e) {
            e.preventDefault();
            if (currentAction === 'edit') {
                updateLoan();
            } else {
                createLoan();
            }
        };
        
        openModal();
        
    } catch (error) {
        console.error('Error loading form data:', error);
        showError('Failed to load form data');
    }
}

// CRUD Operations
async function createBook() {
    const bookData = {
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        isbn: document.getElementById('isbn').value,
        copies: parseInt(document.getElementById('copies').value)
    };
    
    // Validation
    if (!bookData.title || !bookData.author || !bookData.isbn || isNaN(bookData.copies)) {
        showError('Please fill in all required fields');
        return;
    }
    
    try {
        console.log('Creating book:', bookData);
        
        const response = await fetch(`${API_BASE_URL}/books`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showSuccess('Book created successfully!');
            closeModal();
            loadBooks();
            loadDashboardData();
        } else {
            showError(`Error: ${data.message}`);
        }
    } catch (error) {
        console.error('Error creating book:', error);
        showError('Failed to create book');
    }
}

async function updateBook() {
    const bookData = {
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        isbn: document.getElementById('isbn').value,
        copies: parseInt(document.getElementById('copies').value)
    };
    
    // Validation
    if (!bookData.title || !bookData.author || !bookData.isbn || isNaN(bookData.copies)) {
        showError('Please fill in all required fields');
        return;
    }
    
    try {
        console.log('Updating book:', currentId, bookData);
        
        const response = await fetch(`${API_BASE_URL}/books/${currentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showSuccess('Book updated successfully!');
            closeModal();
            loadBooks();
            loadDashboardData();
        } else {
            showError(`Error: ${data.message}`);
        }
    } catch (error) {
        console.error('Error updating book:', error);
        showError('Failed to update book');
    }
}

async function deleteBook(id) {
    if (!confirm('Are you sure you want to delete this book?')) return;
    
    try {
        console.log('Deleting book:', id);
        
        const response = await fetch(`${API_BASE_URL}/books/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showSuccess('Book deleted successfully!');
            loadBooks();
            loadDashboardData();
        } else {
            showError('Failed to delete book');
        }
    } catch (error) {
        console.error('Error deleting book:', error);
        showError('Failed to delete book');
    }
}

async function createMember() {
    const memberData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value
    };
    
    // Validation
    if (!memberData.name || !memberData.email) {
        showError('Please fill in all required fields');
        return;
    }
    
    try {
        console.log('Creating member:', memberData);
        
        const response = await fetch(`${API_BASE_URL}/members`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(memberData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showSuccess('Member created successfully!');
            closeModal();
            loadMembers();
            loadDashboardData();
        } else {
            showError(`Error: ${data.message}`);
        }
    } catch (error) {
        console.error('Error creating member:', error);
        showError('Failed to create member');
    }
}

async function updateMember() {
    const memberData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value
    };
    
    // Validation
    if (!memberData.name || !memberData.email) {
        showError('Please fill in all required fields');
        return;
    }
    
    try {
        console.log('Updating member:', currentId, memberData);
        
        const response = await fetch(`${API_BASE_URL}/members/${currentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(memberData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showSuccess('Member updated successfully!');
            closeModal();
            loadMembers();
            loadDashboardData();
        } else {
            showError(`Error: ${data.message}`);
        }
    } catch (error) {
        console.error('Error updating member:', error);
        showError('Failed to update member');
    }
}

async function deleteMember(id) {
    if (!confirm('Are you sure you want to delete this member?')) return;
    
    try {
        console.log('Deleting member:', id);
        
        const response = await fetch(`${API_BASE_URL}/members/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showSuccess('Member deleted successfully!');
            loadMembers();
            loadDashboardData();
        } else {
            showError('Failed to delete member');
        }
    } catch (error) {
        console.error('Error deleting member:', error);
        showError('Failed to delete member');
    }
}

async function createLoan() {
    const loanData = {
        memberId: document.getElementById('memberId').value,
        bookId: document.getElementById('bookId').value
    };
    
    // Validation
    if (!loanData.memberId || !loanData.bookId) {
        showError('Please select both a member and a book');
        return;
    }
    
    try {
        console.log('Creating loan:', loanData);
        
        const response = await fetch(`${API_BASE_URL}/loans`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loanData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showSuccess('Loan created successfully!');
            closeModal();
            loadLoans();
            loadDashboardData();
        } else {
            showError(`Error: ${data.message}`);
        }
    } catch (error) {
        console.error('Error creating loan:', error);
        showError('Failed to create loan');
    }
}

async function updateLoan() {
    const loanData = {
        status: document.getElementById('status').value
    };
    
    try {
        console.log('Updating loan:', currentId, loanData);
        
        const response = await fetch(`${API_BASE_URL}/loans/${currentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loanData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showSuccess('Loan updated successfully!');
            closeModal();
            loadLoans();
            loadDashboardData();
        } else {
            showError(`Error: ${data.message}`);
        }
    } catch (error) {
        console.error('Error updating loan:', error);
        showError('Failed to update loan');
    }
}

async function deleteLoan(id) {
    if (!confirm('Are you sure you want to delete this loan?')) return;
    
    try {
        console.log('Deleting loan:', id);
        
        const response = await fetch(`${API_BASE_URL}/loans/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showSuccess('Loan deleted successfully!');
            loadLoans();
            loadDashboardData();
        } else {
            showError('Failed to delete loan');
        }
    } catch (error) {
        console.error('Error deleting loan:', error);
        showError('Failed to delete loan');
    }
}

// Edit functions
async function editBook(id) {
    try {
        console.log('Loading book for edit:', id);
        
        const response = await fetch(`${API_BASE_URL}/books/${id}`);
        const book = await response.json();
        
        if (response.ok) {
            showBookForm(book);
        } else {
            showError('Failed to load book data');
        }
    } catch (error) {
        console.error('Error loading book:', error);
        showError('Failed to load book data');
    }
}

async function editMember(id) {
    try {
        console.log('Loading member for edit:', id);
        
        const response = await fetch(`${API_BASE_URL}/members/${id}`);
        const member = await response.json();
        
        if (response.ok) {
            showMemberForm(member);
        } else {
            showError('Failed to load member data');
        }
    } catch (error) {
        console.error('Error loading member:', error);
        showError('Failed to load member data');
    }
}

async function editLoan(id) {
    try {
        console.log('Loading loan for edit:', id);
        
        const response = await fetch(`${API_BASE_URL}/loans/${id}`);
        const loan = await response.json();
        
        if (response.ok) {
            showLoanForm(loan);
        } else {
            showError('Failed to load loan data');
        }
    } catch (error) {
        console.error('Error loading loan:', error);
        showError('Failed to load loan data');
    }
}

// Search functions
function searchBooks() {
    const searchTerm = document.getElementById('book-search').value.toLowerCase();
    const rows = document.querySelectorAll('#books-body tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function searchMembers() {
    const searchTerm = document.getElementById('member-search').value.toLowerCase();
    const rows = document.querySelectorAll('#members-body tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function searchLoans() {
    const searchTerm = document.getElementById('loan-search').value.toLowerCase();
    const rows = document.querySelectorAll('#loans-body tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// Helper functions
function showLoading(elementId, message = 'Loading...') {
    const element = document.getElementById(elementId);
    element.innerHTML = `
        <tr>
            <td colspan="10" style="text-align: center; padding: 40px;">
                <div class="spinner"></div>
                <p style="margin-top: 15px; color: #7f8c8d;">${message}</p>
            </td>
        </tr>
    `;
}

function showError(message) {
    toastr.error(message);
}

function showSuccess(message) {
    toastr.success(message);
}

function showWarning(message) {
    toastr.warning(message);
}