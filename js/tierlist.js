// Tier List Page JavaScript

document.addEventListener('DOMContentLoaded', () => {
  initTierList();
});

async function initTierList() {
  const fruitsData = await loadData('fruits.json');
  if (!fruitsData?.fruits) return;

  // Calculate tier for each fruit
  const fruitsWithTiers = fruitsData.fruits.map(fruit => ({
    ...fruit,
    overallScore: calculateOverallScore(fruit),
    tier: calculateTier(fruit)
  }));

  // Sort by score
  fruitsWithTiers.sort((a, b) => b.overallScore - a.overallScore);

  // Render tier list
  renderTierList(fruitsWithTiers);

  // Setup filters
  setupTierFilters(fruitsWithTiers);
  setupModeFilters(fruitsWithTiers);
}

function calculateOverallScore(fruit) {
  // Weighted average based on all ratings
  const weights = {
    pvpRating: 0.35,
    pveRating: 0.25,
    farmingRating: 0.2,
    bossingRating: 0.1,
    mobility: 0.1
  };

  let score = 0;
  score += (fruit.pvpRating || 5) * weights.pvpRating;
  score += (fruit.pveRating || 5) * weights.pveRating;
  score += (fruit.farmingRating || 5) * weights.farmingRating;
  score += (fruit.bossingRating || 5) * weights.bossingRating;
  score += (fruit.mobility || 5) * weights.mobility;

  return score;
}

function calculateTier(fruit) {
  const score = calculateOverallScore(fruit);
  
  if (score >= 9) return 'S';
  if (score >= 7.5) return 'A';
  if (score >= 6) return 'B';
  if (score >= 4.5) return 'C';
  return 'D';
}

function renderTierList(fruits) {
  const container = document.getElementById('tier-list-content');
  if (!container) return;

  const tiers = ['S', 'A', 'B', 'C', 'D'];
  
  let html = '';
  
  tiers.forEach(tier => {
    const tierFruits = fruits.filter(f => f.tier === tier);
    
    if (tierFruits.length > 0) {
      html += `
        <div class="tier-row tier-${tier.toLowerCase()}">
          <div class="tier-label">
            <span class="tier-badge-large">${tier}</span>
            <span class="tier-name">${getTierName(tier)}</span>
          </div>
          <div class="tier-fruits">
            ${tierFruits.map(fruit => createFruitCard(fruit)).join('')}
          </div>
        </div>
      `;
    }
  });

  container.innerHTML = html;
}

function getTierName(tier) {
  const names = {
    'S': 'God Tier',
    'A': 'Excellent',
    'B': 'Good',
    'C': 'Average',
    'D': 'Weak'
  };
  return names[tier] || tier;
}

function createFruitCard(fruit) {
  const rarity = fruit.rarity?.toLowerCase() || 'common';
  const dataStatusBadge = fruit.dataStatus === 'verified' ? '' : '<span class="sample-badge">⚠ Sample</span>';
  
  return `
    <div class="tier-fruit-card" data-fruit-id="${fruit.id}">
      <div class="fruit-header">
        <h4>${fruit.name}</h4>
        ${dataStatusBadge}
      </div>
      <span class="rarity-badge rarity-${rarity}">${fruit.rarity}</span>
      <span class="type-badge">${fruit.type}</span>
      <div class="fruit-stats-mini">
        <span title="PvP">⚔️ ${fruit.pvpRating || '?'}</span>
        <span title="PvE">👾 ${fruit.pveRating || '?'}</span>
        <span title="Farming">🌾 ${fruit.farmingRating || '?'}</span>
        <span title="Mobility">💨 ${fruit.mobility || '?'}</span>
      </div>
      <div class="fruit-score">
        Score: ${fruit.overallScore.toFixed(1)}
      </div>
    </div>
  `;
}

function setupTierFilters(fruits) {
  const filterBtns = document.querySelectorAll('.tier-filters .filter-btn');
  
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active state
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const tier = btn.dataset.tier;
      filterTierList(fruits, tier);
    });
  });
}

function setupModeFilters(fruits) {
  const checkboxes = document.querySelectorAll('.mode-filters input[type="checkbox"]');
  
  checkboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      const activeTier = document.querySelector('.tier-filters .filter-btn.active').dataset.tier;
      filterTierList(fruits, activeTier);
    });
  });
}

function filterTierList(fruits, tierFilter) {
  const pvpFocus = document.getElementById('filter-pvp')?.checked;
  const pveFocus = document.getElementById('filter-pve')?.checked;
  const farmFocus = document.getElementById('filter-farm')?.checked;

  let filtered = fruits;

  // Tier filter
  if (tierFilter !== 'all') {
    filtered = filtered.filter(f => f.tier === tierFilter);
  }

  // Mode filters (simplified - just re-sort based on focus)
  if (pvpFocus && !pveFocus && !farmFocus) {
    filtered.sort((a, b) => (b.pvpRating || 0) - (a.pvpRating || 0));
  } else if (pveFocus && !pvpFocus && !farmFocus) {
    filtered.sort((a, b) => (b.pveRating || 0) - (a.pveRating || 0));
  } else if (farmFocus && !pvpFocus && !pveFocus) {
    filtered.sort((a, b) => (b.farmingRating || 0) - (a.farmingRating || 0));
  } else {
    filtered.sort((a, b) => b.overallScore - a.overallScore);
  }

  renderFilteredTierList(filtered, tierFilter);
}

function renderFilteredTierList(fruits, tierFilter) {
  const container = document.getElementById('tier-list-content');
  if (!container) return;

  if (tierFilter === 'all') {
    // Re-render full tier list with sorted fruits
    const tiers = ['S', 'A', 'B', 'C', 'D'];
    
    let html = '';
    
    tiers.forEach(tier => {
      const tierFruits = fruits.filter(f => f.tier === tier);
      
      if (tierFruits.length > 0) {
        html += `
          <div class="tier-row tier-${tier.toLowerCase()}">
            <div class="tier-label">
              <span class="tier-badge-large">${tier}</span>
              <span class="tier-name">${getTierName(tier)}</span>
            </div>
            <div class="tier-fruits">
              ${tierFruits.map(fruit => createFruitCard(fruit)).join('')}
            </div>
          </div>
        `;
      }
    });

    container.innerHTML = html;
  } else {
    // Show single tier
    const tierFruits = fruits.filter(f => f.tier === tierFilter);
    
    let html = `
      <div class="tier-row tier-${tierFilter.toLowerCase()}">
        <div class="tier-label">
          <span class="tier-badge-large">${tierFilter}</span>
          <span class="tier-name">${getTierName(tierFilter)}</span>
        </div>
        <div class="tier-fruits">
          ${tierFruits.map(fruit => createFruitCard(fruit)).join('')}
        </div>
      </div>
    `;

    container.innerHTML = html;
  }
}

// Reuse loadData from main.js
async function loadData(filename) {
  try {
    const response = await fetch(`../data/${filename}`);
    return await response.json();
  } catch (error) {
    console.error(`Error loading ${filename}:`, error);
    return null;
  }
}
