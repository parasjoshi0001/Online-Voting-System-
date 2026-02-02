// Main application logic

// DOM Elements
const authSection = document.getElementById('auth-section');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const votingSection = document.getElementById('voting-section');
const resultsSection = document.getElementById('results-section');
const adminSection = document.getElementById('admin-section');

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', () => {
    if (isLoggedIn()) {
        const user = getCurrentUser();
        if (user.isAdmin) {
            showAdminPanel();
        } else if (user.hasVoted) {
            showResults();
        } else {
            showVoting();
        }
    } else {
        showLogin();
    }
});

// Show login form
function showLogin() {
    authSection.style.display = 'block';
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    votingSection.style.display = 'none';
    resultsSection.style.display = 'none';
    adminSection.style.display = 'none';
}

// Show registration form
function showRegister() {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
}

// Show voting section
function showVoting() {
    authSection.style.display = 'none';
    votingSection.style.display = 'block';
    resultsSection.style.display = 'none';
    adminSection.style.display = 'none';
    
    // Render candidates
    renderCandidates('candidates-list');
    
    // Check if user has already voted
    const user = getCurrentUser();
    if (user && user.hasVoted) {
        // If already voted, disable voting interface
        const candidates = document.querySelectorAll('.candidate-card');
        candidates.forEach(card => {
            card.style.opacity = '0.6';
            card.style.cursor = 'not-allowed';
            card.onclick = null;
        });
        document.getElementById('submit-vote').disabled = true;
    } else {
        // Enable voting interface
        document.getElementById('submit-vote').disabled = true;
    }
    
    // Always show the View Results button
    document.getElementById('view-results').style.display = 'block';
}

// Show results section
function showResults() {
    authSection.style.display = 'none';
    votingSection.style.display = 'none';
    resultsSection.style.display = 'block';
    adminSection.style.display = 'none';
    renderResults('results-container');
    
    // Hide the popup if it's open
    const popup = document.getElementById('thank-you-popup');
    if (popup) {
        popup.style.display = 'none';
    }
}

// Show admin panel
function showAdminPanel() {
    authSection.style.display = 'none';
    votingSection.style.display = 'none';
    resultsSection.style.display = 'none';
    adminSection.style.display = 'block';
}

// Handle login
function login() {
    const voterId = document.getElementById('voter-id').value.trim();
    const password = document.getElementById('password').value;
    
    if (!voterId || !password) {
        alert('Please enter both voter ID and password');
        return;
    }
    
    const result = authenticateVoter(voterId, password);
    
    if (result.success) {
        if (result.isAdmin) {
            showAdminPanel();
        } else if (result.hasVoted) {
            showResults();
        } else {
            showVoting();
        }
    } else {
        alert('Invalid credentials. Please try again.');
    }
}

// Handle registration
function register() {
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const voterId = document.getElementById('reg-voter-id').value.trim();
    const password = document.getElementById('reg-password').value;
    
    if (!name || !email || !voterId || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    // Simple email validation
    if (!/^\S+@\S+\.\S+$/.test(email)) {
        alert('Please enter a valid email address');
        return;
    }
    
    const result = registerVoter(name, email, voterId, password);
    
    if (result.success) {
        alert('Registration successful! Please login.');
        showLogin();
    } else {
        alert(result.message || 'Registration failed. Please try again.');
    }
}

// Show thank you popup
function showThankYou() {
    const popup = document.getElementById('thank-you-popup');
    if (popup) {
        popup.style.display = 'flex';
    }
}

// Close thank you popup
function closeThankYou() {
    const popup = document.getElementById('thank-you-popup');
    if (popup) {
        popup.style.display = 'none';
    }
    
    // After closing popup, show the voting section again
    // but disable the voting functionality since they've already voted
    const user = getCurrentUser();
    if (user && user.hasVoted) {
        showVoting();
        // Disable voting interface
        const candidates = document.querySelectorAll('.candidate-card');
        candidates.forEach(card => {
            card.style.opacity = '0.6';
            card.style.cursor = 'not-allowed';
            card.onclick = null;
        });
        document.getElementById('submit-vote').disabled = true;
    }
}

// Handle vote submission
function submitVote() {
    const selectedCandidate = document.querySelector('.candidate-card.selected');
    
    if (!selectedCandidate) {
        alert('Please select a candidate to vote for');
        return;
    }
    
    const candidateId = parseInt(selectedCandidate.dataset.id);
    const voterId = getCurrentUser().id;
    
    const result = castVote(candidateId, voterId);
    
    if (result.success) {
        // Show thank you popup instead of redirecting to results
        showThankYou();
        
        // Disable voting interface
        const candidates = document.querySelectorAll('.candidate-card');
        candidates.forEach(card => {
            card.style.opacity = '0.6';
            card.style.cursor = 'not-allowed';
            card.onclick = null;
        });
        
        // Disable submit button
        document.getElementById('submit-vote').disabled = true;
        
        // Update the current user's hasVoted status in the UI
        const currentUser = getCurrentUser();
        if (currentUser) {
            currentUser.hasVoted = true;
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
    } else {
        alert(result.message || 'Failed to record your vote. Please try again.');
    }
}

// Handle logout
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        logoutUser();
        showLogin();
        
        // Clear form fields
        document.getElementById('voter-id').value = '';
        document.getElementById('password').value = '';
        document.getElementById('reg-name').value = '';
        document.getElementById('reg-email').value = '';
        document.getElementById('reg-voter-id').value = '';
        document.getElementById('reg-password').value = '';
    }
}

// Reset the election (admin function)
function resetElection() {
    if (confirm('Are you sure you want to reset the election? This will clear all votes and cannot be undone.')) {
        resetElection();
        alert('Election has been reset. All votes have been cleared.');
        showResults();
    }
}

// Add enter key support for login and registration forms
document.getElementById('password').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        login();
    }
});

document.getElementById('reg-password').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        register();
    }
});
