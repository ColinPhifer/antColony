// --- Rules Modal UI Logic ---
window.addEventListener('DOMContentLoaded', function() {
    // Speed slider logic (moved from index.html)
    const speedSlider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');
    speedSlider.addEventListener('input', function() {
        let val = parseInt(this.value, 10);
        let updatesPerSecond;
        if (val <= 60) {
            updatesPerSecond = val;
        } else {
            updatesPerSecond = Math.floor(60 + Math.pow(val - 60, 2.00349));
        }
        speedValue.textContent = updatesPerSecond;
        window.updatesPerSecond = updatesPerSecond;
    });

    // Reset button logic
    document.getElementById('resetBtn').addEventListener('click', function() {
        if (window.resetSimulation) {
            window.resetSimulation();
        } else {
            location.reload();
        }
    });

    // Rules modal logic
    const rulesBtn = document.getElementById('rulesBtn');
    const rulesModal = document.getElementById('rulesModal');
    const closeRulesModal = document.getElementById('closeRulesModal');
    const saveRulesModal = document.getElementById('saveRulesModal');
    const rulesForm = document.getElementById('rulesForm');
    let addRuleContainer = document.getElementById('addRuleContainer');
    if (!addRuleContainer) {
        addRuleContainer = document.createElement('div');
        addRuleContainer.id = 'addRuleContainer';
        addRuleContainer.style.marginTop = '8px';
        addRuleContainer.style.textAlign = 'left';
        rulesForm.parentNode.insertBefore(addRuleContainer, rulesForm.nextSibling);
    }

    function getRules() {
        return window.rules || (window.rules = window.getAntRules && window.getAntRules());
    }
    function setRules(newRules) {
        if (window.setAntRules) window.setAntRules(newRules);
        window.rules = newRules;
    }

    function renderRulesEditor() {
        const rules = getRules();
        rulesForm.innerHTML = '';
        addRuleContainer.innerHTML = '';
        rules.forEach((rule, idx) => {
            rulesForm.innerHTML += `
              <div style="margin-bottom:12px; display:flex; align-items:center; gap:12px; justify-content: flex-end;">
                <label style="min-width:110px; text-align:left;">State ${idx}${idx === 0 ? ' (Background)' : ''}:</label>
                ${idx === 0 ? '<span style="font-size:0.9em; color:#ff0; margin-left:8px;"></span>' : ''}
                <input type="color" value="${rule.colorHex}" id="color${idx}" style="margin-left:auto;">
                <select id="turn${idx}" style="margin-left:0;">
                  <option value="1" ${rule.turn === 1 ? 'selected' : ''}>Right</option>
                  <option value="-1" ${rule.turn === -1 ? 'selected' : ''}>Left</option>
                  <option value="0" ${rule.turn === 0 ? 'selected' : ''}>Straight</option>
                </select>
                <button type="button" class="removeRuleBtn" id="removeRule${idx}" style="margin-left:8px;" ${rules.length <= 2 ? 'disabled' : ''}>Remove</button>
              </div>
            `;
        });
        // Add rule button only (no randomize here)
        let btns = '';
        if (rules.length < 5) {
            btns += '<button type="button" id="addRuleBtn">Add Rule</button>';
        }
        addRuleContainer.innerHTML = btns;
        // Attach remove handlers
        Array.from(document.getElementsByClassName('removeRuleBtn')).forEach((btn, idx) => {
            btn.onclick = function() {
                let rules = getRules();
                if (rules.length > 2) {
                    rules.splice(idx, 1);
                    // Re-index colors
                    rules = rules.map((r, i) => ({...r, color: i}));
                    setRules(rules);
                    renderRulesEditor();
                }
            };
        });
        // Add rule handler
        const addBtn = document.getElementById('addRuleBtn');
        if (addBtn) {
            addBtn.onclick = function() {
                let rules = getRules();
                if (rules.length < 5) {
                    // Add a new rule with default values
                    rules.push({ color: rules.length, turn: 1, colorHex: '#'+Math.floor(Math.random()*16777215).toString(16).padStart(6,'0') });
                    setRules(rules);
                    renderRulesEditor();
                }
            };
        }
    }
    // Add external Randomize button below the modal (or wherever desired)
    let externalRandomBtn = document.getElementById('externalRandomizeRulesBtn');
    if (!externalRandomBtn) {
        externalRandomBtn = document.createElement('button');
        externalRandomBtn.id = 'externalRandomizeRulesBtn';
        externalRandomBtn.textContent = 'Randomize Rules';
        externalRandomBtn.style.margin = '16px 0 0 0';
        // Place it after the rules modal in the DOM
        rulesModal.parentNode.insertBefore(externalRandomBtn, rulesModal.nextSibling);
    }
    externalRandomBtn.onclick = function() {
        function randomizeRules() {
            const n = Math.floor(Math.random() * 4) + 2; // 2-5
            const newRules = [];
            for (let i = 0; i < n; ++i) {
                // Randomly pick -1, 0, or 1
                const turnOptions = [-1, 0, 1];
                const turn = turnOptions[Math.floor(Math.random() * 3)];
                newRules.push({
                    color: i,
                    turn: turn,
                    colorHex: i === 0 ? '#000000' : ('#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'))
                });
            }
            // Check if all turns are the same
            const allRight = newRules.every(r => r.turn === 1);
            const allLeft = newRules.every(r => r.turn === -1);
            const allStraight = newRules.every(r => r.turn === 0);
            if (allRight || allLeft || allStraight) {
                return randomizeRules(); // re-randomize
            }
            return newRules;
        }
        const newRules = randomizeRules();
        setRules(newRules);
        renderRulesEditor();
        // (No longer randomize number of ants)
        if (window.resetSimulation) window.resetSimulation();
    };

    rulesBtn.addEventListener('click', function() {
        rulesModal.style.display = 'flex';
        renderRulesEditor();
    });
    closeRulesModal.addEventListener('click', function() {
        rulesModal.style.display = 'none';
    });
    saveRulesModal.addEventListener('click', function() {
        const rules = getRules();
        const newRules = rules.map((rule, idx) => {
            const colorHex = document.getElementById('color' + idx).value;
            const turn = parseInt(document.getElementById('turn' + idx).value, 10);
            return { ...rule, colorHex, turn };
        });
        setRules(newRules);
        renderRulesEditor(); // keep modal open and update UI
    });
});
// Reset simulation with a top-down wipe effect
window.resetSimulation = function() {
    let wipeY = 0;
    const wipeStep = 30; // pixels per frame
    let wiping = true;

    function wipe() {
        ctx.fillStyle = '#000000ff';
        ctx.fillRect(0, 0, canvas.width, wipeY + wipeStep); // fill from top to current wipeY
        wipeY += wipeStep;
        if (wipeY < canvas.height) {
            requestAnimationFrame(wipe);
        } else {
            // After wipe, reset simulation state
            grid = Array(rows).fill().map(() => Array(cols).fill(0));
            ants = Array.from({length: numAnts}, () => ({
                x: Math.floor(Math.random() * cols),
                y: Math.floor(Math.random() * rows),
                dir: Math.floor(Math.random() * 4)
            }));
            lastUpdateTime = 0;
            wiping = false;
        }
    }

    wiping = true;
    wipe();

    // Pause the simulation loop during wipe
    window.isWiping = true;
    setTimeout(() => { window.isWiping = false; }, Math.ceil(canvas.height / wipeStep) * 16);
};

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
// Set canvas to be square
canvas.width = 600;
canvas.height = 600;
let rows = 100; cols = 100;
let size = canvas.width / cols;
let lastUpdateTime = 0;
let speed = 1; // Update speed in updates per second
let timestamp = 0;

