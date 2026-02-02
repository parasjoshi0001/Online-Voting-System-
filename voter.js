// Voter registration and authentication

// Initialize voters array in localStorage if it doesn't exist
if (!localStorage.getItem('voters')) {
    localStorage.setItem('voters', JSON.stringify([]));
}

// Initialize admin account
const ADMIN_ID = 'admin';
const ADMIN_PASSWORD = 'admin123';

// Check if admin exists, if not create one
const voters = JSON.parse(localStorage.getItem('voters'));
const adminExists = voters.some(voter => voter.id === ADMIN_ID);

if (!adminExists) {
    voters.push({
        id: ADMIN_ID,
        name: 'Administrator',
        email: 'admin@voting.com',
        password: ADMIN_PASSWORD,
        isAdmin: true,
        hasVoted: false
    });
    localStorage.setItem('voters', JSON.stringify(voters));
}

// Register a new voter
function registerVoter(name, email, voterId, password) {
    const voters = JSON.parse(localStorage.getItem('voters'));
    
    // Check if voter ID already exists
    if (voters.some(voter => voter.id === voterId)) {
        return { success: false, message: 'Voter ID already exists' };
    }
    
    // Add new voter
    voters.push({
        id: voterId,
        name: name,
        email: email,
        password: password,
        isAdmin: false,
        hasVoted: false
    });
    
    localStorage.setItem('voters', JSON.stringify(voters));
    return { success: true, message: 'Registration successful' };
}

// Authenticate voter
function authenticateVoter(voterId, password) {
    const voters = JSON.parse(localStorage.getItem('voters'));
    const voter = voters.find(v => v.id === voterId && v.password === password);
    
    if (voter) {
        // Set current user in session
        sessionStorage.setItem('currentUser', JSON.stringify({
            id: voter.id,
            name: voter.name,
            isAdmin: voter.isAdmin || false,
            hasVoted: voter.hasVoted || false
        }));
        
        return { 
            success: true, 
            isAdmin: voter.isAdmin || false,
            hasVoted: voter.hasVoted || false
        };
    }
    
    return { success: false, message: 'Invalid credentials' };
}

// Check if user is logged in
function isLoggedIn() {
    return sessionStorage.getItem('currentUser') !== null;
}

// Get current user
function getCurrentUser() {
    const user = sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

// Logout user
function logoutUser() {
    sessionStorage.removeItem('currentUser');
}

// Mark voter as voted
function markAsVoted(voterId) {
    const voters = JSON.parse(localStorage.getItem('voters'));
    const voterIndex = voters.findIndex(v => v.id === voterId);
    
    if (voterIndex !== -1) {
        voters[voterIndex].hasVoted = true;
        localStorage.setItem('voters', JSON.stringify(voters));
        
        // Update current user in session
        const currentUser = getCurrentUser();
        if (currentUser && currentUser.id === voterId) {
            currentUser.hasVoted = true;
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
        
        return true;
    }
    
    return false;
}

// Check if voter has already voted
function hasVoted(voterId) {
    const voters = JSON.parse(localStorage.getItem('voters'));
    const voter = voters.find(v => v.id === voterId);
    return voter ? voter.hasVoted : false;
}
