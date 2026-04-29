// Fruit Comparison Tool JavaScript
let fruitsData = [];

// Load fruits data
async function loadFruits() {
    try {
        const response = await fetch('../data/fruits.json');
        fruitsData = await response.json();
        populateFruitSelects();
    } catch (error) {
        console.error('Error loading fruits:', error);
        alert('Error loading fruit data. Please try again later.');
    }
}

// Populate both fruit select dropdowns
function populateFruitSelects() {
    const select1 = document.getElementById('fruit1');
    const select2 = document.getElementById('fruit2');
    
    if (!select1 || !select2) return;

    fruitsData.forEach(fruit => {
        const option1 = document.createElement('option');
        const option2 = document.createElement('option');
        
        option1.value = fruit.id;
        option1.textContent = `${fruit.name} (${fruit.rarity})`;
        option2.value = fruit.id;
        option2.textContent = `${fruit.name} (${fruit.rarity})`;
        
        select1.appendChild(option1);
        select2.appendChild(option2);
    });
}

// Compare two fruits
function compareFruits() {
    const fruit1Id = document.getElementById('fruit1').value;
    const fruit2Id = document.getElementById('fruit2').value;
    const resultDiv = document.getElementById('comparisonResult');

    if (!fruit1Id || !fruit2Id) {
        alert('Please select both fruits to compare');
        return;
    }

    if (fruit1Id === fruit2Id) {
        alert('Please select two different fruits');
        return;
    }

    const fruit1 = fruitsData.find(f => f.id === fruit1Id);
    const fruit2 = fruitsData.find(f => f.id === fruit2Id);

    if (!fruit1 || !fruit2) return;

    // Render comparison
    renderComparison(fruit1, fruit2);
    resultDiv.classList.remove('hidden');
    
    // Scroll to results
    resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Render comparison results
function renderComparison(fruit1, fruit2) {
    // Fruit 1
    document.getElementById('fruit1Name').textContent = fruit1.name;
    document.getElementById('fruit1Rarity').textContent = fruit1.rarity;
    document.getElementById('fruit1Rarity').className = `rarity-badge rarity-${fruit1.rarity.toLowerCase()}`;
    
    setStatBar('fruit1PvP', fruit1.pvpRating);
    document.getElementById('fruit1PvPVal').textContent = fruit1.pvpRating;
    
    setStatBar('fruit1PvE', fruit1.pveRating);
    document.getElementById('fruit1PvEVal').textContent = fruit1.pveRating;
    
    setStatBar('fruit1Farm', fruit1.farmingRating);
    document.getElementById('fruit1FarmVal').textContent = fruit1.farmingRating;
    
    setStatBar('fruit1Boss', fruit1.bossingRating);
    document.getElementById('fruit1BossVal').textContent = fruit1.bossingRating;
    
    setStatBar('fruit1Mob', fruit1.mobility);
    document.getElementById('fruit1MobVal').textContent = fruit1.mobility;
    
    document.getElementById('fruit1Diff').textContent = fruit1.difficulty;
    
    document.getElementById('fruit1Strengths').innerHTML = fruit1.strengths
        .map(s => `<li>✓ ${s}</li>`).join('');
    
    document.getElementById('fruit1Weaknesses').innerHTML = fruit1.weaknesses
        .map(w => `<li>✗ ${w}</li>`).join('');

    // Fruit 2
    document.getElementById('fruit2Name').textContent = fruit2.name;
    document.getElementById('fruit2Rarity').textContent = fruit2.rarity;
    document.getElementById('fruit2Rarity').className = `rarity-badge rarity-${fruit2.rarity.toLowerCase()}`;
    
    setStatBar('fruit2PvP', fruit2.pvpRating);
    document.getElementById('fruit2PvPVal').textContent = fruit2.pvpRating;
    
    setStatBar('fruit2PvE', fruit2.pveRating);
    document.getElementById('fruit2PvEVal').textContent = fruit2.pveRating;
    
    setStatBar('fruit2Farm', fruit2.farmingRating);
    document.getElementById('fruit2FarmVal').textContent = fruit2.farmingRating;
    
    setStatBar('fruit2Boss', fruit2.bossingRating);
    document.getElementById('fruit2BossVal').textContent = fruit2.bossingRating;
    
    setStatBar('fruit2Mob', fruit2.mobility);
    document.getElementById('fruit2MobVal').textContent = fruit2.mobility;
    
    document.getElementById('fruit2Diff').textContent = fruit2.difficulty;
    
    document.getElementById('fruit2Strengths').innerHTML = fruit2.strengths
        .map(s => `<li>✓ ${s}</li>`).join('');
    
    document.getElementById('fruit2Weaknesses').innerHTML = fruit2.weaknesses
        .map(w => `<li>✗ ${w}</li>`).join('');

    // Calculate winner
    const score1 = calculateOverallScore(fruit1);
    const score2 = calculateOverallScore(fruit2);
    
    const winnerIndicator = document.getElementById('winnerIndicator');
    const winnerText = document.getElementById('winnerText');
    
    if (score1 > score2) {
        winnerIndicator.className = 'winner-indicator winner-1';
        winnerText.textContent = `${fruit1.name} wins!`;
    } else if (score2 > score1) {
        winnerIndicator.className = 'winner-indicator winner-2';
        winnerText.textContent = `${fruit2.name} wins!`;
    } else {
        winnerIndicator.className = 'winner-indicator tie';
        winnerText.textContent = "It's a tie!";
    }

    // Verdict
    generateVerdict(fruit1, fruit2, score1, score2);
}

// Set stat bar width and color
function setStatBar(elementId, value) {
    const bar = document.getElementById(elementId);
    if (!bar) return;
    
    bar.style.width = `${value}%`;
    
    if (value >= 80) {
        bar.className = 'stat-bar stat-high';
    } else if (value >= 60) {
        bar.className = 'stat-bar stat-medium';
    } else {
        bar.className = 'stat-bar stat-low';
    }
}

// Calculate overall score (weighted average)
function calculateOverallScore(fruit) {
    // Weights can be adjusted based on meta importance
    const weights = {
        pvp: 0.35,
        pve: 0.25,
        farming: 0.20,
        bossing: 0.20
    };
    
    return (
        fruit.pvpRating * weights.pvp +
        fruit.pveRating * weights.pve +
        fruit.farmingRating * weights.farming +
        fruit.bossingRating * weights.bossing
    );
}

// Generate verdict text
function generateVerdict(fruit1, fruit2, score1, score2) {
    const verdictText = document.getElementById('verdictText');
    const bestForList = document.getElementById('bestForList');
    
    // Determine strengths of each fruit
    const fruit1Best = getBestCategory(fruit1);
    const fruit2Best = getBestCategory(fruit2);
    
    let verdict = '';
    
    if (Math.abs(score1 - score2) < 5) {
        verdict = `These fruits are very close in overall power! ${fruit1.name} excels at ${fruit1Best}, while ${fruit2.name} is better for ${fruit2Best}. Choose based on your preferred playstyle.`;
    } else if (score1 > score2) {
        verdict = `${fruit1.name} is the stronger choice overall, particularly in ${fruit1Best}. However, ${fruit2.name} may still be better if you focus on ${fruit2Best}.`;
    } else {
        verdict = `${fruit2.name} is the stronger choice overall, particularly in ${fruit2Best}. However, ${fruit1.name} may still be better if you focus on ${fruit1Best}.`;
    }
    
    verdictText.textContent = verdict;
    
    // Best for list
    bestForList.innerHTML = `
        <li><strong>${fruit1.name}:</strong> ${fruit1Best} (${getCategoryValue(fruit1, fruit1Best)} rating)</li>
        <li><strong>${fruit2.name}:</strong> ${fruit2Best} (${getCategoryValue(fruit2, fruit2Best)} rating)</li>
        ${fruit1.dataStatus === 'sample' || fruit2.dataStatus === 'sample' 
            ? '<li class="disclaimer">⚠ Ratings are based on sample data and may change</li>' 
            : ''}
    `;
}

// Get best category for a fruit
function getBestCategory(fruit) {
    const categories = {
        'PvP': fruit.pvpRating,
        'PvE': fruit.pveRating,
        'Farming': fruit.farmingRating,
        'Bossing': fruit.bossingRating
    };
    
    return Object.entries(categories)
        .reduce((a, b) => a[1] > b[1] ? a : b)[0];
}

// Get category value
function getCategoryValue(fruit, category) {
    const map = {
        'PvP': fruit.pvpRating,
        'PvE': fruit.pveRating,
        'Farming': fruit.farmingRating,
        'Bossing': fruit.bossingRating
    };
    return map[category];
}

// Modal functions (shared)
function openSubmitModal(category) {
    document.getElementById('submitCategory').value = category;
    document.getElementById('submitModal').classList.remove('hidden');
}

function closeSubmitModal() {
    document.getElementById('submitModal').classList.add('hidden');
}

// Form submission
document.getElementById('submitForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you for your submission! This feature will be connected to a backend service soon.');
    closeSubmitModal();
});

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadFruits);
} else {
    loadFruits();
}
