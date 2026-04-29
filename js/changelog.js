// Changelog & Updates JavaScript
let changelogData = [];
let fruitsData = [];

// Load changelog data
async function loadChangelog() {
    try {
        const [changelogRes, fruitsRes] = await Promise.all([
            fetch('../data/changelog.json'),
            fetch('../data/fruits.json')
        ]);
        
        changelogData = await changelogRes.json();
        fruitsData = await fruitsRes.json();
        
        renderLatestUpdate();
        renderTimeline();
        renderMetaSummary();
    } catch (error) {
        console.error('Error loading changelog:', error);
        document.getElementById('updateTimeline').innerHTML = '<p>Error loading update data. Please try again later.</p>';
    }
}

// Render latest update (featured)
function renderLatestUpdate() {
    const container = document.getElementById('latestUpdate');
    if (!container || changelogData.length === 0) return;

    const latest = changelogData[0]; // Assuming sorted by date descending
    
    const changeTypeIcons = {
        'buff': '📈',
        'nerf': '📉',
        'new': '✨',
        'fix': '🔧',
        'event': '🎉'
    };

    container.innerHTML = `
        <div class="update-header">
            <span class="version-badge">v${latest.version}</span>
            <span class="update-date">${formatDate(latest.date)}</span>
        </div>
        <h3>${latest.title}</h3>
        <div class="changes-list">
            ${latest.changes.map(change => `
                <div class="change-item change-${change.type}">
                    <span class="change-icon">${changeTypeIcons[change.type] || '•'}</span>
                    <div class="change-content">
                        <strong>${change.target}</strong>
                        <p>${change.description}</p>
                    </div>
                </div>
            `).join('')}
        </div>
        <div class="meta-impact">
            <h4>🎯 Meta Impact:</h4>
            <p>${latest.metaImpact}</p>
        </div>
        ${latest.dataStatus === 'sample' ? '<span class="data-status-badge">⚠ Sample Data</span>' : '<span class="data-status-badge verified">✓ Verified</span>'}
    `;
}

// Render update timeline
function renderTimeline() {
    const container = document.getElementById('updateTimeline');
    if (!container) return;

    container.innerHTML = changelogData.map((update, index) => `
        <div class="timeline-item">
            <div class="timeline-marker">${index === 0 ? '🔥' : '📝'}</div>
            <div class="timeline-content">
                <div class="timeline-header">
                    <span class="version-badge">v${update.version}</span>
                    <span class="update-date">${formatDate(update.date)}</span>
                </div>
                <h4>${update.title}</h4>
                <ul class="timeline-changes">
                    ${update.changes.slice(0, 3).map(change => `
                        <li class="change-${change.type}">
                            <strong>${change.target}:</strong> ${change.description}
                        </li>
                    `).join('')}
                    ${update.changes.length > 3 ? `<li class="more-changes">+${update.changes.length - 3} more changes...</li>` : ''}
                </ul>
                <p class="meta-impact-small"><strong>Meta:</strong> ${update.metaImpact}</p>
            </div>
        </div>
    `).join('');
}

// Render meta summary from latest patch
function renderMetaSummary() {
    if (fruitsData.length === 0) return;

    // Sort fruits by ratings
    const topPvP = [...fruitsData]
        .sort((a, b) => b.pvpRating - a.pvpRating)
        .slice(0, 5);
    
    const topFarm = [...fruitsData]
        .sort((a, b) => b.farmingRating - a.farmingRating)
        .slice(0, 5);
    
    const topBoss = [...fruitsData]
        .sort((a, b) => b.bossingRating - a.bossingRating)
        .slice(0, 5);

    document.getElementById('topPvPFruits').innerHTML = topPvP
        .map((f, i) => `<li>#${i + 1} ${f.name} <span class="rating-tag">${f.pvpRating}</span></li>`)
        .join('');

    document.getElementById('topFarmFruits').innerHTML = topFarm
        .map((f, i) => `<li>#${i + 1} ${f.name} <span class="rating-tag">${f.farmingRating}</span></li>`)
        .join('');

    document.getElementById('topBossFruits').innerHTML = topBoss
        .map((f, i) => `<li>#${i + 1} ${f.name} <span class="rating-tag">${f.bossingRating}</span></li>`)
        .join('');
}

// Format date helper
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Notify form submission (placeholder)
document.getElementById('notifyForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = e.target.querySelector('input[type="email"]').value;
    
    // Placeholder - integrate with email service later
    alert(`Thanks! We'll notify ${email} when new updates are released.`);
    e.target.reset();
});

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadChangelog);
} else {
    loadChangelog();
}
