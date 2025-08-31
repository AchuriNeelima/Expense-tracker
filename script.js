// Daily Expense Tracker - Main Application Logic

class ExpenseTracker {
    constructor() {
        this.currentUser = null;
        this.transactions = [];
        this.filteredTransactions = [];
        this.charts = {};
        
        this.initializeApp();
        this.bindEvents();
        this.loadSampleData();
    }

    initializeApp() {
        // Set default date to today
        document.getElementById('date').value = this.formatDate(new Date());
        
        // Check if user is already logged in
        this.checkAuthStatus();
        
        // Initialize charts
        this.initializeCharts();
        
        // Initialize data status
        this.updateDataStatus('not-saved');
    }

    verifyDOMElements() {
        const requiredElements = [
            'loginBtn', 'registerBtn', 'logoutBtn',
            'loginFormElement', 'registerFormElement',
            'transactionForm', 'editTransactionForm',
            'searchFilter', 'categoryFilter', 'typeFilter', 'dateFilter',
            'clearFilters', 'exportPDF', 'exportExcel', 'exportJSON',
            'saveAllBtn'
        ];
        
        const missingElements = [];
        requiredElements.forEach(id => {
            const element = document.getElementById(id);
            if (!element) {
                missingElements.push(id);
            }
        });
        
        if (missingElements.length > 0) {
            console.error('Missing DOM elements:', missingElements);
        } else {
            console.log('All required DOM elements found');
        }
        
        // Test logout button specifically
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            console.log('Logout button found:', logoutBtn);
            console.log('Logout button display:', logoutBtn.style.display);
            console.log('Logout button disabled:', logoutBtn.disabled);
            console.log('Logout button onclick:', logoutBtn.onclick);
        } else {
            console.error('Logout button not found!');
        }
    }

    bindEvents() {
        // Verify DOM elements exist before binding events
        this.verifyDOMElements();
        
        // Authentication events
        document.getElementById('loginBtn').addEventListener('click', () => this.showForm('login'));
        document.getElementById('registerBtn').addEventListener('click', () => this.showForm('register'));
        document.getElementById('logoutBtn').addEventListener('click', () => {
            console.log('Logout button clicked');
            this.logout();
        });
        
        // Form submissions
        document.getElementById('loginFormElement').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('registerFormElement').addEventListener('submit', (e) => this.handleRegister(e));
        document.getElementById('transactionForm').addEventListener('submit', (e) => this.handleAddTransaction(e));
        document.getElementById('editTransactionForm').addEventListener('submit', (e) => this.handleEditTransaction(e));
        
        // Filter events
        document.getElementById('searchFilter').addEventListener('input', () => this.applyFilters());
        document.getElementById('categoryFilter').addEventListener('change', () => this.applyFilters());
        document.getElementById('typeFilter').addEventListener('change', () => this.applyFilters());
        document.getElementById('dateFilter').addEventListener('change', () => this.applyFilters());
        document.getElementById('clearFilters').addEventListener('click', () => this.clearFilters());
        
        // Export events
        document.getElementById('exportPDF').addEventListener('click', () => this.exportToPDF());
        document.getElementById('exportExcel').addEventListener('click', () => this.exportToExcel());
        document.getElementById('exportJSON').addEventListener('click', () => this.exportToJSON());
        
        // Save button event
        document.getElementById('saveAllBtn').addEventListener('click', () => this.saveAllChanges());
        
        // Test logout functionality (for debugging)
        window.testLogout = () => {
            console.log('Testing logout functionality...');
            this.logout();
        };
        
        // Modal events
        document.querySelector('.close').addEventListener('click', () => this.closeModal());
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal();
            }
        });
    }

    // Authentication Methods
    showForm(formType) {
        if (formType === 'login') {
            document.getElementById('loginForm').style.display = 'block';
            document.getElementById('registerForm').style.display = 'none';
        } else {
            document.getElementById('loginForm').style.display = 'none';
            document.getElementById('registerForm').style.display = 'block';
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        try {
            // Simulate authentication (replace with real auth)
            if (email && password) {
                this.currentUser = { email, name: email.split('@')[0] };
                this.authenticateUser();
                this.showNotification('Login successful!', 'success');
            } else {
                this.showNotification('Please fill in all fields', 'error');
            }
        } catch (error) {
            this.showNotification('Login failed: ' + error.message, 'error');
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }

        try {
            // Simulate registration (replace with real auth)
            if (name && email && password) {
                this.currentUser = { email, name };
                this.authenticateUser();
                this.showNotification('Registration successful!', 'success');
            } else {
                this.showNotification('Please fill in all fields', 'error');
            }
        } catch (error) {
            this.showNotification('Registration failed: ' + error.message, 'error');
        }
    }

    authenticateUser() {
        // Hide auth forms and show main app
        document.getElementById('authForms').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        document.getElementById('loginBtn').style.display = 'none';
        document.getElementById('registerBtn').style.display = 'none';
        document.getElementById('logoutBtn').style.display = 'inline-block';
        
        // Ensure logout button is properly configured
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.style.display = 'inline-block';
            logoutBtn.disabled = false;
            logoutBtn.onclick = () => {
                console.log('Logout button clicked via onclick');
                this.logout();
            };
            console.log('Logout button configured for user:', this.currentUser.email);
        } else {
            console.error('Logout button not found!');
        }
        
        // Load user data
        this.loadUserData();
        
        // Update UI
        this.updateBalanceDisplay();
        this.renderTransactions();
        this.updateCharts();
        
        // Update data status
        this.checkForUnsavedChanges();
    }

    logout() {
        console.log('Starting logout process...');
        
        try {
            // Clear user data
            this.currentUser = null;
            this.transactions = [];
            this.filteredTransactions = [];
            
            // Clear localStorage
            localStorage.removeItem('expenseTrackerUser');
            console.log('localStorage cleared');
            
            // Show auth forms and hide main app
            const authForms = document.getElementById('authForms');
            const mainApp = document.getElementById('mainApp');
            const loginBtn = document.getElementById('loginBtn');
            const registerBtn = document.getElementById('registerBtn');
            const logoutBtn = document.getElementById('logoutBtn');
            
            if (authForms) authForms.style.display = 'block';
            if (mainApp) mainApp.style.display = 'none';
            if (loginBtn) loginBtn.style.display = 'inline-block';
            if (registerBtn) registerBtn.style.display = 'inline-block';
            if (logoutBtn) logoutBtn.style.display = 'none';
            
            console.log('UI elements updated');
            
            // Reset forms
            const loginForm = document.getElementById('loginFormElement');
            const registerForm = document.getElementById('registerFormElement');
            const transactionForm = document.getElementById('transactionForm');
            
            if (loginForm) loginForm.reset();
            if (registerForm) registerForm.reset();
            if (transactionForm) transactionForm.reset();
            
            // Clear table
            const tableBody = document.getElementById('transactionsTableBody');
            if (tableBody) tableBody.innerHTML = '';
            
            // Reset charts
            this.resetCharts();
            
            // Reset data status
            this.updateDataStatus('not-saved');
            
            // Reset balance display
            const totalBalance = document.getElementById('totalBalance');
            const totalIncome = document.getElementById('totalIncome');
            const totalExpenses = document.getElementById('totalExpenses');
            
            if (totalBalance) totalBalance.textContent = '$0.00';
            if (totalIncome) totalIncome.textContent = '$0.00';
            if (totalExpenses) totalExpenses.textContent = '$0.00';
            
            // Set default date to today
            const dateInput = document.getElementById('date');
            if (dateInput) dateInput.value = this.formatDate(new Date());
            
            console.log('User logged out successfully');
            this.showNotification('Logged out successfully!', 'success');
            
        } catch (error) {
            console.error('Error during logout:', error);
            this.showNotification('Error during logout: ' + error.message, 'error');
        }
    }

    checkAuthStatus() {
        // Check localStorage for existing session
        const savedUser = localStorage.getItem('expenseTrackerUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.authenticateUser();
        }
    }

    // Transaction Methods
    handleAddTransaction(e) {
        e.preventDefault();
        
        const transaction = {
            id: Date.now().toString(),
            description: document.getElementById('description').value,
            amount: parseFloat(document.getElementById('amount').value),
            type: document.getElementById('type').value,
            category: document.getElementById('category').value,
            date: document.getElementById('date').value,
            notes: document.getElementById('notes').value,
            userId: this.currentUser.email
        };

        this.transactions.push(transaction);
        // Update filtered transactions to include the new transaction
        this.filteredTransactions = [...this.transactions];
        this.saveUserData();
        this.updateDataStatus('saved');
        
        // Reset form
        document.getElementById('transactionForm').reset();
        document.getElementById('date').value = this.formatDate(new Date());
        
        // Update UI
        this.updateBalanceDisplay();
        this.renderTransactions();
        this.updateCharts();
        
        this.showNotification('Transaction added successfully!', 'success');
    }

    handleEditTransaction(e) {
        e.preventDefault();
        
        const id = document.getElementById('editId').value;
        const transactionIndex = this.transactions.findIndex(t => t.id === id);
        
        if (transactionIndex !== -1) {
            this.transactions[transactionIndex] = {
                ...this.transactions[transactionIndex],
                description: document.getElementById('editDescription').value,
                amount: parseFloat(document.getElementById('editAmount').value),
                type: document.getElementById('editType').value,
                category: document.getElementById('editCategory').value,
                date: document.getElementById('editDate').value,
                notes: document.getElementById('editNotes').value
            };
            
            // Update filtered transactions to reflect the edit
            this.filteredTransactions = [...this.transactions];
            this.saveUserData();
            this.updateDataStatus('saved');
            this.updateBalanceDisplay();
            this.renderTransactions();
            this.updateCharts();
            this.closeModal();
            
            this.showNotification('Transaction updated successfully!', 'success');
        }
    }

    editTransaction(id) {
        const transaction = this.transactions.find(t => t.id === id);
        if (transaction) {
            document.getElementById('editId').value = transaction.id;
            document.getElementById('editDescription').value = transaction.description;
            document.getElementById('editAmount').value = transaction.amount;
            document.getElementById('editType').value = transaction.type;
            document.getElementById('editCategory').value = transaction.category;
            document.getElementById('editDate').value = transaction.date;
            document.getElementById('editNotes').value = transaction.notes;
            
            document.getElementById('editModal').style.display = 'block';
        }
    }

    deleteTransaction(id) {
        if (confirm('Are you sure you want to delete this transaction?')) {
            console.log('Deleting transaction with ID:', id);
            console.log('Before deletion - Transactions count:', this.transactions.length);
            
            this.transactions = this.transactions.filter(t => t.id !== id);
            // Also remove from filtered transactions if it exists there
            this.filteredTransactions = this.filteredTransactions.filter(t => t.id !== id);
            
            console.log('After deletion - Transactions count:', this.transactions.length);
            this.debugTransactions();
            
            this.saveUserData();
            this.updateDataStatus('saved');
            this.updateBalanceDisplay();
            this.renderTransactions();
            this.updateCharts();
            
            this.showNotification('Transaction deleted successfully!', 'success');
        }
    }

    // Filtering Methods
    applyFilters() {
        const searchTerm = document.getElementById('searchFilter').value.toLowerCase();
        const categoryFilter = document.getElementById('categoryFilter').value;
        const typeFilter = document.getElementById('typeFilter').value;
        const dateFilter = document.getElementById('dateFilter').value;

        // Always filter from the current transactions array
        this.filteredTransactions = this.transactions.filter(transaction => {
            const matchesSearch = transaction.description.toLowerCase().includes(searchTerm) ||
                                transaction.notes.toLowerCase().includes(searchTerm);
            const matchesCategory = !categoryFilter || transaction.category === categoryFilter;
            const matchesType = !typeFilter || transaction.type === typeFilter;
            const matchesDate = !dateFilter || transaction.date === dateFilter;

            return matchesSearch && matchesCategory && matchesType && matchesDate;
        });

        this.renderTransactions();
    }

    clearFilters() {
        document.getElementById('searchFilter').value = '';
        document.getElementById('categoryFilter').value = '';
        document.getElementById('typeFilter').value = '';
        document.getElementById('dateFilter').value = '';
        
        // Reset filtered transactions to match current transactions
        this.filteredTransactions = [...this.transactions];
        this.renderTransactions();
    }

    // UI Update Methods
    updateBalanceDisplay() {
        const totalIncome = this.transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
            
        const totalExpenses = this.transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
            
        const totalBalance = totalIncome - totalExpenses;

        document.getElementById('totalBalance').textContent = this.formatCurrency(totalBalance);
        document.getElementById('totalIncome').textContent = this.formatCurrency(totalIncome);
        document.getElementById('totalExpenses').textContent = this.formatCurrency(totalExpenses);
    }

    renderTransactions() {
        const tbody = document.getElementById('transactionsTableBody');
        // Always use the most current transactions data
        const transactionsToShow = this.filteredTransactions.length > 0 && this.filteredTransactions.length !== this.transactions.length 
            ? this.filteredTransactions 
            : this.transactions;
        
        tbody.innerHTML = '';

        if (transactionsToShow.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">No transactions found</td></tr>';
            return;
        }

        transactionsToShow.forEach(transaction => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.formatDate(new Date(transaction.date))}</td>
                <td>${transaction.description}</td>
                <td><span class="category-badge ${transaction.category}">${transaction.category}</span></td>
                <td><span class="type-badge ${transaction.type}">${transaction.type}</span></td>
                <td class="${transaction.type === 'income' ? 'income' : 'expense'}">${this.formatCurrency(transaction.amount)}</td>
                <td>${transaction.notes || '-'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn edit-btn" onclick="expenseTracker.editTransaction('${transaction.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete-btn" onclick="expenseTracker.deleteTransaction('${transaction.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    // Chart Methods
    initializeCharts() {
        // Monthly Overview Chart
        const monthlyCtx = document.getElementById('monthlyChart').getContext('2d');
        this.charts.monthly = new Chart(monthlyCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Income',
                    data: [],
                    borderColor: '#38a169',
                    backgroundColor: 'rgba(56, 161, 105, 0.1)',
                    tension: 0.4
                }, {
                    label: 'Expenses',
                    data: [],
                    borderColor: '#e53e3e',
                    backgroundColor: 'rgba(229, 62, 62, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });

        // Category Breakdown Chart
        const categoryCtx = document.getElementById('categoryChart').getContext('2d');
        this.charts.category = new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#667eea', '#764ba2', '#f093fb', '#f5576c',
                        '#4facfe', '#00f2fe', '#43e97b', '#38f9d7',
                        '#fa709a', '#fee140', '#a8edea', '#fed6e3'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'right',
                    }
                }
            }
        });
    }

    updateCharts() {
        this.updateMonthlyChart();
        this.updateCategoryChart();
    }

    updateMonthlyChart() {
        const monthlyData = this.getMonthlyData();
        
        this.charts.monthly.data.labels = monthlyData.labels;
        this.charts.monthly.data.datasets[0].data = monthlyData.income;
        this.charts.monthly.data.datasets[1].data = monthlyData.expenses;
        
        this.charts.monthly.update();
    }

    updateCategoryChart() {
        const categoryData = this.getCategoryData();
        
        this.charts.category.data.labels = categoryData.labels;
        this.charts.category.data.datasets[0].data = categoryData.values;
        
        this.charts.category.update();
    }

    getMonthlyData() {
        const months = {};
        const currentYear = new Date().getFullYear();
        
        // Initialize last 6 months
        for (let i = 5; i >= 0; i--) {
            const date = new Date(currentYear, new Date().getMonth() - i, 1);
            const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            months[monthKey] = { income: 0, expenses: 0 };
        }

        // Aggregate transaction data
        this.transactions.forEach(transaction => {
            const date = new Date(transaction.date);
            const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            
            if (months[monthKey]) {
                if (transaction.type === 'income') {
                    months[monthKey].income += transaction.amount;
                } else {
                    months[monthKey].expenses += transaction.amount;
                }
            }
        });

        return {
            labels: Object.keys(months),
            income: Object.values(months).map(m => m.income),
            expenses: Object.values(months).map(m => m.expenses)
        };
    }

    getCategoryData() {
        const categories = {};
        
        this.transactions.forEach(transaction => {
            if (transaction.type === 'expense') {
                categories[transaction.category] = (categories[transaction.category] || 0) + transaction.amount;
            }
        });

        return {
            labels: Object.keys(categories),
            values: Object.values(categories)
        };
    }

    resetCharts() {
        this.charts.monthly.data.labels = [];
        this.charts.monthly.data.datasets[0].data = [];
        this.charts.monthly.data.datasets[1].data = [];
        this.charts.monthly.update();

        this.charts.category.data.labels = [];
        this.charts.category.data.datasets[0].data = [];
        this.charts.category.update();
    }

    // Export Methods
    exportToPDF() {
        this.showNotification('PDF export feature coming soon!', 'info');
    }

    exportToExcel() {
        this.showNotification('Excel export feature coming soon!', 'info');
    }

    exportToJSON() {
        if (this.currentUser && this.transactions.length > 0) {
            const dataToExport = {
                user: this.currentUser.email,
                exportDate: new Date().toISOString(),
                transactionCount: this.transactions.length,
                transactions: this.transactions
            };
            
            const dataStr = JSON.stringify(dataToExport, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(dataBlob);
            link.download = `expense-tracker-${this.currentUser.email}-${new Date().toISOString().split('T')[0]}.json`;
            link.click();
            
            this.showNotification('Data exported successfully!', 'success');
        } else {
            this.showNotification('No data to export', 'error');
        }
    }

    // Modal Methods
    closeModal() {
        document.getElementById('editModal').style.display = 'none';
        document.getElementById('editTransactionForm').reset();
    }

    // Utility Methods
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Style the notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 10px;
            color: white;
            font-weight: 600;
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
            max-width: 300px;
        `;
        
        // Set background color based on type
        const colors = {
            success: '#38a169',
            error: '#e53e3e',
            info: '#4299e1',
            warning: '#d69e2e'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Data Persistence
    saveUserData() {
        if (this.currentUser) {
            localStorage.setItem(`expenseTracker_${this.currentUser.email}`, JSON.stringify(this.transactions));
            localStorage.setItem('expenseTrackerUser', JSON.stringify(this.currentUser));
            console.log('Data saved for user:', this.currentUser.email);
            console.log('Transactions saved:', this.transactions.length);
        }
    }

    saveAllChanges() {
        if (this.currentUser) {
            this.saveUserData();
            this.updateDataStatus('saved');
            this.showNotification('All changes saved successfully!', 'success');
            console.log('Manual save completed for user:', this.currentUser.email);
        } else {
            this.showNotification('Please log in to save changes', 'error');
        }
    }

    updateDataStatus(status) {
        const dataStatusElement = document.getElementById('dataStatus');
        if (dataStatusElement) {
            dataStatusElement.textContent = status === 'saved' ? 'Saved' : 
                                          status === 'unsaved' ? 'Unsaved Changes' : 
                                          status === 'loading' ? 'Loading...' : 
                                          status === 'not-saved' ? 'Not Saved' : 'Unknown';
            dataStatusElement.className = `data-status ${status}`;
        }
    }

    checkForUnsavedChanges() {
        // This method can be used to check if there are unsaved changes
        // For now, we'll mark as unsaved if there are transactions but no save has been made
        if (this.transactions.length > 0) {
            const lastSaved = localStorage.getItem(`expenseTracker_${this.currentUser.email}`);
            if (lastSaved) {
                const savedTransactions = JSON.parse(lastSaved);
                if (savedTransactions.length !== this.transactions.length) {
                    this.updateDataStatus('unsaved');
                    return true;
                }
            } else {
                this.updateDataStatus('unsaved');
                return true;
            }
        }
        return false;
    }

    // Debug method to help troubleshoot
    debugTransactions() {
        console.log('Current transactions:', this.transactions);
        console.log('Filtered transactions:', this.filteredTransactions);
        console.log('Transactions count:', this.transactions.length);
        console.log('Filtered count:', this.filteredTransactions.length);
    }

    loadUserData() {
        if (this.currentUser) {
            const savedData = localStorage.getItem(`expenseTracker_${this.currentUser.email}`);
            if (savedData) {
                this.transactions = JSON.parse(savedData);
                this.filteredTransactions = [...this.transactions];
                console.log('Loaded saved data for user:', this.currentUser.email);
                console.log('Transactions loaded:', this.transactions.length);
                this.updateDataStatus('saved');
                this.showNotification(`Welcome back! Loaded ${this.transactions.length} saved transactions.`, 'success');
            } else {
                console.log('No saved data found for user:', this.currentUser.email);
                this.filteredTransactions = [...this.transactions];
                this.updateDataStatus('unsaved');
            }
        }
    }

    loadSampleData() {
        // Add sample data for demonstration
        if (!this.currentUser) {
            const sampleTransactions = [
                {
                    id: '1',
                    description: 'Salary',
                    amount: 5000,
                    type: 'income',
                    category: 'salary',
                    date: '2024-01-15',
                    notes: 'Monthly salary',
                    userId: 'demo'
                },
                {
                    id: '2',
                    description: 'Grocery Shopping',
                    amount: 150.50,
                    type: 'expense',
                    category: 'food',
                    date: '2024-01-16',
                    notes: 'Weekly groceries',
                    userId: 'demo'
                },
                {
                    id: '3',
                    description: 'Gas Station',
                    amount: 45.00,
                    type: 'expense',
                    category: 'transport',
                    date: '2024-01-17',
                    notes: 'Fuel for car',
                    userId: 'demo'
                }
            ];
            
            this.transactions = sampleTransactions;
            this.filteredTransactions = [...this.transactions];
        }
    }
}

// Initialize the application
let expenseTracker;

document.addEventListener('DOMContentLoaded', () => {
    expenseTracker = new ExpenseTracker();
});

// Add CSS for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .category-badge {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
        text-transform: capitalize;
    }
    
    .type-badge {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
        text-transform: capitalize;
    }
    
    .type-badge.income {
        background-color: rgba(56, 161, 105, 0.2);
        color: #38a169;
    }
    
    .type-badge.expense {
        background-color: rgba(229, 62, 62, 0.2);
        color: #e53e3e;
    }
    
    .category-badge.salary { background-color: rgba(102, 126, 234, 0.2); color: #667eea; }
    .category-badge.freelance { background-color: rgba(118, 75, 162, 0.2); color: #764ba2; }
    .category-badge.investment { background-color: rgba(240, 147, 251, 0.2); color: #f093fb; }
    .category-badge.food { background-color: rgba(245, 87, 108, 0.2); color: #f5576c; }
    .category-badge.transport { background-color: rgba(79, 172, 254, 0.2); color: #4facfe; }
    .category-badge.entertainment { background-color: rgba(0, 242, 254, 0.2); color: #00f2fe; }
    .category-badge.shopping { background-color: rgba(67, 233, 123, 0.2); color: #43e97b; }
    .category-badge.bills { background-color: rgba(56, 249, 215, 0.2); color: #38f9d7; }
    .category-badge.health { background-color: rgba(250, 112, 154, 0.2); color: #fa709a; }
    .category-badge.other { background-color: rgba(254, 225, 64, 0.2); color: #fee140; }
`;
document.head.appendChild(notificationStyles);