let grid = Array(rows).fill().map(() => Array(cols).fill(0));
let numAnts = 1;
let ants = Array.from({length: numAnts}, () => ({
    x: Math.floor(Math.random() * cols),
    y: Math.floor(Math.random() * rows),
    dir: Math.floor(Math.random() * 4)
}));
let dirs = [
    { x: 0, y: -1 }, // Up
    { x: 1, y: 0 },  // Right
    { x: 0, y: 1 },  // Down
    { x: -1, y: 0 }  // Left
];
let rules = [
    { color: 0, turn: 1, colorHex: "#000000" },
    { color: 1, turn: -1, colorHex: "#FFFFFF" }, 
];

function update(repetitions) {
    for (let i = 0; i < repetitions; i++) {
        for (let ant of ants) {
            let x = ((ant.x % cols) + cols) % cols;
            let y = ((ant.y % rows) + rows) % rows;
            let state = grid[y][x];
            let rule = rules.find(r => r.color === state);
            if (!rule) continue;
            grid[y][x] = (state + 1) % rules.length;
            ant.dir = (ant.dir + rule.turn + 4) % 4;
            let [dx, dy] = [dirs[ant.dir].x, dirs[ant.dir].y];
            ant.x = ((ant.x + dx) % cols + cols) % cols;
            ant.y = ((ant.y + dy) % rows + rows) % rows;
        }
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Overlap each cell by 1px to avoid visible gridlines due to antialiasing
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            let rule = rules.find(r => r.color === grid[y][x]);
            ctx.fillStyle = rule ? rule.colorHex : "#000000";
            ctx.fillRect(Math.floor(x * size)-1, Math.floor(y * size)-1, Math.ceil(size)+2, Math.ceil(size)+2);
        }
    }
    // Draw all ants
    for (let i = 0; i < ants.length; i++) {
        ctx.fillStyle = i === 0 ? '#FF0000' : '#00FF00'; // First ant red, others green
        let ant = ants[i];
        ctx.fillRect(Math.floor(ant.x * size)-1, Math.floor(ant.y * size)-1, Math.ceil(size)+2, Math.ceil(size)+2);
    }
}

