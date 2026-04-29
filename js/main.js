// Sailor Piece Guide - Main JavaScript

// Data loader utility
async function loadData(filename) {
  try {
    const response = await fetch(`data/${filename}`);
    return await response.json();
  } catch (error) {
    console.error(`Error loading ${filename}:`, error);
    return null;
  }
}

// Mobile menu toggle
document.addEventListener('DOMContentLoaded', () => {
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');

  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }

  // Initialize search if on homepage
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    initSearch(searchInput);
  }

  // Initialize calculator if on calculator page
  const calcForm = document.getElementById('calc-form');
  if (calcForm) {
    initCalculator();
  }

  // Initialize build planner if on builds page
  const plannerForm = document.getElementById('planner-form');
  if (plannerForm) {
    initBuildPlanner();
  }

  // Load and display data for specific pages
  loadPageData();
});

// Search functionality
function initSearch(searchInput) {
  let allData = [];

  // Load all data for search
  Promise.all([
    loadData('fruits.json'),
    loadData('races.json'),
    loadData('clans.json'),
    loadData('bloodlines.json'),
    loadData('builds.json')
  ]).then(([fruits, races, clans, bloodlines, builds]) => {
    if (fruits?.fruits) allData.push(...fruits.fruits.map(i => ({ ...i, category: 'Fruit' })));
    if (races?.races) allData.push(...races.races.map(i => ({ ...i, category: 'Race' })));
    if (clans?.clans) allData.push(...clans.clans.map(i => ({ ...i, category: 'Clan' })));
    if (bloodlines?.bloodlines) allData.push(...bloodlines.bloodlines.map(i => ({ ...i, category: 'Bloodline' })));
    if (builds?.builds) allData.push(...builds.builds.map(i => ({ ...i, category: 'Build' })));
  });

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    if (query.length < 2) return;

    const results = allData.filter(item => 
      item.name?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query)
    );

    displaySearchResults(results);
  });
}

function displaySearchResults(results) {
  const container = document.getElementById('search-results');
  if (!container) return;

  if (results.length === 0) {
    container.innerHTML = '<p class="text-center" style="color: var(--text-secondary);">No results found</p>';
    return;
  }

  container.innerHTML = results.slice(0, 10).map(item => `
    <div class="data-card" style="margin-bottom: 1rem;">
      <h3>${item.name} <span class="rarity-badge rarity-${item.rarity?.toLowerCase() || 'common'}">${item.rarity || 'N/A'}</span></h3>
      <p>${item.description || 'No description available'}</p>
      <small style="color: var(--accent-color);">${item.category}</small>
    </div>
  `).join('');
}

// Calculator functionality
function initCalculator() {
  const form = document.getElementById('calc-form');
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const baseChance = parseFloat(document.getElementById('base-chance').value) || 0;
    const luckMultiplier = parseFloat(document.getElementById('luck-multiplier').value) || 1;
    const gamepassBonus = document.getElementById('gamepass-bonus').checked ? 1.25 : 1;
    const eventBonus = parseFloat(document.getElementById('event-bonus').value) || 1;
    
    // Calculate final chance
    let finalChance = baseChance * luckMultiplier * gamepassBonus * eventBonus;
    
    // Cap at 100%
    if (finalChance > 100) finalChance = 100;
    
    displayCalculationResult(baseChance, finalChance, luckMultiplier, gamepassBonus, eventBonus);
  });
}

function displayCalculationResult(baseChance, finalChance, luckMult, gamepassMult, eventMult) {
  const resultBox = document.getElementById('calc-result');
  if (!resultBox) return;

  resultBox.innerHTML = `
    <h3>Final Drop Chance</h3>
    <div class="result-value">${finalChance.toFixed(2)}%</div>
    <div class="result-details">
      <p>Base Chance: ${baseChance}%</p>
      <p>Luck Multiplier: x${luckMult}</p>
      <p>Gamepass Bonus: x${gamepassMult}</p>
      <p>Event Bonus: x${eventMult}</p>
      <p style="margin-top: 1rem; color: var(--gold);">
        Estimated drops per 100 attempts: ${(finalChance).toFixed(0)}
      </p>
    </div>
  `;
}

