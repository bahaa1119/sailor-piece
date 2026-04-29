// Boss & Raid Guide JavaScript
let bossesData = [];

// Load bosses data
async function loadBosses() {
    try {
        const response = await fetch('../data/bosses.json');
        bossesData = await response.json();
        renderBossList(bossesData);
        populateBossSelect();
    } catch (error) {
        console.error('Error loading bosses:', error);
        document.getElementById('bossList').innerHTML = '<p>Error loading boss data. Please try again later.</p>';
    }
}

// Render boss list
function renderBossList(bosses, filter = 'all') {
    const container = document.getElementById('bossList');
    if (!container) return;

    const filtered = filter === 'all' 
        ? bosses 
        : bosses.filter(b => filter === 'raid' ? b.players : !b.players);

    if (filtered.length === 0) {
        container.innerHTML = '<p>No bosses found matching your filter.</p>';
        return;
    }

    container.innerHTML = filtered.map(boss => `
        <div class="boss-card" data-type="${boss.players ? 'raid' : 'boss'}">
            <div class="boss-header">
                <h3>${boss.name}</h3>
                <span class="type-badge">${boss.players ? '👥 Raid' : '⚔️ Boss'}</span>
            </div>
            <div class="boss-info">
                <p><strong>Location:</strong> ${boss.location}</p>
                <p><strong>Level:</strong> ${boss.level}</p>
                ${boss.hp ? `<p><strong>HP:</strong> ${boss.hp.toLocaleString()}</p>` : ''}
                ${boss.players ? `<p><strong>Players:</strong> ${boss.players}</p>` : ''}
            </div>
            <div class="boss-drops">
                <h4>Drops:</h4>
                <ul>
                    ${boss.drops.map(drop => `
                        <li>
                            <span class="rarity-${drop.rarity}">${drop.item}</span>
                            <span class="drop-chance">${(drop.chance * 100).toFixed(1)}%</span>
                        </li>
                    `).join('')}
                </ul>
            </div>
            <div class="boss-weaknesses">
                <h4>Weaknesses:</h4>
                <div class="tag-container">
                    ${boss.weaknesses.map(w => `<span class="tag tag-weak">${w}</span>`).join('')}
                </div>
            </div>
            <button class="btn btn-secondary btn-small" onclick="showBossStrategy('${boss.id}')">View Strategy</button>
        </div>
    `).join('');
}

// Populate boss select dropdown
function populateBossSelect() {
    const select = document.getElementById('bossSelect');
    if (!select) return;

    bossesData.forEach(boss => {
        const option = document.createElement('option');
        option.value = boss.id;
        option.textContent = `${boss.name} (${boss.players ? 'Raid' : 'Boss'})`;
        select.appendChild(option);
    });

    select.addEventListener('change', showCounterPicker);
}

// Show counter picker results
function showCounterPicker() {
    const select = document.getElementById('bossSelect');
    const resultDiv = document.getElementById('counterResult');
    
    if (!select.value || !resultDiv) return;

    const boss = bossesData.find(b => b.id === select.value);
    if (!boss) return;

    document.getElementById('counterFruits').innerHTML = boss.recommendedFruits
        .map(f => `<li>🍇 ${f}</li>`).join('');
    
    document.getElementById('counterBuilds').innerHTML = boss.recommendedBuilds
        .map(b => `<li>⚔️ ${b}</li>`).join('');
    
    document.getElementById('counterStrategy').textContent = boss.strategy;
    
    resultDiv.classList.remove('hidden');
}

// Show boss strategy modal (simplified - could be expanded)
function showBossStrategy(bossId) {
    const boss = bossesData.find(b => b.id === bossId);
    if (!boss) return;

    alert(`Strategy for ${boss.name}:\n\n${boss.strategy}\n\nRecommended Fruits: ${boss.recommendedFruits.join(', ')}\nRecommended Builds: ${boss.recommendedBuilds.join(', ')}`);
}

// Filter functionality
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderBossList(bossesData, btn.dataset.filter);
    });
});

// Modal functions
function openSubmitModal(category) {
    document.getElementById('submitCategory').value = category;
    document.getElementById('submitModal').classList.remove('hidden');
}

function closeSubmitModal() {
    document.getElementById('submitModal').classList.add('hidden');
}

// Form submission (placeholder - integrate with Discord webhook or Google Sheets)
document.getElementById('submitForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you for your submission! This feature will be connected to a backend service soon.');
    closeSubmitModal();
});

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadBosses);
} else {
    loadBosses();
}
