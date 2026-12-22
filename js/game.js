/**
 * 主遊戲邏輯
 */

// ============ 遊戲狀態 ============
let gameState = {
    currentStage: null,
    level: 1,
    gold: 500,
    pendingGold: 0,
    health: 100,
    maxHealth: 100,
    currentWave: 1,
    totalWaves: 5,
    isWaveActive: false,
    isPaused: false,
    gameSpeed: 1.0,
    pendingEnemies: 0,
    unlockedStages: 1,
    savedGenerals: {},
    savedSoldiers: {},
    
    // 遊戲對象
    towers: [],
    enemies: [],
    obstacles: [],
    selectedTower: null,
    selectedTowerType: null,
    selectedObstacleType: null,
    hoverHex: null,
    hoverItem: null,
    
    // 地形
    currentTerrain: 'plain',
    
    // 統計
    score: 0,
    killCount: 0,
    moneySpent: 0
};

const STAGES = [
    { name: '赤壁之戰', icon: '🌊', terrain: 'water', description: '火攻加成', level: 1, difficulty: 1 },
    { name: '官渡之戰', icon: '⚔️', terrain: 'plain', description: '平原對陣', level: 2, difficulty: 1.2 },
    { name: '長坂坡之戰', icon: '🏔️', terrain: 'mountain', description: '山地防禦', level: 3, difficulty: 1.4 },
    { name: '夷陵之戰', icon: '🔥', terrain: 'water', description: '火船突襲', level: 4, difficulty: 1.6 },
    { name: '淝水之戰', icon: '💧', terrain: 'water', description: '水戰激戰', level: 5, difficulty: 1.8 }
];

// ============ 遊戲常數 ============
const BASE_CANVAS_WIDTH = 800;
const BASE_CANVAS_HEIGHT = 600;
let CANVAS_WIDTH = BASE_CANVAS_WIDTH;
let CANVAS_HEIGHT = BASE_CANVAS_HEIGHT;
const HEX_SIZE = 25;
const ARENA_RADIUS = 70;
const CORE_HEX = { q: 0, r: 0 };
const HEX_NEIGHBORS = [
    { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
    { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 }
];
const OBSTACLE_DEFINITION = {
    id: 'stone_wall',
    name: '城牆防禦塔',
    icon: '🏰',
    cost: 25,
    defense: 50
};

function hexKey(hex) {
    return `${hex.q},${hex.r}`;
}

function hexToPixel(hex) {
    return {
        x: CANVAS_WIDTH / 2 + HEX_SIZE * Math.sqrt(3) * (hex.q + hex.r / 2),
        y: CANVAS_HEIGHT / 2 + HEX_SIZE * 1.5 * hex.r
    };
}

function hexRound(q, r) {
    let x = q;
    let z = r;
    let y = -x - z;
    let rx = Math.round(x);
    let ry = Math.round(y);
    let rz = Math.round(z);
    const xDiff = Math.abs(rx - x);
    const yDiff = Math.abs(ry - y);
    const zDiff = Math.abs(rz - z);
    if (xDiff > yDiff && xDiff > zDiff) rx = -ry - rz;
    else if (yDiff > zDiff) ry = -rx - rz;
    else rz = -rx - ry;
    return { q: rx, r: rz };
}

function pixelToHex(x, y) {
    const px = x - CANVAS_WIDTH / 2;
    const py = y - CANVAS_HEIGHT / 2;
    const q = (Math.sqrt(3) / 3 * px - py / 3) / HEX_SIZE;
    const r = (2 / 3 * py) / HEX_SIZE;
    return hexRound(q, r);
}

function createHexCells() {
    const cells = [];
    const rLimit = Math.ceil(CANVAS_HEIGHT / (1.5 * HEX_SIZE)) + 2;
    const qLimit = Math.ceil(CANVAS_WIDTH / (Math.sqrt(3) * HEX_SIZE)) +
        Math.ceil(rLimit / 2) + 2;
    for (let r = -rLimit; r <= rLimit; r++) {
        for (let q = -qLimit; q <= qLimit; q++) {
            const hex = { q, r };
            const point = hexToPixel(hex);
            if (point.x >= HEX_SIZE && point.x <= CANVAS_WIDTH - HEX_SIZE &&
                point.y >= HEX_SIZE && point.y <= CANVAS_HEIGHT - HEX_SIZE) {
                cells.push(hex);
            }
        }
    }
    return cells;
}

function createEdgeCells(cells) {
    const points = cells.map(hexToPixel);
    const minX = Math.min(...points.map(point => point.x));
    const maxX = Math.max(...points.map(point => point.x));
    const minY = Math.min(...points.map(point => point.y));
    const maxY = Math.max(...points.map(point => point.y));
    return {
        north: cells.filter(hex => hexToPixel(hex).y === minY),
        south: cells.filter(hex => hexToPixel(hex).y === maxY),
        west: cells.filter(hex => hexToPixel(hex).x === minX),
        east: cells.filter(hex => hexToPixel(hex).x === maxX)
    };
}

let HEX_CELLS = createHexCells();
let HEX_CELL_KEYS = new Set(HEX_CELLS.map(hexKey));
let EDGE_CELLS = createEdgeCells(HEX_CELLS);

function configureMapForStage(stage) {
    const mapScale = Math.pow(1.5, (stage.level - 1) / 2);
    CANVAS_WIDTH = Math.round(BASE_CANVAS_WIDTH * mapScale);
    CANVAS_HEIGHT = Math.round(BASE_CANVAS_HEIGHT * mapScale);
    const canvas = document.getElementById('gameCanvas');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    HEX_CELLS = createHexCells();
    HEX_CELL_KEYS = new Set(HEX_CELLS.map(hexKey));
    EDGE_CELLS = createEdgeCells(HEX_CELLS);
}

function findHexPath(start, goal, blockedKeys) {
    const startKey = hexKey(start);
    const goalKey = hexKey(goal);
    if (!HEX_CELL_KEYS.has(startKey) || !HEX_CELL_KEYS.has(goalKey) ||
        (blockedKeys.has(startKey) && startKey !== goalKey)) return [];

    const frontier = [start];
    let frontierIndex = 0;
    const cameFrom = new Map([[startKey, null]]);
    while (frontierIndex < frontier.length) {
        const current = frontier[frontierIndex++];
        const currentKey = hexKey(current);
        if (currentKey === goalKey) break;

        HEX_NEIGHBORS.forEach(direction => {
            const next = { q: current.q + direction.q, r: current.r + direction.r };
            const nextKey = hexKey(next);
            if (!HEX_CELL_KEYS.has(nextKey) || blockedKeys.has(nextKey)) return;
            if (!cameFrom.has(nextKey)) {
                cameFrom.set(nextKey, currentKey);
                frontier.push(next);
            }
        });
    }

    if (!cameFrom.has(goalKey)) return [];
    const path = [];
    let key = goalKey;
    while (key) {
        const [q, r] = key.split(',').map(Number);
        path.push({ q, r });
        key = cameFrom.get(key);
    }
    return path.reverse();
}

function hexDistance(a, b) {
    return (Math.abs(a.q - b.q) + Math.abs(a.q + a.r - b.q - b.r) +
        Math.abs(a.r - b.r)) / 2;
}

function obstacleKeys() {
    return new Set(gameState.obstacles.map(obstacle => hexKey(obstacle)));
}

function getSpawnPath(side, blockedKeys = obstacleKeys()) {
    const edgeCells = EDGE_CELLS[side];
    if (!edgeCells || !edgeCells.length) return [];
    const offset = Math.floor(Math.random() * edgeCells.length);
    for (let i = 0; i < edgeCells.length; i++) {
        const start = edgeCells[(offset + i) % edgeCells.length];
        const path = findHexPath(start, CORE_HEX, blockedKeys);
        if (path.length) return path.map(hexToPixel);
    }
    return [];
}

function canPlaceObstacle(hex) {
    const key = hexKey(hex);
    if (!HEX_CELL_KEYS.has(key) || hexDistance(hex, CORE_HEX) <= 2 ||
        gameState.towers.some(tower => hexKey(tower) === key) ||
        gameState.obstacles.some(obstacle => hexKey(obstacle) === key) ||
        gameState.enemies.some(enemy => hexKey(pixelToHex(enemy.x, enemy.y)) === key)) return false;

    const blockedKeys = obstacleKeys();
    blockedKeys.add(key);
    return Object.keys(EDGE_CELLS).every(side =>
        EDGE_CELLS[side].some(start => findHexPath(start, CORE_HEX, blockedKeys).length > 0)
    );
}

function rerouteEnemies() {
    gameState.enemies.forEach(enemy => {
        if (enemy.hasReachedEnd()) return;
        const currentHex = pixelToHex(enemy.x, enemy.y);
        const path = findHexPath(currentHex, CORE_HEX, obstacleKeys());
        if (!path.length) return;
        enemy.pathPoints = [{ x: enemy.x, y: enemy.y }, ...path.slice(1).map(hexToPixel)];
        enemy.pathIndex = 0;
        enemy.pathProgress = 0;
    });
}

let audioContext = null;
let masterGain = null;
let backgroundMusicStarted = false;

function initAudio() {
    if (audioContext) return;
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.15;
    masterGain.connect(audioContext.destination);
}

function startBackgroundMusic() {
    if (backgroundMusicStarted) return;
    if (!audioContext) initAudio();
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    const notes = [220, 277, 330, 392];
    notes.forEach((freq, index) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        gain.gain.value = 0.05;
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(audioContext.currentTime + index * 0.2);
        osc.stop(audioContext.currentTime + 4 + index * 0.2);
    });

    backgroundMusicStarted = true;
}

