// Election and voting logic

// Initialize candidates in localStorage if they don't exist
if (!localStorage.getItem('candidates')) {
    const defaultCandidates = [
        { id: 1, name: 'Narendra Modi', party: 'Bharatiya Janata Party', votes: 0 },
        { id: 2, name: 'Mamata Banerjee', party: 'All India Trinamool Congress', votes: 0 },
        { id: 3, name: 'Arvind Kejriwal', party: 'Aam Aadmi Party', votes: 0 },
        { id: 4, name: 'Rahul Gandhi', party: 'Indian National Congress', votes: 0 },
        { id: 5, name: 'Nitin Gadkari', party: 'Bharatiya Janata Party', votes: 0 },
        { id: 6, name: 'Akhilesh Yadav', party: 'Samajwadi Party', votes: 0 },
        { id: 7, name: 'Uddhav Thackeray', party: 'Shiv Sena', votes: 0 },
        { id: 8, name: 'Naveen Patnaik', party: 'Biju Janata Dal', votes: 0 }
    ];
    localStorage.setItem('candidates', JSON.stringify(defaultCandidates));
}

// Get all candidates
function getCandidates() {
    return JSON.parse(localStorage.getItem('candidates') || '[]');
}

// Add a new candidate (admin only)
function addCandidate(name, party) {
    const candidates = getCandidates();
    const newId = candidates.length > 0 ? Math.max(...candidates.map(c => c.id)) + 1 : 1;
    
    candidates.push({
        id: newId,
        name: name,
        party: party,
        votes: 0
    });
    
    localStorage.setItem('candidates', JSON.stringify(candidates));
    return true;
}

// Cast a vote for a candidate
function castVote(candidateId, voterId) {
    const candidates = getCandidates();
    const candidateIndex = candidates.findIndex(c => c.id === candidateId);
    
    if (candidateIndex === -1) {
        return { success: false, message: 'Candidate not found' };
    }
    
    // Check if voter has already voted
    if (hasVoted(voterId)) {
        return { success: false, message: 'You have already voted' };
    }
    
    // Record the vote
    candidates[candidateIndex].votes++;
    localStorage.setItem('candidates', JSON.stringify(candidates));
    
    // Mark voter as voted
    markAsVoted(voterId);
    
    return { success: true, message: 'Vote recorded successfully' };
}

// Get election results
function getResults() {
    const candidates = getCandidates();
    const totalVotes = candidates.reduce((sum, candidate) => sum + candidate.votes, 0);
    
    // Add percentage to each candidate
    const results = candidates.map(candidate => ({
        ...candidate,
        percentage: totalVotes > 0 ? Math.round((candidate.votes / totalVotes) * 100) : 0
    }));
    
    // Sort by number of votes (descending)
    return results.sort((a, b) => b.votes - a.votes);
}

// Reset the election (admin only)
function resetElection() {
    const candidates = getCandidates().map(candidate => ({
        ...candidate,
        votes: 0
    }));
    
    localStorage.setItem('candidates', JSON.stringify(candidates));
    
    // Reset all voters' hasVoted status
    const voters = JSON.parse(localStorage.getItem('voters') || '[]');
    const updatedVoters = voters.map(voter => ({
        ...voter,
        hasVoted: false
    }));
    
    localStorage.setItem('voters', JSON.stringify(updatedVoters));
    
    return true;
}

// Render candidates for voting
function renderCandidates(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const candidates = getCandidates();
    
    container.innerHTML = '';
    
    if (candidates.length === 0) {
        container.innerHTML = '<p>No candidates available.</p>';
        return;
    }
    
    candidates.forEach(candidate => {
        const card = document.createElement('div');
        card.className = 'candidate-card';
        card.dataset.id = candidate.id;
        card.onclick = function() {
            // Deselect all candidates
            document.querySelectorAll('.candidate-card').forEach(el => {
                el.classList.remove('selected');
            });
            // Select clicked candidate
            this.classList.add('selected');
            // Enable submit button
            document.getElementById('submit-vote').disabled = false;
        };
        
        card.innerHTML = `
            <h3>${candidate.name}</h3>
            <p>${candidate.party}</p>
        `;
        
        container.appendChild(card);
    });
}

// Render election results
function renderResults(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const results = getResults();
    const totalVotes = results.reduce((sum, candidate) => sum + candidate.votes, 0);
    
    container.innerHTML = `
        <div class="results-header">
            <h3>Total Votes: ${totalVotes}</h3>
        </div>
    `;
    
    results.forEach(candidate => {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        
        resultItem.innerHTML = `
            <div class="candidate-info">
                <h4>${candidate.name}</h4>
                <p>${candidate.party}</p>
            </div>
            <div class="vote-info">
                <div>${candidate.votes} votes (${candidate.percentage}%)</div>
                <div class="result-bar" style="width: ${candidate.percentage}%;"></div>
            </div>
        `;
        
        container.appendChild(resultItem);
    });
}