// Speed slider functionality
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');

speed = parseInt(speedSlider.value, 10);
speedValue.textContent = speedSlider.value;

speedSlider.addEventListener('input', function() {
    speed = parseInt(this.value, 10);
    speedValue.textContent = this.value;
});

// Window size slider functionality
const windowSlider = document.getElementById('windowSlider');
const windowSizeX = document.getElementById('windowsizeX');
const windowSizeY = document.getElementById('windowsizeY');

windowSlider.addEventListener('input', function() {
    const val = parseInt(this.value, 10);
    windowSizeX.textContent = val;
    windowSizeY.textContent = val;
    rows = val;
    cols = val;
    size = canvas.width / cols; // Square grid, fills canvas
    grid = Array.from({length: rows}, (_, y) => Array.from({length: cols}, (_, x) => {
        if (window.grid && window.grid[y] && typeof window.grid[y][x] !== 'undefined') {
            return window.grid[y][x];
        }
        return 0;
    }));
    // Re-initialize ants to random positions
    ants = Array.from({length: numAnts}, () => ({
        x: Math.floor(Math.random() * cols),
        y: Math.floor(Math.random() * rows),
        dir: Math.floor(Math.random() * 4)
    }));
    if (window.resetSimulation) window.resetSimulation();
});

// Add UI for number of ants
// --- Ants slider: expect HTML in index.html ---
const antCountSlider = document.getElementById('antCountSlider');
const antCountValue = document.getElementById('antCountValue');
if (antCountSlider && antCountValue) {
    antCountSlider.addEventListener('input', function() {
        numAnts = parseInt(this.value, 10);
        antCountValue.textContent = numAnts;
        if (window.resetSimulation) window.resetSimulation();
    });
    antCountValue.textContent = numAnts;
    // Consistent formatting
    antCountSlider.style.width = '800px';
    antCountSlider.style.verticalAlign = 'middle';
    antCountValue.style.display = 'inline-block';
    antCountValue.style.minWidth = '32px';
}

// In your loop function, add this at the top:
function loop(timestamp) {
    if (window.isWiping) {
        requestAnimationFrame(loop);
        return;
    }
    let updatesPerSecond = window.updatesPerSecond || 1;
    let repetitions = 1;
    let updateIntervalMs = 1000 / updatesPerSecond;
    if (updatesPerSecond > 60) {
        repetitions = Math.round(updatesPerSecond / 60);
        updateIntervalMs = 1000 / 60;
    }
    if (timestamp - lastUpdateTime > updateIntervalMs) {
        lastUpdateTime = timestamp;
        update(repetitions);
    }
    draw();
    requestAnimationFrame(loop);
}

loop();

// Expose rules for UI
window.rules = rules;
window.getAntRules = () => window.rules;
window.setAntRules = (newRules) => { window.rules = rules = newRules; };

// Rules Modal functionality
const rulesBtn = document.getElementById('rulesBtn');
const rulesModal = document.getElementById('rulesModal');
const closeRulesModal = document.getElementById('closeRulesModal');
const saveRulesModal = document.getElementById('saveRulesModal');
const rulesForm = document.getElementById('rulesForm');

rulesBtn.addEventListener('click', function() {
    rulesModal.style.display = 'flex';
    const rules = window.getAntRules();
    rulesForm.innerHTML = '';
    rules.forEach((rule, idx) => {
        rulesForm.innerHTML += `
          <div style="margin-bottom:12px; display:flex; align-items:center; gap:12px; justify-content: flex-end;">
            <label style="min-width:110px; text-align:left;">State ${idx}${idx === 0 ? ' (Background)' : ''}:</label>
            ${idx === 0 ? '<span style="font-size:0.9em; color:#ff0; margin-left:8px;"></span>' : ''}
            <input type="color" value="${rule.colorHex}" id="color${idx}" style="margin-left:auto;">
            <select id="turn${idx}" style="margin-left:0;">
              <option value="1" ${rule.turn === 1 ? 'selected' : ''}>Right</option>
              <option value="-1" ${rule.turn === -1 ? 'selected' : ''}>Left</option>
            </select>
          </div>
        `;
    });
});
closeRulesModal.addEventListener('click', function() {
    rulesModal.style.display = 'none';
});
saveRulesModal.addEventListener('click', function() {
    const rules = window.getAntRules();
    const newRules = rules.map((rule, idx) => {
        const colorHex = document.getElementById('color' + idx).value;
        const turn = parseInt(document.getElementById('turn' + idx).value, 10);
        return { ...rule, colorHex, turn };
    });
    window.setAntRules(newRules);
    rulesModal.style.display = 'none';
});