// Build Planner functionality
async function initBuildPlanner() {
  const form = document.getElementById('planner-form');
  
  // Populate dropdowns
  await populateBuildDropdowns();
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const fruit = document.getElementById('plan-fruit').value;
    const race = document.getElementById('plan-race').value;
    const clan = document.getElementById('plan-clan').value;
    const bloodline = document.getElementById('plan-bloodline').value;
    
    analyzeBuild(fruit, race, clan, bloodline);
  });
}

async function populateBuildDropdowns() {
  const [fruits, races, clans, bloodlines] = await Promise.all([
    loadData('fruits.json'),
    loadData('races.json'),
    loadData('clans.json'),
    loadData('bloodlines.json')
  ]);

  const fillSelect = (id, data, key) => {
    const select = document.getElementById(id);
    if (!select || !data) return;
    
    select.innerHTML = '<option value="">Select...</option>';
    data[key]?.forEach(item => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.name;
      select.appendChild(option);
    });
  };

  fillSelect('plan-fruit', fruits, 'fruits');
  fillSelect('plan-race', races, 'races');
  fillSelect('plan-clan', clans, 'clans');
  fillSelect('plan-bloodline', bloodlines, 'bloodlines');
}

async function analyzeBuild(fruitId, raceId, clanId, bloodlineId) {
  const [fruits, races, clans, bloodlines] = await Promise.all([
    loadData('fruits.json'),
    loadData('races.json'),
    loadData('clans.json'),
    loadData('bloodlines.json')
  ]);

  const fruit = fruits?.fruits?.find(f => f.id === fruitId);
  const race = races?.races?.find(r => r.id === raceId);
  const clan = clans?.clans?.find(c => c.id === clanId);
  const bloodline = bloodlines?.bloodlines?.find(b => b.id === bloodlineId);

  // Calculate scores
  let pvpScore = 5;
  let pveScore = 5;
  let farmScore = 5;

  if (fruit) {
    pvpScore += (fruit.pvpValue - 5) * 0.4;
    pveScore += (fruit.pveValue - 5) * 0.4;
    farmScore += (fruit.farmingValue - 5) * 0.4;
  }

  if (race) {
    pvpScore += (race.pvpValue - 5) * 0.2;
    pveScore += (race.pveValue - 5) * 0.2;
  }

  // Normalize scores
  pvpScore = Math.min(10, Math.max(1, pvpScore));
  pveScore = Math.min(10, Math.max(1, pveScore));
  farmScore = Math.min(10, Math.max(1, farmScore));

  // Generate suggestions
  const suggestions = generateSuggestions(fruit, race, clan, bloodline);

  displayBuildResult(pvpScore, pveScore, farmScore, suggestions, fruit, race, clan, bloodline);
}

function generateSuggestions(fruit, race, clan, bloodline) {
  const suggestions = [];

  // Fruit-based suggestions
  if (fruit?.type === 'Logia') {
    suggestions.push('Focus on Devil Fruit stats for maximum damage');
    suggestions.push('Armament Haki recommended to counter other Logias');
  } else if (fruit?.type.includes('Zoan')) {
    suggestions.push('Hybrid build with melee and fruit stats works well');
    suggestions.push('Great for close-combat PvP');
  }

  // Race-based suggestions
  if (race?.id === 'giant') {
    suggestions.push('High defense allows aggressive playstyle');
  } else if (race?.id === 'mink') {
    suggestions.push('Speed bonus complements fast-paced builds');
  }

  // Bloodline suggestions
  if (bloodline?.id === 'conquerors-haki') {
    suggestions.push('Excellent for crowd control in PvE');
  }

  if (suggestions.length === 0) {
    suggestions.push('Balanced stat distribution recommended');
    suggestions.push('Experiment to find your preferred playstyle');
  }

  return suggestions;
}

