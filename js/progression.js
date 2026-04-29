// Progression Roadmap JavaScript

document.addEventListener('DOMContentLoaded', () => {
  initProgressionRoadmap();
});

const progressionData = {
  beginner: {
    title: "🌱 Beginner Stage (Levels 1-50)",
    description: "Learn the basics, get your first fruit, and understand core mechanics",
    goals: [
      {
        title: "Complete Tutorial & Early Quests",
        details: [
          "Finish all tutorial missions",
          "Reach Level 10",
          "Unlock basic combat combos",
          "Learn movement mechanics (dash, jump, swim)"
        ]
      },
      {
        title: "Obtain Your First Devil Fruit",
        details: [
          "Save 50,000-100,000 Beli for rerolls",
          "Aim for at least Uncommon rarity",
          "Don't stress about perfect fruit - you'll upgrade later",
          "Learn your fruit's basic attacks"
        ]
      },
      {
        title: "Stat Allocation Basics",
        details: [
          "Focus on either Fruit OR Melee initially",
          "Put remaining points into Defense",
          "Keep some points unallocated for flexibility",
          "Respec if needed (check cost)"
        ]
      },
      {
        title: "Early Game Farming",
        details: [
          "Complete daily quests consistently",
          "Farm low-level enemies for quick EXP",
          "Sell unwanted items/fruits for Beli",
          "Join a beginner-friendly crew"
        ]
      }
    ],
    recommendedFruits: ["Kilo Kilo", "Bara Bara", "Ice Ice"],
    avoidFruits: ["None at this stage - use what you get"],
    tips: [
      "Don't spend all money on rerolls early",
      "Focus on learning game mechanics over getting perfect fruit",
      "Add friendly players for future trading",
      "Watch beginner guides for combo tutorials"
    ]
  },
  intermediate: {
    title: "⚔️ Intermediate Stage (Levels 50-150)",
    description: "Optimize your build, farm efficiently, and prepare for endgame",
    goals: [
      {
        title: "Upgrade to Rare+ Fruit",
        details: [
          "Save 500,000+ Beli for targeted rerolling",
          "Target A-tier or S-tier fruits",
          "Consider trading with other players",
          "Master your new fruit's combos"
        ]
      },
      {
        title: "Unlock All Haki Types",
        details: [
          "Complete Armament Haki training",
          "Unlock Observation Haki",
          "Start Conqueror's Haki questline",
          "Practice Haki-infused attacks"
        ]
      },
      {
        title: "Optimize Stats",
        details: [
          "Specialize based on fruit type",
          "Logia: Max Fruit + Defense",
          "Zoan: Balance Fruit + Melee + Defense",
          "Paramecia: Varies by fruit"
        ]
      },
      {
        title: "Start Raid Content",
        details: [
          "Complete your first raid boss",
          "Learn raid mechanics and patterns",
          "Get raid-exclusive rewards",
          "Find a consistent raid group"
        ]
      }
    ],
    recommendedFruits: ["Goro Goro", "Magma Magma", "Dragon Dragon"],
    avoidFruits: ["D-tier fruits without unique utility"],
    tips: [
      "Trading is often better than rerolling for specific fruits",
      "Learn PvP combos in safe areas before ranked matches",
      "Save event currency for limited-time rewards",
      "Start tracking daily/weekly completion"
    ]
  },
  advanced: {
    title: "🔥 Advanced Stage (Levels 150-Max)",
    description: "Master your build, compete in PvP, and optimize everything",
    goals: [
      {
        title: "Obtain Mythical/Best-in-Slot Fruit",
        details: [
          "Grind for 2M+ Beli for reroll attempts",
          "Target S-tier fruits only",
          "Use luck boosts during events",
          "Network with traders for deals"
        ]
      },
      {
        title: "Max Out Stats Optimally",
        details: [
          "Reach level cap with planned stat spread",
          "Min-max based on your playstyle",
          "Consider hybrid builds for versatility",
          "Test different stat distributions"
        ]
      },
      {
        title: "Master Advanced Combat",
        details: [
          "Learn frame-perfect combos",
          "Master dodge/parry timing",
          "Understand matchup dynamics",
          "Watch high-level player replays"
        ]
      },
      {
        title: "Complete All Content",
        details: [
          "Clear all raid difficulties",
          "Obtain all achievements",
          "Collect rare cosmetics/items",
          "Help newer players learn"
        ]
      }
    ],
    recommendedFruits: ["Goro Goro", "Magma Magma", "Dragon Dragon", "Top Mythicals"],
    avoidFruits: ["Anything below B-tier for serious play"],
    tips: [
      "Record your gameplay to analyze mistakes",
      "Join competitive crews for practice partners",
      "Stay updated on patch notes and meta shifts",
      "Participate in community tournaments"
    ]
  },
  endgame: {
    title: "👑 Endgame Stage (Max Level + Optimization)",
    description: "Compete at the highest level, collect everything, master all aspects",
    goals: [
      {
        title: "Perfect Build Optimization",
        details: [
          "Achieve ideal stat distribution",
          "Obtain best accessories/gear",
          "Master every combo variation",
          "Adapt build for different modes"
        ]
      },
      {
        title: "Collection & Completion",
        details: [
          "Obtain all fruits (for collection/trading)",
          "Unlock all cosmetics and titles",
          "Complete limited-time event rewards",
          "Document rare spawns/finds"
        ]
      },
      {
        title: "Competitive Play",
        details: [
          "Reach top PvP rankings",
          "Join/lead top-tier crew",
          "Participate in tournaments",
          "Create content/guides for community"
        ]
      },
      {
        title: "Community Contribution",
        details: [
          "Help verify game data",
          "Mentor new players",
          "Share strategies and discoveries",
          "Report bugs and provide feedback"
        ]
      }
    ],
    recommendedFruits: ["All S-tier + situational picks"],
    avoidFruits: ["Context-dependent - know when to switch"],
    tips: [
      "Maintain multiple characters for different purposes",
      "Build relationships with other dedicated players",
      "Stay patient - perfection takes time",
      "Remember to have fun and not just grind"
    ]
  }
};

