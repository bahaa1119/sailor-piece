// Reroll Calculator JavaScript

document.addEventListener('DOMContentLoaded', () => {
  initRerollCalculator();
  populateProbabilityTable();
});

async function initRerollCalculator() {
  // Populate fruit dropdown
  await populateFruitDropdown();

  const form = document.getElementById('reroll-form');
  if (form) {
    form.addEventListener('submit', handleRerollCalculation);
  }
}

async function populateFruitDropdown() {
  const select = document.getElementById('target-fruits');
  if (!select) return;

  try {
    const response = await fetch('../data/fruits.json');
    const data = await response.json();
    
    select.innerHTML = '';
    
    if (data?.fruits) {
      data.fruits.forEach(fruit => {
        const option = document.createElement('option');
        option.value = fruit.id;
        option.textContent = `${fruit.name} (${fruit.rarity})`;
        select.appendChild(option);
      });
    }
  } catch (error) {
    console.error('Error loading fruits:', error);
  }
}

function handleRerollCalculation(e) {
  e.preventDefault();

  const totalBeli = parseFloat(document.getElementById('total-beli').value) || 0;
  const rerollCost = parseFloat(document.getElementById('reroll-cost').value) || 50000;
  const luckBoost = parseFloat(document.getElementById('luck-boost').value) || 1;
  const baseRate = parseFloat(document.getElementById('base-rate').value) || 0.5;

  // Get selected fruits
  const selectedFruits = Array.from(document.getElementById('target-fruits').selectedOptions)
    .map(opt => opt.value);

  if (rerollCost <= 0) {
    alert('Reroll cost must be greater than 0');
    return;
  }

  // Calculate total rerolls possible
  const totalRerolls = Math.floor(totalBeli / rerollCost);
  const remainingBeli = totalBeli % rerollCost;

  // Calculate success probability
  // Probability of NOT getting target in one attempt
  const numTargets = selectedFruits.length || 1;
  const adjustedRate = (baseRate * numTargets * luckBoost) / 100;
  
  // Cap at 100%
  const cappedRate = Math.min(adjustedRate, 1);
  
  // Probability of failure in one attempt
  const failRate = 1 - cappedRate;
  
  // Probability of failing ALL attempts
  const failAllRate = Math.pow(failRate, totalRerolls);
  
  // Probability of success (getting at least one target)
  const successChance = (1 - failAllRate) * 100;

  // Expected attempts until success (geometric distribution)
  const expectedAttempts = cappedRate > 0 ? Math.ceil(1 / cappedRate) : Infinity;

  // Display results
  displayRerollResults(totalRerolls, successChance, expectedAttempts, remainingBeli, cappedRate, numTargets);
}

function displayRerollResults(totalRerolls, successChance, expectedAttempts, remainingBeli, singleRate, numTargets) {
  const totalRerollsEl = document.getElementById('total-rerolls');
  const successChanceEl = document.getElementById('success-chance');
  const chanceDetailsEl = document.getElementById('chance-details');
  const expectedAttemptsEl = document.getElementById('expected-attempts');
  const remainingBeliEl = document.getElementById('remaining-beli');

  if (totalRerollsEl) {
    totalRerollsEl.textContent = totalRerolls.toLocaleString();
  }

  if (successChanceEl) {
    if (successChance >= 99) {
      successChanceEl.textContent = '≈100%';
      successChanceEl.style.color = 'var(--success-color)';
    } else if (successChance >= 75) {
      successChanceEl.textContent = `${successChance.toFixed(1)}%`;
      successChanceEl.style.color = 'var(--success-color)';
    } else if (successChance >= 50) {
      successChanceEl.textContent = `${successChance.toFixed(1)}%`;
      successChanceEl.style.color = 'var(--gold)';
    } else if (successChance >= 25) {
      successChanceEl.textContent = `${successChance.toFixed(1)}%`;
      successChanceEl.style.color = 'var(--warning-color)';
    } else {
      successChanceEl.textContent = `${successChance.toFixed(1)}%`;
      successChanceEl.style.color = 'var(--danger-color)';
    }
  }

  if (chanceDetailsEl) {
    chanceDetailsEl.textContent = `Per-roll chance: ${(singleRate * 100).toFixed(2)}% across ${numTargets} target(s)`;
  }

  if (expectedAttemptsEl) {
    if (expectedAttempts === Infinity) {
      expectedAttemptsEl.textContent = '∞ (Impossible with current rate)';
    } else {
      expectedAttemptsEl.textContent = expectedAttempts.toLocaleString();
    }
  }

  if (remainingBeliEl) {
    remainingBeliEl.textContent = remainingBeli.toLocaleString();
  }
}

function populateProbabilityTable() {
  const tbody = document.getElementById('probability-tbody');
  if (!tbody) return;

  const attempts = [10, 25, 50, 100, 200, 500, 1000];
  const rates = [0.5, 1, 2, 5];

  let html = '';

  attempts.forEach(attempt => {
    html += `<tr>`;
    html += `<td><strong>${attempt.toLocaleString()}</strong></td>`;
    
    rates.forEach(rate => {
      const failRate = Math.pow(1 - (rate / 100), attempt);
      const successChance = (1 - failRate) * 100;
      
      let colorClass = '';
      if (successChance >= 90) colorClass = 'style="color: var(--success-color)"';
      else if (successChance >= 50) colorClass = 'style="color: var(--gold)"';
      else if (successChance >= 25) colorClass = 'style="color: var(--warning-color)"';
      else colorClass = 'style="color: var(--danger-color)"';
      
      html += `<td ${colorClass}>${successChance.toFixed(1)}%</td>`;
    });
    
    html += `</tr>`;
  });

  tbody.innerHTML = html;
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