function playSound(type) {
    if (!window.AudioContext && !window.webkitAudioContext) return;
    if (!audioContext) initAudio();
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    let frequency = 440;
    let duration = 0.08;
    let wave = 'square';

    switch (type) {
        case 'attack':
            frequency = 520;
            duration = 0.06;
            wave = 'square';
            break;
        case 'upgrade':
            frequency = 660;
            duration = 0.16;
            wave = 'triangle';
            break;
        case 'waveStart':
            frequency = 360;
            duration = 0.2;
            wave = 'sine';
            break;
        default:
            frequency = 440;
            duration = 0.08;
            wave = 'sine';
    }

    osc.type = wave;
    osc.frequency.value = frequency;
    gain.gain.value = 0.12;
    osc.connect(gain);
    gain.connect(masterGain);
    gain.gain.setValueAtTime(0.12, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    osc.start();
    osc.stop(audioContext.currentTime + duration);
}

// ============ 初始化 ============
function initGame() {
    const canvas = document.getElementById('gameCanvas');
    
    // 初始化塔選擇面板
    initTowerPanel();
    initObstaclePanel();

    // 初始化側邊欄標籤
    initSidebarTabs();

    // 初始化關卡選擇
    initStageSelect();
    initUpgradeTab();

    // 開始遊戲循環
    runGameLoop();
}

function initTowerPanel() {
    const generalTowersDiv = document.getElementById('general-towers');
    const soldierTowersDiv = document.getElementById('soldier-towers');

    // 添加武將塔
    Object.values(GENERAL_TOWERS).forEach(tower => {
        const card = createTowerCard(tower);
        generalTowersDiv.appendChild(card);
    });

    // 添加士兵塔
    Object.values(SOLDIER_TOWERS).forEach(tower => {
        const card = createTowerCard(tower);
        soldierTowersDiv.appendChild(card);
    });
}

function createTowerCard(towerDef) {
    const card = document.createElement('div');
    card.className = 'tower-card';
    card.innerHTML = `
        <div class="tower-icon">${getTowerPortraitMarkup(towerDef)}</div>
        <div class="tower-name">${towerDef.name}</div>
        <div class="tower-cost">💰${towerDef.cost}</div>
        <div class="tower-info-hint" style="font-size: 0.75em; color: #aaa;">點擊放置</div>
    `;
    
    card.addEventListener('click', () => {
        gameState.selectedObstacleType = null;
        document.querySelectorAll('.obstacle-card.selected').forEach(c => c.classList.remove('selected'));
        gameState.selectedTower = null;
        if (gameState.selectedTowerType === towerDef.id) {
            gameState.selectedTowerType = null;
            card.classList.remove('selected');
        } else {
            // 移除其他卡的選中狀態
            document.querySelectorAll('.tower-card.selected').forEach(c => c.classList.remove('selected'));
            gameState.selectedTowerType = towerDef.id;
            card.classList.add('selected');
        }
        document.getElementById('gameCanvas').style.cursor = gameState.selectedTowerType ? 'crosshair' : 'default';
        updateSelectedTowerInfo();
    });

    return card;
}

function initObstaclePanel() {
    const options = document.getElementById('obstacle-options');
    if (!options) return;
    const card = document.createElement('div');
    card.className = 'tower-card obstacle-card';
    card.innerHTML = `
        <div class="tower-icon">${OBSTACLE_DEFINITION.icon}</div>
        <div class="tower-name">${OBSTACLE_DEFINITION.name}</div>
        <div class="tower-cost">💰${OBSTACLE_DEFINITION.cost}</div>
        <div class="tower-info-hint">防禦值 ${OBSTACLE_DEFINITION.defense} · 阻擋敵軍</div>
    `;
    card.addEventListener('click', () => {
        document.querySelectorAll('.tower-card.selected').forEach(item => item.classList.remove('selected'));
        gameState.selectedTowerType = null;
        gameState.selectedTower = null;
        gameState.selectedObstacleType = gameState.selectedObstacleType ? null : OBSTACLE_DEFINITION.id;
        card.classList.toggle('selected', Boolean(gameState.selectedObstacleType));
        document.getElementById('gameCanvas').style.cursor = gameState.selectedObstacleType ? 'crosshair' : 'default';
        updateSelectedTowerInfo();
    });
    options.appendChild(card);
}

function initSidebarTabs() {
    const buttons = document.querySelectorAll('.tab-button');
    const contents = document.querySelectorAll('.tab-content');

    buttons.forEach(button => {
        button.addEventListener('click', () => {
            buttons.forEach(btn => btn.classList.remove('active'));
            contents.forEach(content => content.classList.remove('active'));

            const tab = button.getAttribute('data-tab');
            button.classList.add('active');
            const activeContent = document.getElementById(`tab-${tab}`);
            if (activeContent) activeContent.classList.add('active');
            if (tab === 'upgrade') {
                updateUpgradeTab();
            }
        });
    });
}

function initStageSelect() {
    const stageGrid = document.getElementById('stage-grid');
    if (!stageGrid) return;
    stageGrid.innerHTML = '';

    STAGES.forEach(stage => {
        const card = document.createElement('div');
        card.className = 'stage-card';
        card.innerHTML = `
            <div class="stage-icon">${stage.icon}</div>
            <div class="stage-name">${stage.name}</div>
            <div class="stage-info">${stage.description}</div>
        `;

        if (stage.level <= gameState.unlockedStages) {
            card.addEventListener('click', () => startStage(stage));
        } else {
            card.classList.add('locked');
            card.title = '請先完成上一關以解鎖此關卡';
            card.addEventListener('click', () => alert('請先完成上一關以解鎖此關卡'));
        }

        stageGrid.appendChild(card);
    });
}


function initUpgradeTab() {
    updateUpgradeTab();
}

function updateUpgradeTab() {
    const upgradeGrid = document.getElementById('upgrade-grid');
    if (!upgradeGrid) return;

    upgradeGrid.innerHTML = '';
    if (!gameState.towers.length) {
        upgradeGrid.innerHTML = '<p style="padding: 12px; color: #ccc;">尚未放置任何塔。請先在畫布上放置武將塔或士兵塔。</p>';
        return;
    }

    gameState.towers.forEach((tower, index) => {
        const card = document.createElement('div');
        card.className = 'upgrade-card';
        card.innerHTML = `
            <div class="tower-icon">${getTowerPortraitMarkup(tower.definition)}</div>
            <div class="tower-name">${tower.displayName || tower.definition.name}</div>
            <div class="tower-cost">等級 ${tower.level}</div>
            <div class="tower-cost">升級費用 💰${tower.upgradeCost}</div>
            <button class="btn upgrade-tower-btn">升級</button>
        `;

        const btn = card.querySelector('.upgrade-tower-btn');
        btn.disabled = gameState.gold < tower.upgradeCost;
        btn.title = btn.disabled ? '黃金不足，無法升級' : '';
        btn.addEventListener('click', () => {
            upgradeTower(tower);
            updateUpgradeTab();
        });

        upgradeGrid.appendChild(card);
    });
}

function startStage(stage) {
    const preserveGenerals = gameState.currentStage && stage.level === gameState.currentStage.level + 1;
    if (preserveGenerals) {
        gameState.savedGenerals = gameState.savedGenerals || {};
        gameState.savedSoldiers = gameState.savedSoldiers || {};
        gameState.towers.forEach(tower => {
            if (tower.definition.type === 'general') {
                gameState.savedGenerals[tower.definition.id] = {
                    level: tower.level,
                    stats: { ...tower.stats },
                    upgradeCost: tower.upgradeCost,
                    displayName: tower.displayName,
                    health: tower.health,
                    maxHealth: tower.maxHealth
                };
            }
            if (tower.definition.type === 'soldier') {
                gameState.savedSoldiers[tower.definition.id] = {
                    level: tower.level,
                    stats: { ...tower.stats },
                    upgradeCost: tower.upgradeCost,
                    displayName: tower.displayName,
                    health: tower.health,
                    maxHealth: tower.maxHealth
                };
            }
        });
    }

    gameState.currentStage = stage;
    gameState.currentTerrain = stage.terrain;
    gameState.level = stage.level;
    configureMapForStage(stage);
    // 黃金保留到下一關
    gameState.gold = typeof gameState.gold === 'number' ? gameState.gold : 500;
    gameState.pendingGold = 0;
    gameState.health = 100;
    gameState.maxHealth = 100;
    gameState.currentWave = 1;
    gameState.towers = [];
    gameState.enemies = [];
    gameState.obstacles = [];
    gameState.selectedTower = null;
    gameState.selectedTowerType = null;
    gameState.selectedObstacleType = null;
    gameState.hoverHex = null;
    gameState.hoverItem = null;
    document.querySelectorAll('.tower-card.selected').forEach(card => card.classList.remove('selected'));
    gameState.score = 0;
    gameState.killCount = 0;
    gameState.isWaveActive = false;
    gameState.pendingEnemies = 0;
    document.getElementById('gameCanvas').style.cursor = 'default';
    document.getElementById('map-tooltip').style.display = 'none';

    updateUI();
    updateSelectedTowerInfo();
    updateUpgradeTab();
    
    // 隱藏關卡選擇（若存在）
    const stageSelector = document.querySelector('.stage-selector');
    if (stageSelector) {
        stageSelector.style.display = 'none';
    }
}

function handleStartWave() {
    if (gameState.isWaveActive) {
        console.log('波次已經激活，忽略請求');
        return;
    }
    if (gameState.currentWave > gameState.totalWaves) {
        console.log('所有波次已完成');
        alert('關卡完成！');
        return;
    }

    const waveNumber = gameState.currentWave;
    const waveConfig = WAVE_DEFINITIONS[waveNumber];
    if (!waveConfig) {
        console.error('找不到波次配置:', waveNumber);
        return;
    }

    const enemyCountMultiplier = Math.pow(2, Math.max(0, (gameState.currentStage?.level || 1) - 1));
    gameState.isWaveActive = true;
    gameState.pendingEnemies = waveConfig.reduce((sum, group) =>
        sum + group.count * enemyCountMultiplier, enemyCountMultiplier);
    console.log('開始波次:', waveNumber, '預計生成敵人數:', gameState.pendingEnemies);

    initAudio();
    startBackgroundMusic();
    playSound('waveStart');

    spawnWave(waveNumber);

    const statusDiv = document.getElementById('wave-status');
    if (statusDiv) {
        statusDiv.textContent = `🛡️ 第 ${waveNumber} 波開始！`;
        statusDiv.style.color = '#fff';
    }
}

function spawnWave(waveNumber) {
    const waveConfig = WAVE_DEFINITIONS[waveNumber];
    if (!waveConfig) {
        console.error('找不到波次配置:', waveNumber);
        return;
    }

    let currentDelay = 0;
    let spawnIndex = 0;
    const difficulty = gameState.currentStage?.difficulty || 1;
    const enemyCountMultiplier = Math.pow(2, Math.max(0, (gameState.currentStage?.level || 1) - 1));
    const healthMultiplier = Math.pow(2, Math.max(0, (gameState.currentStage?.level || 1) - 1));
    const spawnSides = ['north', 'east', 'south', 'west'];

    function scheduleEnemy(type, delay) {
        setTimeout(() => {
            if (!gameState.isWaveActive) {
                gameState.pendingEnemies = Math.max(0, gameState.pendingEnemies - 1);
                return;
            }

            const side = spawnSides[spawnIndex++ % spawnSides.length];
            const path = getSpawnPath(side);
            if (!path.length) {
                console.error('無法找到敵軍進攻路徑:', side);
                gameState.pendingEnemies = Math.max(0, gameState.pendingEnemies - 1);
                return;
            }

            const enemy = new Enemy(type, path);
            if (healthMultiplier !== 1) {
                enemy.health = enemy.maxHealth = Math.ceil(enemy.maxHealth * healthMultiplier);
            }
            gameState.enemies.push(enemy);
            gameState.pendingEnemies = Math.max(0, gameState.pendingEnemies - 1);
        }, delay);
    }

    for (let groupIndex = 0; groupIndex < waveConfig.length; groupIndex++) {
        const group = waveConfig[groupIndex];
        const groupCount = group.count * enemyCountMultiplier;
        const groupDelay = Math.max(0.15, group.delay / difficulty);
        console.log('生成敵人組:', groupIndex, '類型:', group.type.name, '數量:', groupCount);

        for (let i = 0; i < groupCount; i++) {
            const spawnDelay = currentDelay + i * groupDelay * 1000;
            scheduleEnemy(group.type, spawnDelay);
        }

        currentDelay += groupCount * groupDelay * 1000 + 500;
    }

    const bossDelay = Math.max(0.15, 1 / difficulty) * 1000;
    for (let i = 0; i < enemyCountMultiplier; i++) {
        scheduleEnemy(ENEMY_TYPES.SIEGE_BOSS, currentDelay + i * bossDelay);
    }
}

function updateUI() {
    document.getElementById('level-display').textContent = gameState.level;
    document.getElementById('gold-display').textContent = formatNumber(gameState.gold);
    document.getElementById('health-display').textContent = gameState.health;
    document.getElementById('wave-display').textContent = `${gameState.currentWave}/${gameState.totalWaves}`;
    
    if (gameState.currentStage) {
        const terrainKey = gameState.currentTerrain.toUpperCase();
        document.getElementById('current-terrain').textContent = TERRAIN[terrainKey]?.name || '普通';
        document.getElementById('current-stage-name').textContent = gameState.currentStage.name;
    } else {
        document.getElementById('current-stage-name').textContent = '請選擇歷史戰役';
    }
}

function getTowerDefinitionInfo(towerDef) {
    return {
        name: towerDef.name,
        weapon: towerDef.weapon || towerDef.name,
        level: 1,
        damage: towerDef.stats.damage,
        range: towerDef.stats.range,
        attackSpeed: towerDef.stats.attackSpeed,
        cost: towerDef.cost,
        upgradeCost: Math.floor(towerDef.cost * 1.5),
        description: towerDef.description_full || towerDef.description,
        element: towerDef.element,
        faction: towerDef.faction
    };
}

function findTowerDefinitionById(id) {
    return Object.values(GENERAL_TOWERS).find(t => t.id === id)
        || Object.values(SOLDIER_TOWERS).find(t => t.id === id);
}

function updateSelectedTowerInfo() {
    const infoDiv = document.getElementById('tower-info');
    const elementalName = {
        'wood': '木🌿',
        'fire': '火🔥',
        'earth': '土🌍',
        'metal': '金⚔️',
        'water': '水💧'
    };

    let info = null;
    if (gameState.selectedTower) {
        info = gameState.selectedTower.getInfo();
    } else if (gameState.selectedObstacleType) {
        infoDiv.innerHTML = `<p><strong>${OBSTACLE_DEFINITION.icon} ${OBSTACLE_DEFINITION.name}</strong></p>
            <p>花費: 💰${OBSTACLE_DEFINITION.cost}</p>
            <p>防禦值: ${OBSTACLE_DEFINITION.defense}</p>
            <p>選擇地圖格子放置，敵軍會使用六角格路徑繞行。</p>`;
        return;
    } else if (gameState.selectedTowerType) {
        const towerDef = findTowerDefinitionById(gameState.selectedTowerType);
        if (towerDef) {
            info = getTowerDefinitionInfo(towerDef);
        }
    }

    if (info) {
        const content = `
            <p><strong>${info.name}</strong> 等級 ${info.level}</p>
            <p>武器: ${info.weapon}</p>
            <p>元素: ${elementalName[info.element]}</p>
            <p>陣營: ${info.faction === FACTIONS.LIU ? '蜀漢' : info.faction === FACTIONS.SUN ? '東吳' : '曹魏'}</p>
            <p>傷害: ${info.damage}</p>
            <p>範圍: ${info.range}</p>
            <p>攻速: ${info.attackSpeed.toFixed(1)}/秒</p>
            <p style="font-size: 0.85em; color: #aaa; margin-top: 10px; border-top: 1px solid #d4af37; padding-top: 10px;">
                ${info.description}
            </p>
            ${gameState.selectedTower ? `<button id="upgrade-tower-btn" class="btn btn-secondary" style="width: 100%; margin-top: 10px;">升級 (💰${gameState.selectedTower.upgradeCost})</button>` : ''}
        `;

        infoDiv.innerHTML = content;

        if (gameState.selectedTower) {
            const upgradeBtn = infoDiv.querySelector('#upgrade-tower-btn');
            if (upgradeBtn) {
                upgradeBtn.disabled = gameState.gold < gameState.selectedTower.upgradeCost;
                upgradeBtn.title = upgradeBtn.disabled ? '黃金不足，無法升級' : '';
                upgradeBtn.addEventListener('click', () => upgradeTower());
            }
        }
    } else {
        infoDiv.innerHTML = '<p>👆 點擊塔查看詳細信息</p>';
    }
}

function upgradeTower(tower = gameState.selectedTower) {
    if (!tower) return;
    if (gameState.gold < tower.upgradeCost) {
        alert('黃金不足！');
        return;
    }

    gameState.gold -= tower.upgradeCost;
    tower.upgrade();
    tower.upgradeCost = Math.floor(tower.upgradeCost * 1.5);

    if (tower.definition.type === 'soldier') {
        gameState.towers.forEach(other => {
            if (other.definition.type === 'soldier' && other !== tower) {
                other.upgrade();
                other.upgradeCost = Math.floor(other.upgradeCost * 1.5);
            }
        });
    }

    playSound('upgrade');
    
    updateUI();
    updateSelectedTowerInfo();
    updateUpgradeTab();
}

function gameOver(won) {
    gameState.isWaveActive = false;
    const modal = document.getElementById('game-over-modal');
    const title = document.getElementById('game-over-title');
    const text = document.getElementById('game-over-text');
    const finalScore = document.getElementById('final-score');

    const nextStageBtn = document.getElementById('next-stage-btn');
    const finalCredit = document.getElementById('final-credit');
    if (won) {
        const settledGold = gameState.pendingGold;
        gameState.gold += settledGold;
        gameState.pendingGold = 0;
        const isFinalStage = gameState.currentStage && gameState.currentStage.name === '淝水之戰';
        if (isFinalStage) {
            title.textContent = '恭喜玩家 一統三國';
            if (nextStageBtn) {
                nextStageBtn.style.display = 'none';
            }
            if (finalCredit) {
                finalCredit.style.display = 'block';
            }
        } else {
            title.textContent = '關卡勝利！';
            if (gameState.currentStage && gameState.currentStage.level < STAGES.length) {
                gameState.unlockedStages = Math.max(gameState.unlockedStages, gameState.currentStage.level + 1);
                initStageSelect();
            }
            if (nextStageBtn) {
                nextStageBtn.style.display = 'inline-block';
                nextStageBtn.textContent = '進入下一關卡';
                nextStageBtn.onclick = goToNextStage;
            }
            if (finalCredit) {
                finalCredit.style.display = 'none';
            }
        }
        text.innerHTML = `你的得分: <span style="color: #FFD700;">${gameState.score}</span><br>
                          擊殺數: ${gameState.killCount}<br>
                          通關結算金幣: ${settledGold}<br>
                          金幣消耗: ${gameState.moneySpent}`;
    } else {
        const unclaimedGold = gameState.pendingGold;
        gameState.pendingGold = 0;
        title.textContent = '中央擂台被攻陷！';
        if (nextStageBtn) {
            nextStageBtn.style.display = 'inline-block';
            nextStageBtn.textContent = '選擇關卡';
            nextStageBtn.onclick = goToStageSelect;
        }
        if (finalCredit) {
            finalCredit.style.display = 'none';
        }
        title.textContent = '中央擂台被攻陷！';
        text.innerHTML = `你的得分: <span style="color: #FF6B6B;">${gameState.score}</span><br>
                          波次: ${gameState.currentWave}/${gameState.totalWaves}<br>
                          擊殺數: ${gameState.killCount}<br>
                          未結算獎勵金幣: ${unclaimedGold}`;
    }

    updateUI();
    modal.classList.remove('hidden');
}

function goToStageSelect() {
    document.getElementById('game-over-modal').classList.add('hidden');
    gameState.pendingGold = 0;
    configureMapForStage(STAGES[0]);
    const stageSelector = document.querySelector('.stage-selector');
    if (stageSelector) {
        stageSelector.style.display = 'block';
    }
    
    // 重置遊戲狀態
    gameState.currentStage = null;
    gameState.selectedTower = null;
    gameState.selectedTowerType = null;
    gameState.selectedObstacleType = null;
    gameState.towers = [];
    gameState.enemies = [];
    gameState.obstacles = [];
    gameState.hoverHex = null;
    gameState.hoverItem = null;
    document.querySelectorAll('.tower-card.selected').forEach(card => card.classList.remove('selected'));
    gameState.currentWave = 1;
    gameState.gameSpeed = 1.0;
    gameState.isPaused = false;
    
    // 重置按鈕狀態
    const pauseBtn = document.getElementById('pause-btn');
    const speedBtn = document.getElementById('speed-btn');
    pauseBtn.textContent = '⏸ 暫停';
    speedBtn.textContent = '2x 速度';
    document.getElementById('gameCanvas').style.cursor = 'default';
    document.getElementById('map-tooltip').style.display = 'none';

    updateUI();
    updateSelectedTowerInfo();
}

function goToNextStage() {
    const currentLevel = gameState.currentStage ? gameState.currentStage.level : 0;
    const nextStage = STAGES.find(stage => stage.level === currentLevel + 1);
    document.getElementById('game-over-modal').classList.add('hidden');
    if (nextStage) {
        startStage(nextStage);
    } else {
        goToStageSelect();
    }
}

// ============ 遊戲循環 ============
let lastTime = Date.now();

function runGameLoop() {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const now = Date.now();
    const dt = Math.min((now - lastTime) / 1000, 0.016) * gameState.gameSpeed;
    lastTime = now;

    if (!gameState.isPaused) {
        // 更新塔
        gameState.towers.forEach(tower => {
            tower.update(dt, gameState.enemies);
        });

        // 更新敵人
        for (let i = gameState.enemies.length - 1; i >= 0; i--) {
            const enemy = gameState.enemies[i];
            enemy.update(dt, gameState.towers);

            // 檢查敵人是否到達終點
            if (enemy.hasReachedEnd()) {
                gameState.enemies.splice(i, 1);
                gameState.health = Math.max(0, gameState.health - enemy.coreDamage);
                
                if (gameState.health <= 0) {
                    gameOver(false);
                }
            } else if (enemy.health <= 0) {
                gameState.enemies.splice(i, 1);
                const reward = enemy.getReward();
                gameState.pendingGold += reward;
                gameState.score += reward;
                gameState.killCount++;
                updateSelectedTowerInfo();
                if (document.getElementById('tab-upgrade').classList.contains('active')) {
                    updateUpgradeTab();
                }
            }
        }

        const destroyedTowers = gameState.towers.filter(tower => tower.health <= 0);
        if (destroyedTowers.length) {
            gameState.towers = gameState.towers.filter(tower => tower.health > 0);
            if (destroyedTowers.indexOf(gameState.selectedTower) !== -1) {
                gameState.selectedTower = null;
                updateSelectedTowerInfo();
            }
            updateUpgradeTab();
        }

        // 檢查波次是否結束（等待所有敵人生成並被消滅）
        if (gameState.isWaveActive && gameState.pendingEnemies === 0 && gameState.enemies.length === 0) {
            gameState.isWaveActive = false;
            
            const statusDiv = document.getElementById('wave-status');
            if (statusDiv) {
                statusDiv.textContent = `✅ 第 ${gameState.currentWave} 波完成！`;
                statusDiv.style.color = '#4CAF50';
            }

            gameState.currentWave++;

            if (gameState.currentWave > gameState.totalWaves) {
                gameOver(true);
            }
        }

        updateUI();
    }

    // 繪製
    drawGame(ctx, canvas);

    requestAnimationFrame(runGameLoop);
}

function drawGame(ctx, canvas) {
    // 清空畫布
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#2a3a4a');
    gradient.addColorStop(1, '#1a2a3a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 繪製地形
    drawTerrain(ctx);

    // 繪製路徑
    drawPath(ctx);

    drawHexGrid(ctx);
    drawCentralArena(ctx);
    drawObstacles(ctx);

    // 繪製塔
    gameState.towers.forEach(tower => tower.draw(ctx));

    // 繪製敵人
    gameState.enemies.forEach(enemy => enemy.draw(ctx));

    // 攻擊特效繪製在敵人上方，確保飛行物與命中效果清楚可見
    gameState.towers.forEach(tower => tower.drawAttackEffects(ctx));

    // 繪製遊戲信息
    if (gameState.isPaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 40px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⏸ 已暫停', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    }
}

function drawTerrain(ctx) {
    if (gameState.currentTerrain === 'water') {
        const isYiling = gameState.currentStage && gameState.currentStage.name === '夷陵之戰';

        if (isYiling) {
            // 特殊背景：夷陵之戰火船水面
            const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
            gradient.addColorStop(0, '#3b0d0d');
            gradient.addColorStop(0.4, '#8b2e1a');
            gradient.addColorStop(1, '#1a2a3a');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

            ctx.strokeStyle = 'rgba(255, 170, 90, 0.25)';
            ctx.lineWidth = 2;
            for (let i = 0; i < CANVAS_HEIGHT; i += 30) {
                ctx.beginPath();
                for (let j = 0; j < CANVAS_WIDTH; j += 25) {
                    const waveY = Math.sin(j * 0.04 + Date.now() * 0.0015) * 5;
                    if (j === 0) {
                        ctx.moveTo(j, i + waveY);
                    } else {
                        ctx.lineTo(j, i + waveY);
                    }
                }
                ctx.stroke();
            }

            // 火焰反射
            for (let i = 0; i < 8; i++) {
                const x = 120 + i * 90;
                const flameHeight = 40 + Math.sin(Date.now() * 0.003 + i) * 12;
                const alpha = 0.2 + Math.sin(Date.now() * 0.002 + i * 0.6) * 0.1;
                ctx.fillStyle = `rgba(255, 140, 0, ${alpha})`;
                ctx.beginPath();
                ctx.moveTo(x, 460);
                ctx.bezierCurveTo(x + 15, 460 - flameHeight, x - 20, 460 - flameHeight * 0.6, x, 480);
                ctx.fill();
            }

            // 火船
            ctx.fillStyle = '#48220a';
            ctx.fillRect(520, 320, 90, 18);
            ctx.fillStyle = '#ffbd69';
            ctx.beginPath();
            ctx.moveTo(540, 320);
            ctx.lineTo(560, 300);
            ctx.lineTo(600, 320);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ff8c00';
            ctx.fillRect(545, 330, 20, 8);
            ctx.fillRect(580, 330, 20, 8);
        } else {
            // 繪製水面效果
            ctx.fillStyle = 'rgba(80, 130, 210, 0.22)';
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            
            // 繪製波浪
            ctx.strokeStyle = 'rgba(180, 220, 255, 0.35)';
            ctx.lineWidth = 1.5;
            for (let i = 0; i < CANVAS_HEIGHT; i += 35) {
                ctx.beginPath();
                for (let j = 0; j < CANVAS_WIDTH; j += 30) {
                    const waveY = Math.sin(j * 0.03 + Date.now() * 0.0012) * 4;
                    if (j === 0) {
                        ctx.moveTo(j, i + waveY);
                    } else {
                        ctx.lineTo(j, i + waveY);
                    }
                }
                ctx.stroke();
            }

            // 小船與蘆葦
            ctx.fillStyle = '#6c4a2d';
            ctx.fillRect(520, 320, 80, 14);
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.moveTo(560, 320);
            ctx.lineTo(580, 300);
            ctx.lineTo(600, 320);
            ctx.fill();

            ctx.fillStyle = '#2c7f65';
            for (let i = 0; i < 6; i++) {
                const x = 80 + i * 80;
                ctx.fillRect(x, 430, 4, 30);
                ctx.beginPath();
                ctx.moveTo(x + 2, 430);
                ctx.quadraticCurveTo(x - 8, 420, x + 2, 410);
                ctx.quadraticCurveTo(x + 12, 420, x + 2, 430);
                ctx.fill();
            }
        }
    } else if (gameState.currentTerrain === 'mountain') {
        // 繪製山地效果
        ctx.fillStyle = 'rgba(110, 85, 45, 0.18)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        // 繪製山峰
        ctx.strokeStyle = 'rgba(130, 90, 50, 0.3)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(-50 + i * 220, CANVAS_HEIGHT - 60 - i * 20);
            ctx.lineTo(180 + i * 120, CANVAS_HEIGHT / 2 - i * 40);
            ctx.lineTo(420 + i * 120, CANVAS_HEIGHT - 60 - i * 20);
            ctx.closePath();
            ctx.fillStyle = 'rgba(120, 90, 55, 0.25)';
            ctx.fill();
            ctx.stroke();
        }

        // 繪製松樹
        for (let i = 0; i < 5; i++) {
            const x = 80 + i * 130;
            const y = 360 + (i % 2) * 30;
            ctx.fillStyle = '#5a6f39';
            ctx.beginPath();
            ctx.moveTo(x, y - 40);
            ctx.lineTo(x - 18, y + 10);
            ctx.lineTo(x + 18, y + 10);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#4a3a1a';
            ctx.fillRect(x - 4, y + 10, 8, 20);
        }
    } else {
        // 平原背景
        ctx.fillStyle = 'rgba(170, 215, 130, 0.13)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // 草地樹木與丘陵
        for (let i = 0; i < 6; i++) {
            const x = 80 + i * 120;
            const y = 420 + (i % 2) * 20;
            ctx.fillStyle = '#4a7a3e';
            ctx.beginPath();
            ctx.arc(x, y, 20, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#6b4a2b';
            ctx.fillRect(x - 4, y, 8, 24);
        }

        ctx.fillStyle = 'rgba(160, 190, 120, 0.2)';
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.arc(140 + i * 190, 500, 120, Math.PI, Math.PI * 2);
            ctx.fill();
        }
    }
}

function drawPath(ctx) {
    ctx.save();
    ctx.strokeStyle = 'rgba(246, 202, 105, 0.18)';
    ctx.lineWidth = 5;
    ctx.setLineDash([5, 9]);
    gameState.enemies.forEach(enemy => {
        const path = enemy.pathPoints.slice(enemy.pathIndex);
        if (path.length < 2) return;
        ctx.beginPath();
        ctx.moveTo(enemy.x, enemy.y);
        path.slice(1).forEach(point => ctx.lineTo(point.x, point.y));
        ctx.stroke();
    });
    ctx.restore();
}

function drawHex(ctx, hex, fill, stroke, lineWidth) {
    const point = hexToPixel(hex);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
        const angle = -Math.PI / 2 + i * Math.PI / 3;
        const x = point.x + HEX_SIZE * Math.cos(angle);
        const y = point.y + HEX_SIZE * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
}

function drawHexGrid(ctx) {
    const occupied = new Set(gameState.towers.map(hexKey));
    const blocked = obstacleKeys();
    HEX_CELLS.forEach(hex => {
        const key = hexKey(hex);
        const isHovered = gameState.hoverHex && hexKey(gameState.hoverHex) === key;
        const isOccupied = occupied.has(key);
        const isBlocked = blocked.has(key);
        let fill = 'rgba(150, 210, 190, 0.045)';
        let stroke = 'rgba(170, 230, 215, 0.24)';
        if (isOccupied) {
            fill = 'rgba(255, 215, 90, 0.25)';
            stroke = 'rgba(255, 224, 120, 0.9)';
        }
        if (isBlocked) {
            fill = 'rgba(80, 72, 60, 0.45)';
            stroke = 'rgba(210, 185, 140, 0.6)';
        }
        if (isHovered && !isOccupied && !isBlocked) {
            fill = gameState.selectedObstacleType
                ? 'rgba(255, 150, 90, 0.36)'
                : 'rgba(100, 235, 190, 0.34)';
            stroke = gameState.selectedObstacleType
                ? 'rgba(255, 190, 120, 0.95)'
                : 'rgba(150, 255, 220, 0.95)';
        }
        ctx.save();
        if (isOccupied || isHovered) {
            ctx.shadowColor = isOccupied ? '#ffdf76' : '#74ffd4';
            ctx.shadowBlur = 12;
        }
        drawHex(ctx, hex, fill, stroke, isHovered || isOccupied ? 2 : 1);
        ctx.restore();
    });
}

function drawCentralArena(ctx) {
    const x = CANVAS_WIDTH / 2;
    const y = CANVAS_HEIGHT / 2;
    const pulse = 1 + Math.sin(Date.now() * 0.003) * 0.025;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(64, 35, 21, 0.72)';
    ctx.strokeStyle = 'rgba(255, 205, 91, 0.9)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, ARENA_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 230, 155, 0.62)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, ARENA_RADIUS - 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(219, 170, 76, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 39, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '32px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏟️', 0, -5);
    ctx.font = 'bold 13px Arial';
    ctx.fillStyle = '#fff1be';
    ctx.fillText('中央擂台', 0, 46);
    ctx.restore();
}

function drawObstacles(ctx) {
    gameState.obstacles.forEach(obstacle => {
        const point = hexToPixel(obstacle);
        ctx.save();
        ctx.fillStyle = 'rgba(72, 54, 38, 0.95)';
        ctx.strokeStyle = '#e2c47a';
        ctx.lineWidth = 3;
        ctx.fillRect(point.x - 19, point.y - 12, 38, 26);
        ctx.strokeRect(point.x - 19, point.y - 12, 38, 26);
        ctx.font = '22px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(OBSTACLE_DEFINITION.icon, point.x, point.y);
        ctx.restore();
    });
}

// ============ UI 事件監聽器 ============
document.addEventListener('DOMContentLoaded', () => {
    const startWaveBtn = document.getElementById('start-wave-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const speedBtn = document.getElementById('speed-btn');
    const rulesModal = document.getElementById('rules-modal');
    const rulesStartBtn = document.getElementById('rules-start-btn');

    rulesStartBtn.addEventListener('click', () => {
        rulesModal.classList.add('hidden');
        startWaveBtn.focus();
    });
    rulesStartBtn.focus();
    startWaveBtn.addEventListener('click', handleStartWave);

    pauseBtn.addEventListener('click', () => {
        gameState.isPaused = !gameState.isPaused;
        pauseBtn.textContent = gameState.isPaused ? '▶ 繼續' : '⏸ 暫停';
    });

    speedBtn.addEventListener('click', () => {
        // 速度循環: 1x → 2x → 5x → 1x
        if (gameState.gameSpeed === 1.0) {
            gameState.gameSpeed = 2.0;
            speedBtn.textContent = '5x 速度';
        } else if (gameState.gameSpeed === 2.0) {
            gameState.gameSpeed = 5.0;
            speedBtn.textContent = '1x 速度';
        } else {
            gameState.gameSpeed = 1.0;
            speedBtn.textContent = '2x 速度';
        }
    });

    // 在Canvas下方添加提示和波次信息
    const gameInfo = document.querySelector('.game-info');
    const waveStatus = document.createElement('div');
    waveStatus.id = 'wave-status';
    waveStatus.style.cssText = `
        text-align: center;
        color: #d4af37;
        font-weight: bold;
        margin-top: 10px;
        min-height: 20px;
    `;
    if (!document.getElementById('wave-status')) {
        gameInfo.appendChild(waveStatus);
    }

    const canvas = document.getElementById('gameCanvas');
    canvas.addEventListener('mousemove', event => {
        const rect = canvas.getBoundingClientRect();
        const pointerX = (event.clientX - rect.left) * canvas.width / rect.width;
        const pointerY = (event.clientY - rect.top) * canvas.height / rect.height;
        const pointer = { x: pointerX, y: pointerY };
        const hex = pixelToHex(pointerX, pointerY);
        gameState.hoverHex = HEX_CELL_KEYS.has(hexKey(hex)) ? hex : null;
        const towerUnderPointer = gameState.towers.find(tower =>
            distance(pointer, tower) <= tower.radius + 6
        );
        gameState.hoverItem = towerUnderPointer || (gameState.hoverHex && (
            gameState.towers.find(tower => hexKey(tower) === hexKey(hex)) ||
            gameState.obstacles.find(obstacle => hexKey(obstacle) === hexKey(hex))
        )) || null;

        const tooltip = document.getElementById('map-tooltip');
        const gameAreaRect = canvas.parentElement.getBoundingClientRect();
        if (gameState.hoverItem) {
            const tower = gameState.hoverItem.definition;
            tooltip.textContent = tower
                ? `攻擊力：${gameState.hoverItem.stats.damage * gameState.hoverItem.level}　攻擊距離：${gameState.hoverItem.stats.range}`
                : `防禦值：${OBSTACLE_DEFINITION.defense}`;
            tooltip.style.display = 'block';
            tooltip.style.left = `${event.clientX - gameAreaRect.left + 12}px`;
            tooltip.style.top = `${event.clientY - gameAreaRect.top + 12}px`;
        } else {
            tooltip.style.display = 'none';
        }
    });
    canvas.addEventListener('mouseleave', () => {
        gameState.hoverHex = null;
        gameState.hoverItem = null;
        document.getElementById('map-tooltip').style.display = 'none';
    });

    // Canvas 點擊事件 - 放置單位或障礙物、選擇已放置單位
    canvas.addEventListener('click', event => {
        const rect = canvas.getBoundingClientRect();
        const pointer = {
            x: (event.clientX - rect.left) * canvas.width / rect.width,
            y: (event.clientY - rect.top) * canvas.height / rect.height
        };
        const hex = pixelToHex(
            pointer.x,
            pointer.y
        );
        const key = hexKey(hex);
        if (!HEX_CELL_KEYS.has(key)) return;
        const point = hexToPixel(hex);

        const towerUnderPointer = gameState.towers.find(tower =>
            distance(pointer, tower) <= tower.radius + 6
        );
        const existingTower = towerUnderPointer ||
            gameState.towers.find(tower => hexKey(tower) === key);
        if (existingTower) {
            gameState.selectedTower = existingTower;
            gameState.selectedTowerType = null;
            gameState.selectedObstacleType = null;
            document.querySelectorAll('.tower-card.selected').forEach(card => card.classList.remove('selected'));
            document.getElementById('gameCanvas').style.cursor = 'default';
            updateSelectedTowerInfo();
            return;
        }

        gameState.selectedTower = null;
        if (gameState.selectedObstacleType) {
            if (!canPlaceObstacle(hex)) {
                alert('此處無法放置城牆防禦塔，請保留敵軍通往擂台的路線。');
                return;
            }
            if (gameState.gold < OBSTACLE_DEFINITION.cost) {
                alert('黃金不足！');
                return;
            }
            gameState.obstacles.push({ q: hex.q, r: hex.r, type: OBSTACLE_DEFINITION.id });
            gameState.gold -= OBSTACLE_DEFINITION.cost;
            gameState.moneySpent += OBSTACLE_DEFINITION.cost;
            rerouteEnemies();
            updateUI();
            updateUpgradeTab();
            return;
        }

        if (!gameState.selectedTowerType) {
            updateSelectedTowerInfo();
            return;
        }
        const towerDef = findTowerDefinitionById(gameState.selectedTowerType);
        if (!towerDef) return;
        if (towerDef.type === 'general' && gameState.towers.some(tower =>
            tower.definition.id === towerDef.id
        )) {
            alert(`武將「${towerDef.name}」已經部署，不能重複放置。`);
            return;
        }
        if (gameState.obstacles.some(obstacle => hexKey(obstacle) === key)) {
            alert('此位置已放置城牆防禦塔。');
            return;
        }
        if (gameState.gold < towerDef.cost) {
            alert('黃金不足！');
            return;
        }

        const newTower = new Tower(point.x, point.y, towerDef);
        newTower.q = hex.q;
        newTower.r = hex.r;
        if (towerDef.type === 'general') {
            const saved = gameState.savedGenerals?.[towerDef.id];
            if (saved) {
                newTower.level = saved.level;
                newTower.stats = { ...saved.stats };
                newTower.upgradeCost = saved.upgradeCost;
                newTower.displayName = saved.displayName;
                newTower.health = saved.health;
                newTower.maxHealth = saved.maxHealth;
                delete gameState.savedGenerals[towerDef.id];
            }
        } else {
            const saved = gameState.savedSoldiers?.[towerDef.id];
            if (saved) {
                newTower.level = saved.level;
                newTower.stats = { ...saved.stats };
                newTower.upgradeCost = saved.upgradeCost;
                newTower.health = saved.health;
                newTower.maxHealth = saved.maxHealth;
            }
            const sameTypeCount = gameState.towers.filter(tower =>
                tower.definition.id === towerDef.id
            ).length + 1;
            newTower.displayName = `${towerDef.name}${sameTypeCount}`;
        }
        gameState.towers.push(newTower);
        gameState.selectedTower = newTower;
        gameState.gold -= towerDef.cost;
        gameState.moneySpent += towerDef.cost;
        updateUI();
        updateSelectedTowerInfo();
        updateUpgradeTab();
    });

    initGame();
});