function initProgressionRoadmap() {
  const stageBtns = document.querySelectorAll('.stage-btn');
  
  // Load initial stage
  loadStage('beginner');
  
  // Setup button listeners
  stageBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      stageBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadStage(btn.dataset.stage);
    });
  });

  // Load saved milestone progress
  loadMilestones();
}

function loadStage(stage) {
  const container = document.getElementById('stage-content');
  if (!container || !progressionData[stage]) return;

  const data = progressionData[stage];

  let html = `
    <div class="stage-header">
      <h2>${data.title}</h2>
      <p>${data.description}</p>
    </div>

    <div class="goals-grid">
  `;

  data.goals.forEach((goal, index) => {
    html += `
      <div class="goal-card">
        <h3>${index + 1}. ${goal.title}</h3>
        <ul>
          ${goal.details.map(detail => `<li>${detail}</li>`).join('')}
        </ul>
      </div>
    `;
  });

  html += `
    </div>

    <div class="recommendations-section">
      <div class="rec-box good">
        <h4>✅ Recommended Fruits</h4>
        <p>${data.recommendedFruits.join(', ')}</p>
      </div>
      <div class="rec-box bad">
        <h4>❌ Avoid/Replace</h4>
        <p>${data.avoidFruits.join(', ')}</p>
      </div>
    </div>

    <div class="pro-tips">
      <h3>💡 Pro Tips for This Stage</h3>
      <ul>
        ${data.tips.map(tip => `<li>${tip}</li>`).join('')}
      </ul>
    </div>
  `;

  container.innerHTML = html;
}

function loadMilestones() {
  // Load saved checkbox states from localStorage
  for (let i = 1; i <= 8; i++) {
    const checkbox = document.getElementById(`ms${i}`);
    if (checkbox) {
      const saved = localStorage.getItem(`milestone_${i}`);
      if (saved === 'true') {
        checkbox.checked = true;
      }
      
      checkbox.addEventListener('change', () => {
        localStorage.setItem(`milestone_${i}`, checkbox.checked);
      });
    }
  }
}