function displayBuildResult(pvp, pve, farm, suggestions, fruit, race, clan, bloodline) {
  const resultDiv = document.getElementById('plan-result');
  if (!resultDiv) return;

  resultDiv.innerHTML = `
    <h3 style="color: var(--accent-color); margin-bottom: 1rem;">Build Analysis</h3>
    <div style="display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.5rem;">
      ${fruit ? `<span class="rarity-badge rarity-${fruit.rarity?.toLowerCase()}">${fruit.name}</span>` : ''}
      ${race ? `<span class="rarity-badge rarity-${race.rarity?.toLowerCase()}">${race.name}</span>` : ''}
      ${clan ? `<span class="rarity-badge rarity-${clan.rarity?.toLowerCase()}">${clan.name}</span>` : ''}
      ${bloodline ? `<span class="rarity-badge rarity-${bloodline.rarity?.toLowerCase()}">${bloodline.name}</span>` : ''}
    </div>
    <div class="plan-score">
      <div class="score-item">
        <div class="label">PvP Value</div>
        <div class="value">${pvp.toFixed(1)}/10</div>
      </div>
      <div class="score-item">
        <div class="label">PvE Value</div>
        <div class="value">${pve.toFixed(1)}/10</div>
      </div>
      <div class="score-item">
        <div class="label">Farming Value</div>
        <div class="value">${farm.toFixed(1)}/10</div>
      </div>
    </div>
    <div style="background: var(--card-bg); padding: 1rem; border-radius: 8px;">
      <h4 style="color: var(--text-secondary); margin-bottom: 0.5rem;">Suggested Strategy:</h4>
      <ul style="list-style: none; color: var(--text-primary);">
        ${suggestions.map(s => `<li style="margin-bottom: 0.5rem;">→ ${s}</li>`).join('')}
      </ul>
    </div>
  `;
}

// Page-specific data loading
async function loadPageData() {
  const pageType = document.body.dataset.page;
  if (!pageType) return;

  const data = await loadData(`${pageType}.json`);
  if (!data) return;

  const grid = document.getElementById('data-grid');
  if (!grid) return;

  const key = Object.keys(data).find(k => Array.isArray(data[k]));
  if (!key) return;

  grid.innerHTML = data[key].map(item => createDataCard(item, pageType)).join('');
}

function createDataCard(item, type) {
  const rarity = item.rarity?.toLowerCase() || 'common';
  
  let content = `
    <div class="data-card">
      <h3>
        ${item.name}
        ${item.rarity ? `<span class="rarity-badge rarity-${rarity}">${item.rarity}</span>` : ''}
      </h3>
      <p>${item.description || 'No description available'}</p>
  `;

  if (type === 'fruits') {
    content += `
      <div style="margin-top: 1rem;">
        <div>Type: ${item.type || 'Unknown'}</div>
        <div style="margin-top: 0.5rem;">
          <small>PvP: ${item.pvpValue || '?'}/10</small>
          <small style="float: right;">PvE: ${item.pveValue || '?'}/10</small>
        </div>
      </div>
    `;
  }

  if (item.strengths || item.weaknesses) {
    content += `
      <div class="strengths-weaknesses">
        ${item.strengths ? `
          <div class="strengths">
            <strong>Strengths</strong>
            <ul>${item.strengths.map(s => `<li>${s}</li>`).join('')}</ul>
          </div>
        ` : ''}
        ${item.weaknesses ? `
          <div class="weaknesses">
            <strong>Weaknesses</strong>
            <ul>${item.weaknesses.map(w => `<li>${w}</li>`).join('')}</ul>
          </div>
        ` : ''}
      </div>
    `;
  }

  content += '</div>';
  return content;
}
