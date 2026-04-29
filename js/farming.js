// Farming Locations Guide JavaScript
let farmingData = [];

// Load farming data
async function loadFarming() {
    try {
        const response = await fetch('../data/farming.json');
        farmingData = await response.json();
        renderFarmList(farmingData);
        populateFarmSelect();
    } catch (error) {
        console.error('Error loading farming data:', error);
        document.getElementById('farmList').innerHTML = '<p>Error loading farming data. Please try again later.</p>';
    }
}

// Render farming location list
function renderFarmList(locations, filter = 'all') {
    const container = document.getElementById('farmList');
    if (!container) return;

    const filtered = filter === 'all' 
        ? locations 
        : locations.filter(l => l.location === filter);

    if (filtered.length === 0) {
        container.innerHTML = '<p>No farming locations found matching your filter.</p>';
        return;
    }

    container.innerHTML = filtered.map(loc => `
        <div class="farm-card">
            <div class="farm-header">
                <h3>${loc.name}</h3>
                <span class="location-badge">${loc.location}</span>
            </div>
            <div class="farm-info">
                <p><strong>Level Range:</strong> ${loc.minLevel} - ${loc.maxLevel}</p>
                <p><strong>XP/Hour:</strong> <span class="xp-value">${loc.xpPerHour.toLocaleString()}</span></p>
            </div>
            <div class="farm-enemies">
                <h4>Enemies:</h4>
                <ul>
                    ${loc.enemies.map(enemy => `
                        <li>
                            ${enemy.name} (Lv.${enemy.level}) - ${enemy.xpPerKill} XP
                            <span class="spawn-rate">${enemy.spawnRate}</span>
                        </li>
                    `).join('')}
                </ul>
            </div>
            <div class="farm-best">
                <p><strong>Best Fruits:</strong> ${loc.bestFruits.join(', ')}</p>
                <p><strong>Best Builds:</strong> ${loc.bestBuilds.join(', ')}</p>
            </div>
            ${loc.hazards.length > 0 ? `
                <div class="farm-hazards">
                    <h4>⚠️ Hazards:</h4>
                    <ul>
                        ${loc.hazards.map(h => `<li>${h}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
            <div class="farm-tips">
                <p>💡 ${loc.tips}</p>
            </div>
            ${loc.dataStatus === 'sample' ? '<span class="data-status-badge">⚠ Sample Data</span>' : ''}
        </div>
    `).join('');
}

// Populate farm select dropdown
function populateFarmSelect() {
    const select = document.getElementById('farmLocation');
    if (!select) return;

    farmingData.forEach(loc => {
        const option = document.createElement('option');
        option.value = loc.id;
        option.textContent = `${loc.name} (${loc.location})`;
        select.appendChild(option);
    });
}

// Calculate XP efficiency
function calculateXP() {
    const locationId = document.getElementById('farmLocation').value;
    const playerLevel = parseInt(document.getElementById('playerLevel').value) || 1;
    const xpBoost = parseInt(document.getElementById('xpBoost').value) || 0;
    const resultDiv = document.getElementById('xpResult');

    if (!locationId) {
        alert('Please select a farming location');
        return;
    }

    const location = farmingData.find(l => l.id === locationId);
    if (!location) return;

    // Check if player level is in range
    const levelPenalty = playerLevel < location.minLevel ? 0.5 : 
                         playerLevel > location.maxLevel ? 0.7 : 1.0;

    const baseXP = Math.floor(location.xpPerHour * levelPenalty);
    const boostedXP = Math.floor(baseXP * (1 + xpBoost / 100));
    
    // Estimate XP needed for next level (simplified formula)
    const xpNeeded = Math.floor(1000 * Math.pow(1.15, playerLevel));
    const hoursToLevel = xpNeeded / boostedXP;

    document.getElementById('baseXP').textContent = baseXP.toLocaleString();
    document.getElementById('boostedXP').textContent = boostedXP.toLocaleString();
    
    if (hoursToLevel < 1) {
        document.getElementById('timeToLevel').textContent = `${Math.round(hoursToLevel * 60)} minutes`;
    } else {
        document.getElementById('timeToLevel').textContent = `${hoursToLevel.toFixed(1)} hours`;
    }

    resultDiv.classList.remove('hidden');
}

// Filter functionality
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderFarmList(farmingData, btn.dataset.filter);
    });
});

// Modal functions (shared with bosses page)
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
    document.addEventListener('DOMContentLoaded', loadFarming);
} else {
    loadFarming();
}
