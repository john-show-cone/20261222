/**
 * 塔的定義系統
 * 包括武將塔和士兵塔
 */

// ============ 武將塔定義 ============
function createOriginalGeneralPortrait({ background, armor, accent, hair, headwear, beard }) {
    const headwearShapes = {
        crown: `<path d="M28 49 34 21l17 15 13-25 13 25 17-15 6 29z" fill="${accent}" stroke="#f1d88e" stroke-width="3"/>`,
        helmet: `<path d="M27 48q1-34 37-37 36 3 37 37l-12 8H39z" fill="${armor}" stroke="${accent}" stroke-width="4"/>`,
        plume: `<path d="M28 49q2-31 36-36 35 5 36 36l-11 9H39z" fill="${armor}" stroke="${accent}" stroke-width="4"/><path d="M63 16q-22-17-10-28 4 17 15 20 13-10 23-5-14 3-20 23z" fill="${accent}"/>`,
        hood: `<path d="M25 51q0-42 39-44 39 2 39 44L91 61H37z" fill="${armor}" stroke="${accent}" stroke-width="3"/>`,
        circlet: `<path d="M31 47q7-31 33-31 27 0 34 31" fill="none" stroke="${accent}" stroke-width="8"/><circle cx="64" cy="19" r="7" fill="#f3d982"/>`,
        cap: `<path d="M26 50q8-30 38-32 31 2 38 32l-11 7H37z" fill="${armor}" stroke="${accent}" stroke-width="3"/><path d="M38 43q26-10 52 0" fill="none" stroke="${accent}" stroke-width="3"/>`,
        horns: `<path d="M30 48 18 20l28 15q18-17 36 0l28-15-12 29-10 10H40z" fill="${armor}" stroke="${accent}" stroke-width="4"/>`
    };
    const beardShapes = {
        long: `<path d="M46 83q18 8 36 0l-4 26-14 19-14-19z" fill="${hair}"/><path d="M53 88q11 6 22 0" fill="none" stroke="#d4b078" stroke-width="2"/>`,
        short: `<path d="M47 84q17 7 34 0l-4 13q-13 9-26 0z" fill="${hair}"/>`,
        mustache: `<path d="M47 83q8-8 17 1 9-9 17-1-5 12-17 5-12 7-17-5z" fill="${hair}"/>`,
        none: `<path d="M54 88q10 6 20 0" fill="none" stroke="#9c5e50" stroke-width="3" stroke-linecap="round"/>`
    };
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 160">
      <defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="${background}"/><stop offset="1" stop-color="#172638"/></linearGradient><linearGradient id="armor" x2="0" y2="1"><stop stop-color="${armor}"/><stop offset="1" stop-color="#303744"/></linearGradient></defs>
      <rect width="128" height="160" fill="url(#bg)"/>
      <path d="M5 160q8-47 43-54h32q35 7 43 54" fill="url(#armor)" stroke="${accent}" stroke-width="3"/>
      <path d="m43 111 21 24 21-24-10-12H53z" fill="#e7dfca"/>
      <path d="M35 48q1-24 29-25 28 1 29 25v27q-3 24-29 26-26-2-29-26z" fill="#e5b994"/>
      <path d="M35 57q-9-11-9 2 2 12 10 13m52-15q9-11 9 2-2 12-10 13" fill="#d5a783"/>
      ${beardShapes[beard] || beardShapes.none}
      <path d="M43 58q7-6 15 0m13 0q8-6 15 0" fill="none" stroke="${hair}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="51" cy="64" rx="3" ry="4" fill="#26303a"/><ellipse cx="78" cy="64" rx="3" ry="4" fill="#26303a"/>
      <path d="m64 64-5 17 7 2" fill="none" stroke="#ae7d66" stroke-width="3" stroke-linecap="round"/>
      <path d="M30 48q2-31 34-34 33 3 34 34l-12 4q-22-15-44 0z" fill="${hair}" opacity=".95"/>
      ${headwearShapes[headwear] || ''}
      ${headwear === 'helmet' || headwear === 'plume' || headwear === 'horns' ? '' : `<path d="M36 47h56" stroke="${accent}" stroke-width="4"/>`}
      <path d="M17 153h94" stroke="${accent}" stroke-width="3" opacity=".8"/>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const GENERAL_TOWERS = {
    // 諸葛亮 - 法術減速型
    ZHUGE_LIANG: {
        id: 'zhuge_liang',
        name: '諸葛亮',
        icon: '🧙‍♂️',
        portrait: 'assets/portraits/zhuge-liang.svg',
        weapon: '羽扇・八卦陣',
        description: '遠程法術師，能減速敵人',
        cost: 200,
        element: ELEMENTS.WOOD,
        faction: FACTIONS.LIU,
        type: 'general',
        stats: {
            damage: 15,
            attackSpeed: 1.0,
            range: 250,
            slowDuration: 2,
            slowAmount: 0.5
        },
        description_full: '諸葛亮運用八卦陣施放法術，可減速敵人50%移動速度，持續2秒。適合控制敵人步伐。'
    },

    // 關羽 - 近戰群攻型
    GUAN_YU: {
        id: 'guan_yu',
        name: '關羽',
        icon: '🧔',
        portrait: 'assets/portraits/guan-yu.svg',
        weapon: '青龍偃月刀',
        description: '近距離單位，群體傷害',
        cost: 180,
        element: ELEMENTS.FIRE,
        faction: FACTIONS.LIU,
        type: 'general',
        stats: {
            damage: 25,
            attackSpeed: 1.5,
            range: 120,
            areaRadius: 80
        },
        description_full: '關羽揮舞青龍偃月刀，能對80範圍內的所有敵人造成傷害。'
    },

    // 黃忠 - 遠程狙擊型
    HUANG_ZHONG: {
        id: 'huang_zhong',
        name: '黃忠',
        icon: '👴',
        portrait: 'assets/portraits/huang-zhong.svg',
        weapon: '神臂弓',
        description: '超遠程狙擊，致命一擊',
        cost: 250,
        element: ELEMENTS.METAL,
        faction: FACTIONS.LIU,
        type: 'general',
        stats: {
            damage: 40,
            attackSpeed: 0.8,
            range: 400,
            criticalChance: 0.3,
            criticalDamage: 2.0
        },
        description_full: '黃忠的箭術無人能敵，30%機會造成2倍傷害的致命一擊。'
    },

    // 呂蒙 - 智將控制型
    LIU_BEI: {
        id: 'liu_bei',
        name: '劉備',
        icon: '👨',
        portrait: 'assets/portraits/liu-bei.svg',
        weapon: '雙股劍',
        description: '控制型將領，騷擾敵人',
        cost: 200,
        element: ELEMENTS.WATER,
        faction: FACTIONS.SUN,
        type: 'general',
        stats: {
            damage: 12,
            attackSpeed: 1.2,
            range: 200,
            stunDuration: 1.5,
            stunChance: 0.25
        },
        description_full: '雙股劍連續攻擊，25%機率擾亂敵軍，使其短暫停步。'
    },

    // 張飛 - 高防禦型
    ZHANG_FEI: {
        id: 'zhang_fei',
        name: '張飛',
        icon: '👨‍🦲',
        portrait: 'assets/portraits/zhang-fei.svg',
        weapon: '丈八蛇矛',
        description: '防禦型將領，吸收傷害',
        cost: 220,
        element: ELEMENTS.EARTH,
        faction: FACTIONS.LIU,
        type: 'general',
        stats: {
            damage: 18,
            attackSpeed: 1.0,
            range: 150,
            defense: 0.6,
            healthPool: 250
        },
        description_full: '張飛能減少60%受到的傷害，生命值250。'
    },

    // 曹操 - 策略型加成
    ZHAO_YUN: {
        id: 'zhao_yun',
        name: '趙雲',
        icon: '👨‍✈️',
        portrait: 'assets/portraits/zhao-yun.svg',
        weapon: '龍膽亮銀槍',
        description: '戰略家，提升附近塔',
        cost: 300,
        element: ELEMENTS.METAL,
        faction: FACTIONS.CAO,
        type: 'general',
        stats: {
            damage: 10,
            attackSpeed: 1.0,
            range: 180,
            auraRadius: 250,
            auraBonus: 1.2
        },
        description_full: '趙雲穩守陣線，為250範圍內的友方塔提升20%傷害。'
    },

    CAO_CAO: {
        id: 'cao_cao',
        name: '曹操',
        icon: '👑',
        portrait: createOriginalGeneralPortrait({
            background: '#7b3438', armor: '#766144', accent: '#e5c779',
            hair: '#29252b', headwear: 'crown', beard: 'short'
        }),
        weapon: '倚天劍',
        description: '近中距離指揮劍技，重擊召喚暗影劍氣。',
        cost: 330,
        element: ELEMENTS.METAL,
        faction: FACTIONS.CAO,
        type: 'general',
        combatStyle: 'commandSword',
        stats: { damage: 22, attackSpeed: 1.0, range: 185, auraRadius: 220, auraBonus: 1.15 },
        description_full: '倚天劍單手斬擊；每三次攻擊召來暗影騎兵直線衝鋒，並以指揮光環提升友軍傷害。'
    },

    CAO_PI: {
        id: 'cao_pi',
        name: '曹丕',
        icon: '⚔️',
        portrait: createOriginalGeneralPortrait({
            background: '#455d83', armor: '#687e9a', accent: '#d8dce2',
            hair: '#2c2d35', headwear: 'circlet', beard: 'none'
        }),
        weapon: '雙刃劍',
        description: '高速雙刃連擊，冰勁可減速並定身。',
        cost: 285,
        element: ELEMENTS.WATER,
        faction: FACTIONS.CAO,
        type: 'general',
        combatStyle: 'iceTwinBlades',
        stats: { damage: 17, attackSpeed: 1.45, range: 175 },
        description_full: '雙刃劍拆合交替打出三段突刺，寒氣持續減速，連段收尾會短暫定身。'
    },

    SIMA_YI: {
        id: 'sima_yi',
        name: '司馬懿',
        icon: '🌀',
        portrait: createOriginalGeneralPortrait({
            background: '#514576', armor: '#50516b', accent: '#b59be9',
            hair: '#25232e', headwear: 'hood', beard: 'long'
        }),
        weapon: '鬼面羽扇',
        description: '紫雷牽引敵軍，聚攏後引爆暗影漩渦。',
        cost: 350,
        element: ELEMENTS.WOOD,
        faction: FACTIONS.CAO,
        type: 'general',
        combatStyle: 'shadowVortex',
        stats: { damage: 19, attackSpeed: 0.82, range: 300, areaRadius: 92 },
        description_full: '紫雷球形成引力漩渦，把附近敵人拉向中心；每兩次施法引發一次暗影爆裂。'
    },

    GUO_JIA: {
        id: 'guo_jia',
        name: '郭嘉',
        icon: '🔮',
        portrait: createOriginalGeneralPortrait({
            background: '#435b66', armor: '#79818b', accent: '#e4c47d',
            hair: '#332b2b', headwear: 'crown', beard: 'none'
        }),
        weapon: '打球棍・雷法球',
        description: '雷球在敵人之間彈射，越彈越痛。',
        cost: 310,
        element: ELEMENTS.METAL,
        faction: FACTIONS.CAO,
        type: 'general',
        combatStyle: 'ricochetOrb',
        stats: { damage: 18, attackSpeed: 0.95, range: 320 },
        description_full: '揮棍擊出雷光法球，依序彈射最多四名敵人；每次彈射傷害提高。'
    },

    ZHANG_LIAO: {
        id: 'zhang_liao',
        name: '張遼',
        icon: '🪓',
        portrait: createOriginalGeneralPortrait({
            background: '#794d45', armor: '#66565a', accent: '#d9b866',
            hair: '#252326', headwear: 'plume', beard: 'mustache'
        }),
        weapon: '雙鉞',
        description: '雙鉞旋風斬命中後短暫提升攻速。',
        cost: 300,
        element: ELEMENTS.METAL,
        faction: FACTIONS.CAO,
        type: 'general',
        combatStyle: 'dualAxeWhirlwind',
        stats: { damage: 22, attackSpeed: 1.1, range: 125, areaRadius: 76 },
        description_full: '雙鉞突進旋斬，命中周圍敵人後進入短暫狂攻狀態，提高攻擊速度。'
    },

    XIAHOU_DUN: {
        id: 'xiahou_dun',
        name: '夏侯惇',
        icon: '⚔️',
        portrait: createOriginalGeneralPortrait({
            background: '#685349', armor: '#6f6151', accent: '#d9bd79',
            hair: '#2b2626', headwear: 'helmet', beard: 'long'
        }),
        weapon: '朴刀',
        description: '蓄力重斬扇形破甲，掃出震波。',
        cost: 285,
        element: ELEMENTS.EARTH,
        faction: FACTIONS.CAO,
        type: 'general',
        combatStyle: 'heavyBladeCleave',
        stats: { damage: 32, attackSpeed: 0.72, range: 180 },
        description_full: '朴刀蓄力後橫掃前方扇形區域，重斬能穿透敵人護甲。'
    },

    MA_CHAO: {
        id: 'ma_chao',
        name: '馬超',
        icon: '🐎',
        portrait: createOriginalGeneralPortrait({
            background: '#536d82', armor: '#a5a9a5', accent: '#e1c77f',
            hair: '#302b2a', headwear: 'plume', beard: 'mustache'
        }),
        weapon: '西涼鐵槍',
        description: '長槍直線突刺，貫穿沿途敵軍。',
        cost: 310,
        element: ELEMENTS.METAL,
        faction: FACTIONS.LIU,
        type: 'general',
        combatStyle: 'ironLanceCharge',
        stats: { damage: 26, attackSpeed: 0.9, range: 235 },
        description_full: '西涼鐵槍高速直刺，沿直線貫穿多名敵人，距離越遠仍保持槍勢。'
    },

    SUN_QUAN: {
        id: 'sun_quan',
        name: '孫權',
        icon: '🔥',
        portrait: createOriginalGeneralPortrait({
            background: '#88513c', armor: '#92754d', accent: '#f0ce75',
            hair: '#2a2825', headwear: 'crown', beard: 'mustache'
        }),
        weapon: '古錠刀',
        description: '火焰連斬累積節奏，收招爆燃。',
        cost: 300,
        element: ELEMENTS.FIRE,
        faction: FACTIONS.SUN,
        type: 'general',
        combatStyle: 'flameBladeCombo',
        stats: { damage: 23, attackSpeed: 1.05, range: 155, areaRadius: 72 },
        description_full: '古錠刀連續留下火刃軌跡；第三次斬擊收招引爆，灼燒附近敵人。'
    },

    ZHOU_YU: {
        id: 'zhou_yu',
        name: '周瑜',
        icon: '🔥',
        portrait: createOriginalGeneralPortrait({
            background: '#8a443e', armor: '#6e6470', accent: '#e6c982',
            hair: '#382a2a', headwear: 'circlet', beard: 'none'
        }),
        weapon: '長棍',
        description: '火種標記疊滿後引發連鎖爆破。',
        cost: 325,
        element: ELEMENTS.FIRE,
        faction: FACTIONS.SUN,
        type: 'general',
        combatStyle: 'fireSeed',
        stats: { damage: 20, attackSpeed: 1.05, range: 285, areaRadius: 78 },
        description_full: '長棍擊出火種標記目標，累積三枚後引爆標記並波及附近敵軍。'
    },

    LU_SU: {
        id: 'lu_su',
        name: '魯肅',
        icon: '🔱',
        portrait: createOriginalGeneralPortrait({
            background: '#65714e', armor: '#78674e', accent: '#d8c17f',
            hair: '#342d29', headwear: 'cap', beard: 'short'
        }),
        weapon: '九齒鈀',
        description: '長鈀勾敵近身，再以重砸震地。',
        cost: 260,
        element: ELEMENTS.EARTH,
        faction: FACTIONS.SUN,
        type: 'general',
        combatStyle: 'rakeAndSlam',
        stats: { damage: 22, attackSpeed: 0.85, range: 185, areaRadius: 58 },
        description_full: '九齒鈀先將目標勾向塔前，再重砸地面震擊周圍敵軍。'
    },

    LU_MENG: {
        id: 'lu_meng',
        name: '呂蒙',
        icon: '🛡️',
        portrait: createOriginalGeneralPortrait({
            background: '#4e6d69', armor: '#687d82', accent: '#dfc97f',
            hair: '#242a2c', headwear: 'helmet', beard: 'mustache'
        }),
        weapon: '長戟',
        description: '設下反擊陷阱，敵人踏入即受重擊。',
        cost: 280,
        element: ELEMENTS.WATER,
        faction: FACTIONS.SUN,
        type: 'general',
        combatStyle: 'counterTrap',
        stats: { damage: 23, attackSpeed: 0.95, range: 180 },
        description_full: '長戟攻擊會在敵人路徑留下陷阱；陷阱觸發時反擊並短暫定身。'
    },

    LU_XUN: {
        id: 'lu_xun',
        name: '陸遜',
        icon: '🗡️',
        portrait: createOriginalGeneralPortrait({
            background: '#526a83', armor: '#637b8d', accent: '#e6c780',
            hair: '#2b2c33', headwear: 'hood', beard: 'none'
        }),
        weapon: '飛燕雙劍',
        description: '瞬步連斬串連敵群，留下火線。',
        cost: 295,
        element: ELEMENTS.FIRE,
        faction: FACTIONS.SUN,
        type: 'general',
        combatStyle: 'swallowChain',
        stats: { damage: 18, attackSpeed: 1.35, range: 165 },
        description_full: '飛燕雙劍瞬步穿梭至多名敵人之間，連出火線並造成連鎖斬擊。'
    },

    LU_BU: {
        id: 'lu_bu',
        name: '呂布',
        icon: '🛡️',
        portrait: createOriginalGeneralPortrait({
            background: '#7a3737', armor: '#73534c', accent: '#f0c866',
            hair: '#211f24', headwear: 'horns', beard: 'long'
        }),
        weapon: '方天畫戟',
        description: '大範圍環身戟掃，壓制周圍敵軍。',
        cost: 450,
        element: ELEMENTS.METAL,
        faction: FACTIONS.CAO,
        type: 'general',
        combatStyle: 'halberdOverwhelm',
        stats: { damage: 42, attackSpeed: 0.55, range: 250, areaRadius: 235 },
        description_full: '方天畫戟施展近乎周身一圈的重掃，攻擊範圍極大，兼具單體重擊與清場。'
    },

    DONG_ZHUO: {
        id: 'dong_zhuo',
        name: '董卓',
        icon: '💣',
        portrait: createOriginalGeneralPortrait({
            background: '#69443d', armor: '#625250', accent: '#d4ae68',
            hair: '#282526', headwear: 'helmet', beard: 'long'
        }),
        weapon: '狼牙棒・火藥彈',
        description: '慢速重擊投擲炸彈，爆炸震退敵群。',
        cost: 400,
        element: ELEMENTS.FIRE,
        faction: FACTIONS.CAO,
        type: 'general',
        combatStyle: 'bombMace',
        stats: { damage: 48, attackSpeed: 0.48, range: 190, areaRadius: 96 },
        description_full: '狼牙棒蓄力砸下並拋出火藥彈，爆炸造成高額範圍傷害與擊退。'
    }
};

// ============ 士兵塔定義 ============
const SOLDIER_TOWERS = {
    // 步兵 - 基礎防禦
    INFANTRY: {
        id: 'infantry',
        name: '步兵',
        icon: '🪖',
        description: '主動移動尋敵，靠近後揮刀攻擊',
        cost: 50,
        element: ELEMENTS.EARTH,
        faction: FACTIONS.CAO,
        type: 'soldier',
        stats: {
            damage: 8,
            attackSpeed: 2.0,
            range: 42,
            healthPool: 60,
            moveSpeed: 82
        },
        description_full: '步兵會主動移動追擊敵人，進入短距離後揮刀攻擊。'
    },

    // 弩兵 - 單體傷害
    ARCHER: {
        id: 'archer',
        name: '弩兵',
        icon: '🏹',
        description: '單體精準傷害',
        cost: 80,
        element: ELEMENTS.METAL,
        faction: FACTIONS.CAO,
        type: 'soldier',
        stats: {
            damage: 16,
            attackSpeed: 1.5,
            range: 200,
            piercing: 0
        },
        description_full: '精準的弩箭能對單個敵人造成高傷害。'
    },

    // 投石車 - 範圍傷害
    CATAPULT: {
        id: 'catapult',
        name: '投石車',
        icon: '🎯',
        description: '範圍爆炸傷害',
        cost: 120,
        element: ELEMENTS.FIRE,
        faction: FACTIONS.CAO,
        type: 'soldier',
        stats: {
            damage: 20,
            attackSpeed: 1.0,
            range: 250,
            areaRadius: 100
        },
        description_full: '投石車發射石塊造成範圍爆炸，可對100半徑內的敵人造成傷害。'
    },

    // 騎兵 - 快速移動
    CAVALRY: {
        id: 'cavalry',
        name: '騎兵',
        icon: '🐴',
        description: '快速移動追敵，近身突擊',
        cost: 100,
        element: ELEMENTS.FIRE,
        faction: FACTIONS.LIU,
        type: 'soldier',
        stats: {
            damage: 12,
            attackSpeed: 3.0,
            range: 50,
            moveSpeed: 150
        },
        description_full: '騎兵會快速移動追擊敵人，靠近後以高速近身突擊。'
    },

    // 法師塔 - 法術傷害
    MAGE_TOWER: {
        id: 'mage',
        name: '法師塔',
        icon: '✨',
        description: '閃亮火球遠距攻擊',
        cost: 110,
        element: ELEMENTS.WATER,
        faction: FACTIONS.SUN,
        type: 'soldier',
        stats: {
            damage: 18,
            attackSpeed: 1.3,
            range: 300,
            magicResistance: 0.3
        },
        description_full: '法師塔施放閃亮的火球，能攻擊遠距離敵人。'
    },

    // 火砲塔 - 持續火焰
    BOMBARD_TOWER: {
        id: 'bombard',
        name: '火砲塔',
        icon: '🔥',
        description: '遠距離範圍爆炸',
        cost: 140,
        element: ELEMENTS.FIRE,
        faction: FACTIONS.CAO,
        type: 'soldier',
        stats: {
            damage: 24,
            attackSpeed: 0.65,
            range: 360,
            areaRadius: 90
        },
        description_full: '發射飛彈般的砲彈，落地後對周圍敵人造成爆炸傷害。'
    }
};

function getTowerPortraitMarkup(towerDef) {
    if (towerDef.id === 'mage') {
        return `<svg class="mage-tower-icon" viewBox="0 0 64 76" role="img" aria-label="法師塔，塔身閃電與發光星星">
            <circle class="mage-star-glow" cx="32" cy="15" r="13" fill="#71e9ff"/>
            <path class="mage-star" d="m32 4 3.2 7.2 7.8.7-5.9 5.2 1.8 7.6-6.9-4-6.9 4 1.8-7.6-5.9-5.2 7.8-.7z" fill="#fff5a6" stroke="#fff0a0" stroke-width="1.5"/>
            <path d="M19 31 32 23l13 8-4 5H23zM23 35h18l5 34H18z" fill="#374c78" stroke="#cfb76a" stroke-width="2"/>
            <path d="M17 69h30v4H17zM23 39h18M21 59h22" fill="none" stroke="#e0c775" stroke-width="2"/>
            <path class="mage-lightning" d="m36 38-9 13h7l-6 13 13-17h-7l5-9z" fill="#aaf7ff" stroke="#e5ffff" stroke-width="1"/>
            <path d="M23 34 32 29l9 5" fill="none" stroke="#fff0a0" stroke-width="2"/>
        </svg>`;
    }
    if (towerDef.id === 'bombard') {
        return `<svg class="pagoda-icon" viewBox="0 0 64 76" role="img" aria-label="火砲塔寶塔與燃燒火焰">
            <g class="pagoda-flame">
                <path d="M32 35C21 29 29 22 27 14c8 5 10 10 9 15 6-5 8-11 6-17 11 10 7 19-2 23z" fill="#f4511e"/>
                <path class="pagoda-flame-core" d="M32 35c-7-5-2-10-1-15 6 5 8 10 4 15z" fill="#ffd54f"/>
            </g>
            <path d="M25 40h14v9H25zM21 51h22v9H21zM17 63h30v8H17z" fill="#6e3427" stroke="#d7a64b" stroke-width="2"/>
            <path d="M19 41 32 35l13 6 5 3-7-1H21l-7 1zM14 52l18-7 18 7 5 3-9-1H19l-9 1zM9 64l23-8 23 8 5 3-10-1H14l-10 1z" fill="#8d422c" stroke="#f0c466" stroke-width="2" stroke-linejoin="round"/>
            <path d="M30 71h4V33h-4zM27 72h10" fill="#d7a64b"/>
            <path d="M27 44h3v3h-3zm8 0h3v3h-3zm-11 9h3v4h-3zm13 0h3v4h-3zm-14 12h4v4h-4zm16 0h4v4h-4z" fill="#ffd36c"/>
        </svg>`;
    }
    return towerDef.portrait
        ? `<img class="tower-portrait" src="${towerDef.portrait}" alt="${towerDef.name}">`
        : towerDef.icon;
}

function drawBombardTower(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);

    drawHexagonalBase(ctx, 0, 0, 25, '#4b3329', '#d4af37', 2);

    const drawRoof = (halfWidth, topY, bottomY) => {
        ctx.beginPath();
        ctx.moveTo(-halfWidth, bottomY);
        ctx.lineTo(-halfWidth - 4, bottomY + 2);
        ctx.lineTo(-halfWidth + 1, bottomY - 2);
        ctx.lineTo(0, topY);
        ctx.lineTo(halfWidth - 1, bottomY - 2);
        ctx.lineTo(halfWidth + 4, bottomY + 2);
        ctx.lineTo(halfWidth, bottomY);
        ctx.closePath();
        ctx.fillStyle = '#8d422c';
        ctx.fill();
        ctx.strokeStyle = '#f0c466';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    };

    ctx.fillStyle = '#6e3427';
    ctx.fillRect(-8, 7, 16, 12);
    ctx.fillRect(-6, -3, 12, 9);
    ctx.fillRect(-4, -12, 8, 8);
    ctx.fillStyle = '#ffd36c';
    ctx.fillRect(-5, 10, 3, 4);
    ctx.fillRect(2, 10, 3, 4);
    ctx.fillRect(-4, 0, 2, 3);
    ctx.fillRect(2, 0, 2, 3);
    drawRoof(12, 4, 8);
    drawRoof(9, -6, -2);
    drawRoof(6, -15, -11);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(0, -20);
    ctx.stroke();

    const flicker = Math.sin(time * 11);
    ctx.save();
    ctx.translate(Math.sin(time * 6) * 1.5, -20 + flicker * 0.8);
    ctx.scale(0.9 + flicker * 0.07, 0.95 + Math.sin(time * 13) * 0.09);
    ctx.shadowColor = '#ff6d00';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.bezierCurveTo(-15, -9, -4, -13, -3, -23);
    ctx.bezierCurveTo(5, -18, 8, -11, 5, -7);
    ctx.bezierCurveTo(12, -14, 11, -19, 9, -22);
    ctx.bezierCurveTo(21, -11, 10, -3, 7, 0);
    ctx.closePath();
    const flameGradient = ctx.createLinearGradient(0, -24, 0, 0);
    flameGradient.addColorStop(0, '#fff176');
    flameGradient.addColorStop(0.42, '#ff9800');
    flameGradient.addColorStop(1, '#e53935');
    ctx.fillStyle = flameGradient;
    ctx.fill();
    ctx.restore();

    ctx.restore();
}

function drawMageTower(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);

    drawHexagonalBase(ctx, 0, 0, 25, '#263448', '#d4af37', 2);

    const bodyGradient = ctx.createLinearGradient(-12, 0, 12, 0);
    bodyGradient.addColorStop(0, '#293d64');
    bodyGradient.addColorStop(0.5, '#6178a6');
    bodyGradient.addColorStop(1, '#293d64');
    ctx.fillStyle = bodyGradient;
    ctx.strokeStyle = '#d9c477';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-11, 18);
    ctx.lineTo(-8, -11);
    ctx.lineTo(-4, -17);
    ctx.lineTo(4, -17);
    ctx.lineTo(8, -11);
    ctx.lineTo(11, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#283b60';
    ctx.beginPath();
    ctx.moveTo(-12, -13);
    ctx.lineTo(0, -21);
    ctx.lineTo(12, -13);
    ctx.lineTo(8, -10);
    ctx.lineTo(-8, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = `rgba(174, 250, 255, ${0.72 + Math.sin(time * 7) * 0.2})`;
    ctx.lineWidth = 4;
    ctx.shadowColor = '#63eaff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(3, -9);
    ctx.lineTo(-4, -1);
    ctx.lineTo(2, 0);
    ctx.lineTo(-4, 12);
    ctx.lineTo(5, 3);
    ctx.lineTo(0, 2);
    ctx.lineTo(4, -5);
    ctx.stroke();
    ctx.shadowBlur = 0;

    const pulse = 0.88 + (Math.sin(time * 5) + 1) * 0.1;
    ctx.save();
    ctx.translate(0, -27);
    ctx.rotate(Math.sin(time * 2) * 0.08);
    ctx.scale(pulse, pulse);
    const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 15);
    glow.addColorStop(0, 'rgba(255,255,190,0.75)');
    glow.addColorStop(1, 'rgba(104,225,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = '#fff08a';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#fff4a8';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let point = 0; point < 10; point++) {
        const angle = -Math.PI / 2 + point * Math.PI / 5;
        const radius = point % 2 === 0 ? 8 : 3.6;
        const starX = Math.cos(angle) * radius;
        const starY = Math.sin(angle) * radius;
        if (point === 0) ctx.moveTo(starX, starY);
        else ctx.lineTo(starX, starY);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
}

const TOWER_PORTRAIT_IMAGES = new Map();

function getTowerPortraitImage(src) {
    if (!TOWER_PORTRAIT_IMAGES.has(src)) {
        const image = new Image();
        image.src = src;
        TOWER_PORTRAIT_IMAGES.set(src, image);
    }
    return TOWER_PORTRAIT_IMAGES.get(src);
}

function drawHexagonalBase(ctx, x, y, radius, fill, stroke, lineWidth) {
    ctx.beginPath();
    for (let side = 0; side < 6; side++) {
        const angle = -Math.PI / 2 + side * Math.PI / 3;
        const pointX = x + Math.cos(angle) * radius;
        const pointY = y + Math.sin(angle) * radius;
        if (side === 0) ctx.moveTo(pointX, pointY);
        else ctx.lineTo(pointX, pointY);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
}

/**
 * 塔類定義
 */
class Tower {
    constructor(x, y, towerDef) {
        this.x = x;
        this.y = y;
        this.definition = towerDef;
        this.portrait = towerDef.portrait ? getTowerPortraitImage(towerDef.portrait) : null;
        this.stats = { ...towerDef.stats };
        this.level = 1;
        this.health = this.stats.healthPool || 100;
        this.maxHealth = this.stats.healthPool || 100;
        this.radius = 25;
        this.damageFlash = 0;
        this.lastAttackTime = 0;
        this.target = null;
        this.homeX = x;
        this.homeY = y;
        this.mobilePath = [];
        this.mobilePathIndex = 0;
        this.mobilePathTimer = 0;
        this.mobileDestinationKey = null;
        this.particles = [];
        this.projectiles = [];
        this.attackEffects = [];
        this.traps = [];
        this.attackCounter = 0;
        this.attackSpeedBoostTimer = 0;
        this.upgradeCost = Math.floor(towerDef.cost * 1.5);
    }

    update(dt, enemies) {
        this.lastAttackTime += dt;
        this.damageFlash = Math.max(0, this.damageFlash - dt);
        
        // 更新粒子效果
        this.particles = this.particles.filter(p => !p.isDead());
        this.particles.forEach(p => p.update(dt));
        this.updateProjectiles(dt, enemies);
        this.attackEffects.forEach(effect => effect.age += dt);
        this.attackEffects = this.attackEffects.filter(effect => effect.age < effect.duration);
        this.attackSpeedBoostTimer = Math.max(0, this.attackSpeedBoostTimer - dt);
        this.updateTraps(dt, enemies);

        if (this.definition.id === 'infantry' || this.definition.id === 'cavalry') {
            this.updateMobileUnit(dt, enemies);
            return;
        }

        // 尋找目標
        const range = this.stats.range;
        const potentialTargets = enemies.filter(e => 
            distance({ x: this.x, y: this.y }, { x: e.x, y: e.y }) <= range && e.health > 0
        );

        if (potentialTargets.length > 0) {
            // 優先攻擊最前面的敵人（走得最遠的）
            this.target = potentialTargets.reduce((closest, enemy) => {
                return enemy.pathProgress > closest.pathProgress ? enemy : closest;
            });

            // 檢查是否可以攻擊
            const attackSpeed = this.stats.attackSpeed * (this.attackSpeedBoostTimer > 0 ? 1.5 : 1);
            const attackCooldown = 1 / attackSpeed;
            if (this.lastAttackTime >= attackCooldown) {
                this.attack(this.target, enemies);
                this.lastAttackTime = 0;
            }
        } else {
            this.target = null;
        }
    }

    updateMobileUnit(dt, enemies) {
        const target = enemies.reduce((closest, enemy) => {
            if (enemy.health <= 0) return closest;
            return !closest || distance(this, enemy) < distance(this, closest)
                ? enemy
                : closest;
        }, null);
        this.target = target;

        if (target && distance(this, target) <= this.stats.range) {
            this.mobilePath = [];
            this.mobileDestinationKey = null;
            const attackSpeed = this.stats.attackSpeed *
                (this.attackSpeedBoostTimer > 0 ? 1.5 : 1);
            if (this.lastAttackTime >= 1 / attackSpeed) {
                this.attack(target, enemies);
                this.lastAttackTime = 0;
            }
            return;
        }

        const destination = target || { x: this.homeX, y: this.homeY };
        const destinationHex = pixelToHex(destination.x, destination.y);
        const destinationKey = hexKey(destinationHex);
        if (!target && distance(this, destination) <= 1) {
            this.mobilePath = [];
            this.mobilePathIndex = 0;
            this.mobileDestinationKey = destinationKey;
            this.mobilePathTimer = 0.4;
            return;
        }
        this.mobilePathTimer -= dt;

        if (destinationKey !== this.mobileDestinationKey ||
            this.mobilePathTimer <= 0) {
            const currentHex = pixelToHex(this.x, this.y);
            this.mobilePath = findHexPath(currentHex, destinationHex, obstacleKeys());
            this.mobilePathIndex = this.mobilePath.length > 1 ? 1 : this.mobilePath.length;
            this.mobileDestinationKey = destinationKey;
            this.mobilePathTimer = 0.4;
        }

        let moveDistance = this.stats.moveSpeed * dt;
        while (moveDistance > 0 && this.mobilePathIndex < this.mobilePath.length) {
            const waypoint = hexToPixel(this.mobilePath[this.mobilePathIndex]);
            const distanceToWaypoint = distance(this, waypoint);
            if (distanceToWaypoint <= moveDistance) {
                this.x = waypoint.x;
                this.y = waypoint.y;
                moveDistance -= distanceToWaypoint;
                this.mobilePathIndex++;
            } else {
                const direction = getDirection(this, waypoint);
                this.x += direction.x * moveDistance;
                this.y += direction.y * moveDistance;
                moveDistance = 0;
            }
        }

        if (this.mobilePath.length &&
            this.mobilePathIndex >= this.mobilePath.length) {
            const stopDistance = target ? this.stats.range : 1;
            const distanceToDestination = distance(this, destination);
            const travelDistance = Math.min(
                moveDistance,
                Math.max(0, distanceToDestination - stopDistance)
            );
            if (travelDistance > 0) {
                const direction = getDirection(this, destination);
                this.x += direction.x * travelDistance;
                this.y += direction.y * travelDistance;
            }
        }
    }

    attack(target, enemies = [target]) {
        if (!target || target.health <= 0) return;

        let damage = this.stats.damage * this.level;
        damage *= this.getAuraDamageMultiplier();
        let isCritical = false;
        if (this.stats.criticalChance) {
            isCritical = Math.random() < this.stats.criticalChance;
            if (isCritical) damage *= this.stats.criticalDamage;
        }

        const id = this.definition.id;
        this.attackCounter++;
        if (this.definition.combatStyle) {
            this.performSpecialAttack(this.definition.combatStyle, target, enemies, damage);
        } else if (id === 'archer' || id === 'catapult' || id === 'mage' || id === 'bombard') {
            this.launchProjectile(target, damage);
        } else {
            if (id === 'infantry' || id === 'cavalry') this.addAttackEffect('slash', target);
            if (this.stats.areaRadius) {
                this.dealAreaDamage(target, damage, enemies);
            } else {
                this.applyHit(target, damage);
            }
        }

        this.createAttackParticles();
        if (typeof playSound === 'function') playSound('attack');
    }

    getAuraDamageMultiplier() {
        return gameState.towers.reduce((multiplier, source) => {
            if (source === this || !source.stats.auraRadius) return multiplier;
            const distanceToAura = distance(this, source);
            return distanceToAura <= source.stats.auraRadius
                ? multiplier * (source.stats.auraBonus || 1)
                : multiplier;
        }, 1);
    }

    performSpecialAttack(style, target, enemies, damage) {
        switch (style) {
            case 'commandSword':
                this.applyHit(target, damage);
                this.addAttackEffect('command-slash', target, '#d6d9ff', 58);
                if (this.attackCounter % 3 === 0) {
                    this.applyLineDamage(this, target, this.stats.range, 38, damage * 1.4, enemies);
                    this.addAttackEffect('shadow-charge', target, '#a78bfa', this.stats.range);
                }
                break;
            case 'iceTwinBlades':
                for (let hit = 0; hit < 3; hit++) this.applyHit(target, damage * 0.38);
                target.applySlowEffect(2.2, 0.38);
                if (this.attackCounter % 4 === 0) target.applyStunEffect(0.55);
                this.addAttackEffect('ice-cross', target, '#8cecff', 42);
                break;
            case 'shadowVortex': {
                const burstDamage = damage * (this.attackCounter % 2 === 0 ? 1.7 : 0.7);
                enemies.forEach(enemy => {
                    if (enemy.health <= 0 || distance(target, enemy) > this.stats.areaRadius) return;
                    enemy.applyPullEffect(target.x, target.y, 26);
                    enemy.applySlowEffect(1.8, 0.3);
                    this.applyHit(enemy, burstDamage);
                });
                this.addAttackEffect('shadow-vortex', target, '#ad79ff', this.stats.areaRadius);
                break;
            }
            case 'ricochetOrb':
                this.launchRicochet(target, enemies, damage);
                break;
            case 'dualAxeWhirlwind':
                this.applyLineDamage(this, target, this.stats.range, 26, damage * 0.55, enemies);
                this.applyAreaHit(target.x, target.y, damage * 0.7, enemies, this.stats.areaRadius);
                this.attackSpeedBoostTimer = 1.6;
                this.addAttackEffect('axe-dash', target, '#e8d19b', this.stats.range);
                this.addAttackEffect('axe-whirlwind', target, '#e8d19b', this.stats.areaRadius);
                break;
            case 'heavyBladeCleave': {
                const direction = getDirection(this, target);
                enemies.forEach(enemy => {
                    if (enemy.health <= 0 || distance(this, enemy) > this.stats.range) return;
                    const toEnemy = getDirection(this, enemy);
                    const dot = direction.x * toEnemy.x + direction.y * toEnemy.y;
                    if (dot < 0.45) return;
                    const armorPiercingDamage = damage / Math.max(0.2, 1 - enemy.armor);
                    this.applyHit(enemy, armorPiercingDamage);
                });
                this.addAttackEffect('heavy-cleave', target, '#ffd27c', 72);
                break;
            }
            case 'ironLanceCharge':
                this.applyLineDamage(this, target, this.stats.range, 30, damage * 1.25, enemies);
                this.addAttackEffect('lance-thrust', target, '#e4f0ff', this.stats.range);
                break;
            case 'flameBladeCombo':
                for (let hit = 0; hit < 3; hit++) this.applyHit(target, damage * 0.36);
                target.applyBurnEffect(damage * 0.1, 1.2);
                if (this.attackCounter % 3 === 0) {
                    this.applyAreaHit(target.x, target.y, damage * 1.25, enemies, this.stats.areaRadius);
                }
                this.addAttackEffect('flame-combo', target, '#ff9b42', this.stats.areaRadius);
                break;
            case 'fireSeed':
                target.fireMarks = (target.fireMarks || 0) + 1;
                if (target.fireMarks >= 3) {
                    target.fireMarks = 0;
                    this.applyAreaHit(target.x, target.y, damage * 1.8, enemies, this.stats.areaRadius);
                    this.addAttackEffect('fire-seed-burst', target, '#ff7043', this.stats.areaRadius);
                } else {
                    this.applyHit(target, damage * 0.35);
                    this.addAttackEffect('fire-seed-mark', target, '#ffcc66', 30);
                }
                break;
            case 'rakeAndSlam':
                target.applyPullEffect(this.x, this.y, 32);
                this.applyHit(target, damage * 0.8);
                this.applyAreaHit(target.x, target.y, damage * 0.7, enemies, this.stats.areaRadius);
                this.addAttackEffect('rake-hook', target, '#d5bd85', this.stats.areaRadius);
                break;
            case 'counterTrap':
                if (this.traps.length >= 3) this.traps.shift();
                this.traps.push({
                    x: target.x,
                    y: target.y,
                    radius: 25,
                    damage: damage * 2.2,
                    duration: 4
                });
                this.addAttackEffect('counter-trap', target, '#9cc9aa', 28);
                break;
            case 'swallowChain': {
                let source = target;
                const chained = new Set([target]);
                for (let hop = 0; hop < 4 && source; hop++) {
                    this.applyHit(source, damage * Math.pow(0.82, hop));
                    source.applyBurnEffect(damage * 0.08, 1.4);
                    this.addAttackEffect('swallow-chain', source, '#ffbb55', 24, hop ? target : this);
                    const next = enemies
                        .filter(enemy => enemy.health > 0 && !chained.has(enemy) &&
                            distance(source, enemy) <= 95)
                        .sort((a, b) => distance(source, a) - distance(source, b))[0];
                    if (!next) break;
                    chained.add(next);
                    source = next;
                }
                break;
            }
            case 'halberdOverwhelm':
                enemies.forEach(enemy => {
                    if (enemy.health > 0 && distance(this, enemy) <= this.stats.areaRadius) {
                        this.applyHit(enemy, damage * (enemy === target ? 1.3 : 0.9));
                    }
                });
                this.addAttackEffect('halberd-ring', this, '#ff5b56', this.stats.areaRadius);
                break;
            case 'bombMace':
                this.launchBomb(target, damage * 1.4);
                break;
            default:
                this.applyHit(target, damage);
        }
    }

    applyLineDamage(origin, target, maxLength, halfWidth, damage, enemies) {
        const direction = getDirection(origin, target);
        enemies.forEach(enemy => {
            if (enemy.health <= 0) return;
            const dx = enemy.x - origin.x;
            const dy = enemy.y - origin.y;
            const along = dx * direction.x + dy * direction.y;
            const across = Math.abs(dx * direction.y - dy * direction.x);
            if (along >= 0 && along <= maxLength && across <= halfWidth) {
                this.applyHit(enemy, damage);
            }
        });
    }

    launchRicochet(target, enemies, damage) {
        const targets = [target];
        const visited = new Set(targets);
        while (targets.length < 4) {
            const previous = targets[targets.length - 1];
            const next = enemies
                .filter(enemy => enemy.health > 0 && !visited.has(enemy) && distance(previous, enemy) <= 150)
                .sort((a, b) => distance(previous, a) - distance(previous, b))[0];
            if (!next) break;
            targets.push(next);
            visited.add(next);
        }
        this.projectiles.push({
            kind: 'ricochet',
            targets,
            targetIndex: 0,
            target,
            startX: this.x,
            startY: this.y,
            x: this.x,
            y: this.y,
            progress: 0,
            duration: 0.22,
            damage,
            arcHeight: 34
        });
    }

    launchBomb(target, damage) {
        const flightDistance = distance(this, target);
        this.projectiles.push({
            kind: 'bomb',
            target,
            startX: this.x,
            startY: this.y - 8,
            x: this.x,
            y: this.y - 8,
            progress: 0,
            duration: Math.max(0.3, flightDistance / 260),
            arcHeight: Math.min(95, 25 + flightDistance * 0.12),
            damage
        });
        this.addAttackEffect('mace-windup', target, '#d8a26b', 35);
    }

    updateTraps(dt, enemies) {
        for (let i = this.traps.length - 1; i >= 0; i--) {
            const trap = this.traps[i];
            trap.duration -= dt;
            const target = enemies.find(enemy =>
                enemy.health > 0 && distance(trap, enemy) <= trap.radius
            );
            if (target) {
                this.applyHit(target, trap.damage);
                target.applyStunEffect(0.8);
                this.addAttackEffect('counter-trap-burst', target, '#b8f0cf', 42);
                this.traps.splice(i, 1);
            } else if (trap.duration <= 0) {
                this.traps.splice(i, 1);
            }
        }
    }

    launchProjectile(target, damage) {
        const id = this.definition.id;
        const kind = id === 'archer' ? 'arrow' :
            id === 'catapult' ? 'stone' :
            id === 'mage' ? 'fireball' : 'missile';
        const flightDistance = distance(this, target);
        this.projectiles.push({
            kind,
            target,
            startX: this.x,
            startY: this.y - 8,
            x: this.x,
            y: this.y - 8,
            progress: 0,
            duration: Math.max(0.22, flightDistance / (kind === 'arrow' ? 520 : 390)),
            arcHeight: Math.min(115, 35 + flightDistance * 0.18),
            damage,
            rolling: false,
            rollAge: 0,
            rollDuration: 0.75
        });
    }

    updateProjectiles(dt, enemies) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const projectile = this.projectiles[i];
            if (projectile.rolling) {
                projectile.rollAge += dt;
                projectile.x += projectile.rollVx * dt;
                projectile.y += projectile.rollVy * dt;
                if (projectile.rollAge >= projectile.rollDuration) this.projectiles.splice(i, 1);
                continue;
            }

            if (projectile.kind === 'ricochet') {
                while (projectile.targetIndex < projectile.targets.length &&
                    projectile.targets[projectile.targetIndex].health <= 0) {
                    projectile.targetIndex++;
                }
                if (projectile.targetIndex >= projectile.targets.length) {
                    this.projectiles.splice(i, 1);
                    continue;
                }
                projectile.target = projectile.targets[projectile.targetIndex];
            }

            projectile.progress = Math.min(1, projectile.progress + dt / projectile.duration);
            const target = projectile.target;
            const endX = target.x;
            const endY = target.y;
            const progress = projectile.progress;
            projectile.x = projectile.startX + (endX - projectile.startX) * progress;
            projectile.y = projectile.startY + (endY - projectile.startY) * progress -
                Math.sin(progress * Math.PI) * projectile.arcHeight;

            if (progress < 1) continue;

            if (projectile.kind === 'ricochet') {
                this.applyHit(target, projectile.damage * (1 + projectile.targetIndex * 0.22));
                projectile.targetIndex++;
                if (projectile.targetIndex < projectile.targets.length) {
                    projectile.startX = endX;
                    projectile.startY = endY;
                    projectile.progress = 0;
                } else {
                    this.projectiles.splice(i, 1);
                }
            } else if (projectile.kind === 'bomb') {
                this.applyAreaHit(endX, endY, projectile.damage, enemies, this.stats.areaRadius || 96);
                enemies.forEach(enemy => {
                    if (enemy.health > 0 && distance({ x: endX, y: endY }, enemy) <= (this.stats.areaRadius || 96)) {
                        enemy.applyKnockbackEffect(0.55);
                    }
                });
                this.addAttackEffect('bomb-explosion', { x: endX, y: endY }, '#ff8b38', this.stats.areaRadius || 96);
                this.projectiles.splice(i, 1);
            } else if (projectile.kind === 'stone') {
                this.applyAreaHit(endX, endY, projectile.damage, enemies);
                this.addAttackEffect('impact', { x: endX, y: endY }, '#d5b68a', this.stats.areaRadius);
                const direction = getDirection(this, { x: endX, y: endY });
                projectile.rolling = true;
                projectile.rollAge = 0;
                projectile.rollVx = direction.x * 115;
                projectile.rollVy = direction.y * 115;
                projectile.y = endY;
            } else {
                if (projectile.kind === 'missile') {
                    this.applyAreaHit(endX, endY, projectile.damage, enemies);
                    this.addAttackEffect('impact', { x: endX, y: endY }, '#ff8b38', this.stats.areaRadius);
                } else {
                    if (target.health > 0) this.applyHit(target, projectile.damage);
                }
                if (projectile.kind === 'fireball') {
                    this.addAttackEffect('impact', { x: endX, y: endY }, '#ffbb45', 36);
                }
                this.projectiles.splice(i, 1);
            }
        }
    }

    applyHit(target, damage) {
        if (!target || target.health <= 0) return;
        const elementalMultiplier = calculateElementalDamage(
            this.definition.element,
            target.element || ELEMENTS.EARTH
        );
        target.takeDamage(damage * elementalMultiplier);

        // 減速效果
        if (this.stats.slowAmount) {
            target.applySlowEffect(
                this.stats.slowDuration,
                this.stats.slowAmount
            );
        }

        // 眩暈效果
        if (this.stats.stunChance && Math.random() < this.stats.stunChance) {
            target.applyStunEffect(this.stats.stunDuration);
        }

        if (this.stats.burnDamage && target.health > 0) {
            target.applyBurnEffect(
                this.stats.burnDamage,
                this.stats.burnDuration
            );
        }
    }

    dealAreaDamage(centerTarget, damage, enemies) {
        this.applyAreaHit(centerTarget.x, centerTarget.y, damage, enemies);
    }

    applyAreaHit(x, y, damage, enemies, areaRadius = this.stats.areaRadius || 0) {
        enemies.forEach(enemy => {
            if (enemy.health > 0 && distance({ x, y }, enemy) <= areaRadius) {
                this.applyHit(enemy, damage);
            }
        });
    }

    addAttackEffect(type, target, color, radius, start = this) {
        const effect = {
            type,
            x: target.x,
            y: target.y,
            startX: start.x,
            startY: start.y,
            angle: getAngle(start, target),
            color: color || '#f4f4f4',
            radius: radius || 0,
            age: 0,
            duration: type === 'slash' ? 0.24 : 0.55
        };
        this.attackEffects.push(effect);
    }

    createAttackParticles() {
        const particleCount = 6;
        const colors = {
            [ELEMENTS.FIRE]: '#ff9e80',
            [ELEMENTS.WATER]: '#80d6ff',
            [ELEMENTS.METAL]: '#cfd8dc',
            [ELEMENTS.WOOD]: '#b9f6ca',
            [ELEMENTS.EARTH]: '#ffd54f'
        };
        const color = colors[this.definition.element] || '#f5f5f5';
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            const speed = 120;
            this.particles.push(new Particle(
                this.x,
                this.y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                4,
                color,
                0.4
            ));
        }
    }

    draw(ctx) {
        // 特殊處理步兵塔圖案與名稱
        if (this.definition.id === 'infantry') {
            drawHexagonalBase(ctx, this.x, this.y, 25, '#4a6b4b', '#d4af37', 3);

            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillStyle = '#fff';
            ctx.fillText(this.displayName || this.definition.name, this.x, this.y - 26);

            ctx.font = 'bold 20px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#f2f2f2';
            ctx.fillText(this.definition.icon, this.x, this.y - 4);
        } else if (this.definition.id === 'mage') {
            drawMageTower(ctx, this.x, this.y, performance.now() / 1000);
            ctx.save();
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(this.displayName || this.definition.name, this.x, this.y - 44);
            ctx.restore();
        } else if (this.definition.id === 'bombard') {
            drawBombardTower(ctx, this.x, this.y, performance.now() / 1000);
            ctx.save();
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(this.displayName || this.definition.name, this.x, this.y - 46);
            ctx.restore();
        } else {
            // 繪製塔
            const isGeneral = this.definition.type === 'general';
            const isSoldier = this.definition.type === 'soldier';
            const towerRadius = isGeneral ? 26 : 25;
            const fill = this.definition.element === ELEMENTS.FIRE ? '#ff6b6b' : '#d4af37';
            if (isGeneral || isSoldier) {
                drawHexagonalBase(
                    ctx,
                    this.x,
                    this.y,
                    towerRadius,
                    fill,
                    isGeneral ? '#f7d865' : '#d4af37',
                    2
                );
            } else {
                ctx.fillStyle = fill;
                ctx.beginPath();
                ctx.arc(this.x, this.y, towerRadius, 0, Math.PI * 2);
                ctx.fill();
            }

            if (this.definition.type === 'general' || this.definition.type === 'soldier') {
                ctx.save();
                ctx.font = 'bold 14px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.fillStyle = '#ffffff';
                ctx.fillText(this.displayName || this.definition.name, this.x, this.y - 26);
                ctx.restore();
            }

            if (this.portrait && this.portrait.complete && this.portrait.naturalWidth) {
                ctx.save();
                ctx.beginPath();
                ctx.arc(this.x, this.y, 11, 0, Math.PI * 2);
                ctx.clip();
                ctx.drawImage(this.portrait, this.x - 11, this.y - 11, 22, 22);
                ctx.restore();
                ctx.strokeStyle = '#f7d865';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(this.x, this.y, 13, 0, Math.PI * 2);
                ctx.stroke();
            } else {
                ctx.font = 'bold 20px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(this.definition.icon, this.x, this.y);
            }
        }

        // 繪製攻擊範圍 (當選中時)
        if (gameState && gameState.selectedTower === this) {
            ctx.strokeStyle = 'rgba(255, 106, 106, 0.35)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.stats.range * 1.15, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 繪製生命值條
        if (this.health < this.maxHealth) {
            const barWidth = 50;
            const barHeight = 5;
            ctx.fillStyle = '#333';
            ctx.fillRect(this.x - barWidth/2, this.y - 35, barWidth, barHeight);
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(this.x - barWidth/2, this.y - 35, barWidth * (this.health / this.maxHealth), barHeight);
        }
        if (this.damageFlash > 0) {
            ctx.strokeStyle = `rgba(255, 70, 70, ${this.damageFlash / 0.18})`;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius + 5, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 繪製粒子效果
        this.particles.forEach(p => p.draw(ctx));
    }

    drawAttackEffects(ctx) {
        this.traps.forEach(trap => {
            ctx.save();
            ctx.globalAlpha = Math.min(0.85, trap.duration / 2);
            ctx.strokeStyle = '#b8f0cf';
            ctx.fillStyle = 'rgba(86, 155, 117, 0.22)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(trap.x, trap.y, trap.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(trap.x - 12, trap.y);
            ctx.lineTo(trap.x + 12, trap.y);
            ctx.moveTo(trap.x, trap.y - 12);
            ctx.lineTo(trap.x, trap.y + 12);
            ctx.stroke();
            ctx.restore();
        });

        this.projectiles.forEach(projectile => {
            ctx.save();
            if (projectile.kind === 'ricochet') {
                ctx.translate(projectile.x, projectile.y);
                ctx.shadowColor = '#8cecff';
                ctx.shadowBlur = 18;
                ctx.fillStyle = '#b5f5ff';
                ctx.beginPath();
                ctx.arc(0, 0, 8, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#5dd9ff';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(-14, -8);
                ctx.lineTo(-5, -2);
                ctx.lineTo(-12, 4);
                ctx.lineTo(-3, 10);
                ctx.stroke();
            } else if (projectile.kind === 'bomb') {
                ctx.translate(projectile.x, projectile.y);
                ctx.shadowColor = '#ff8736';
                ctx.shadowBlur = 14;
                ctx.fillStyle = '#46342b';
                ctx.strokeStyle = '#ffbd5a';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, 9, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(6, -6);
                ctx.quadraticCurveTo(13, -15, 17, -8);
                ctx.stroke();
            } else if (projectile.kind === 'arrow') {
                const angle = getAngle(projectile, projectile.target);
                ctx.translate(projectile.x, projectile.y);
                ctx.rotate(angle);
                ctx.strokeStyle = '#f4e3b2';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(-11, 0);
                ctx.lineTo(9, 0);
                ctx.stroke();
                ctx.fillStyle = '#fff1c4';
                ctx.beginPath();
                ctx.moveTo(12, 0);
                ctx.lineTo(5, -4);
                ctx.lineTo(5, 4);
                ctx.closePath();
                ctx.fill();
            } else if (projectile.kind === 'stone') {
                ctx.translate(projectile.x, projectile.y);
                ctx.rotate(projectile.rolling ? projectile.rollAge * 9 : 0);
                ctx.fillStyle = '#77736d';
                ctx.strokeStyle = '#d1c7b5';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.ellipse(0, 0, 10, 8, -0.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            } else {
                const isFireball = projectile.kind === 'fireball';
                ctx.translate(projectile.x, projectile.y);
                ctx.rotate(getAngle(
                    { x: projectile.startX, y: projectile.startY },
                    projectile.target
                ));
                ctx.shadowColor = isFireball ? '#ffb52e' : '#ff5a24';
                ctx.shadowBlur = isFireball ? 22 : 14;
                if (isFireball) {
                    ctx.fillStyle = '#fff176';
                    ctx.beginPath();
                    ctx.arc(0, 0, 9, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.shadowBlur = 0;
                    ctx.strokeStyle = 'rgba(255,230,110,0.8)';
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.moveTo(-8, 0);
                    ctx.lineTo(-18, 0);
                    ctx.stroke();
                } else {
                    ctx.fillStyle = '#c94a27';
                    ctx.beginPath();
                    ctx.moveTo(9, 0);
                    ctx.lineTo(1, -5);
                    ctx.lineTo(-11, -4);
                    ctx.lineTo(-13, 0);
                    ctx.lineTo(-11, 4);
                    ctx.lineTo(1, 5);
                    ctx.closePath();
                    ctx.fill();
                    ctx.shadowBlur = 0;
                    ctx.fillStyle = '#ffd36b';
                    ctx.beginPath();
                    ctx.moveTo(-13, -2);
                    ctx.lineTo(-22, 0);
                    ctx.lineTo(-13, 2);
                    ctx.closePath();
                    ctx.fill();
                }
            }
            ctx.restore();
        });

        this.attackEffects.forEach(effect => {
            const progress = effect.age / effect.duration;
            ctx.save();
            ctx.globalAlpha = 1 - progress;
            if (effect.type === 'slash') {
                ctx.translate((effect.startX + effect.x) / 2, (effect.startY + effect.y) / 2);
                ctx.rotate(effect.angle);
                ctx.strokeStyle = '#f8f2d0';
                ctx.lineWidth = 5 * (1 - progress * 0.4);
                ctx.shadowColor = '#fff3bd';
                ctx.shadowBlur = 12;
                ctx.beginPath();
                ctx.arc(0, 0, 28, -0.9, 0.9);
                ctx.stroke();
                ctx.fillStyle = '#dce8f3';
                ctx.strokeStyle = '#8d9aa5';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(2, -4);
                ctx.lineTo(30, 0);
                ctx.lineTo(2, 4);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.strokeStyle = '#b78b36';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(-2, -7);
                ctx.lineTo(-2, 7);
                ctx.moveTo(-11, 0);
                ctx.lineTo(-2, 0);
                ctx.stroke();
            } else if (effect.type === 'command-slash' || effect.type === 'heavy-cleave' ||
                effect.type === 'flame-combo') {
                ctx.translate(effect.x, effect.y);
                ctx.rotate(effect.angle);
                ctx.strokeStyle = effect.color;
                ctx.lineWidth = effect.type === 'heavy-cleave' ? 8 : 5;
                ctx.shadowColor = effect.color;
                ctx.shadowBlur = 14;
                ctx.beginPath();
                ctx.arc(0, 0, 18 + effect.radius * progress * 0.45, -1.05, 1.05);
                ctx.stroke();
                if (effect.type === 'flame-combo') {
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.arc(0, 0, 25 + effect.radius * progress * 0.4, -0.8, 0.8);
                    ctx.stroke();
                }
            } else if (effect.type === 'shadow-charge' || effect.type === 'lance-thrust' ||
                effect.type === 'axe-dash' ||
                effect.type === 'swallow-chain' || effect.type === 'rake-hook') {
                ctx.strokeStyle = effect.color;
                ctx.lineWidth = effect.type === 'lance-thrust' || effect.type === 'axe-dash' ? 6 : 4;
                ctx.shadowColor = effect.color;
                ctx.shadowBlur = 12;
                ctx.beginPath();
                ctx.moveTo(effect.startX, effect.startY);
                if (effect.type === 'swallow-chain') {
                    ctx.lineTo(effect.x, effect.y);
                } else {
                    const length = Math.hypot(effect.x - effect.startX, effect.y - effect.startY) * progress;
                    ctx.lineTo(
                        effect.startX + Math.cos(effect.angle) * length,
                        effect.startY + Math.sin(effect.angle) * length
                    );
                }
                ctx.stroke();
                if (effect.type === 'rake-hook') {
                    ctx.beginPath();
                    ctx.arc(effect.x, effect.y, 12 + progress * 8, 0.2, Math.PI * 1.2);
                    ctx.stroke();
                }
            } else if (effect.type === 'ice-cross') {
                ctx.translate(effect.x, effect.y);
                ctx.rotate(effect.angle);
                ctx.strokeStyle = effect.color;
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(-22 * progress, -22 * progress);
                ctx.lineTo(22 * progress, 22 * progress);
                ctx.moveTo(22 * progress, -22 * progress);
                ctx.lineTo(-22 * progress, 22 * progress);
                ctx.stroke();
            } else if (effect.type === 'shadow-vortex') {
                ctx.strokeStyle = effect.color;
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(effect.x, effect.y, effect.radius * progress, progress * Math.PI * 3, Math.PI * 5);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(effect.x, effect.y, effect.radius * progress * 0.55, -progress * Math.PI * 2, Math.PI * 3);
                ctx.stroke();
            } else if (effect.type === 'axe-whirlwind') {
                ctx.translate(effect.x, effect.y);
                ctx.rotate(progress * Math.PI * 2);
                ctx.strokeStyle = effect.color;
                ctx.lineWidth = 5;
                for (let blade = 0; blade < 3; blade++) {
                    ctx.rotate((Math.PI * 2) / 3);
                    ctx.beginPath();
                    ctx.arc(0, 0, effect.radius * progress, -0.45, 0.45);
                    ctx.stroke();
                }
            } else if (effect.type === 'fire-seed-mark') {
                ctx.strokeStyle = effect.color;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(effect.x, effect.y, 8 + progress * 16, 0, Math.PI * 2);
                ctx.stroke();
                ctx.fillStyle = effect.color;
                ctx.beginPath();
                ctx.arc(effect.x, effect.y, 4 * (1 - progress), 0, Math.PI * 2);
                ctx.fill();
            } else if (effect.type === 'halberd-ring') {
                ctx.translate(effect.x, effect.y);
                ctx.rotate(progress * Math.PI * 2);
                ctx.strokeStyle = effect.color;
                ctx.lineWidth = 7 * (1 - progress) + 1;
                ctx.beginPath();
                ctx.arc(0, 0, effect.radius * progress, -Math.PI * 0.75, Math.PI * 0.75);
                ctx.stroke();
            } else if (effect.type === 'counter-trap' || effect.type === 'counter-trap-burst') {
                ctx.strokeStyle = effect.color;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(effect.x - effect.radius * progress, effect.y);
                ctx.lineTo(effect.x + effect.radius * progress, effect.y);
                ctx.moveTo(effect.x, effect.y - effect.radius * progress);
                ctx.lineTo(effect.x, effect.y + effect.radius * progress);
                ctx.stroke();
            } else if (effect.type === 'bomb-explosion' || effect.type === 'fire-seed-burst') {
                ctx.translate(effect.x, effect.y);
                ctx.rotate(progress * Math.PI / 4);
                ctx.strokeStyle = effect.color;
                ctx.lineWidth = 5 * (1 - progress) + 1;
                for (let ray = 0; ray < 8; ray++) {
                    ctx.rotate(Math.PI / 4);
                    ctx.beginPath();
                    ctx.moveTo(effect.radius * progress * 0.35, 0);
                    ctx.lineTo(effect.radius * progress, 0);
                    ctx.stroke();
                }
            } else {
                const radius = effect.radius * progress;
                ctx.fillStyle = effect.color;
                ctx.globalAlpha = (1 - progress) * 0.28;
                ctx.beginPath();
                ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1 - progress;
                ctx.strokeStyle = effect.color;
                ctx.lineWidth = 5 * (1 - progress) + 1;
                ctx.beginPath();
                ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.restore();
        });
    }

    upgrade() {
        this.level++;
        this.maxHealth += 25;
        this.health = this.maxHealth;
        this.stats.damage = Math.max(1, Math.round(this.stats.damage * 1.15));
        if (this.stats.range) this.stats.range = Math.round(this.stats.range * 1.1);
        if (this.stats.areaRadius) this.stats.areaRadius = Math.round(this.stats.areaRadius * 1.1);
        if (this.stats.burnDamage) this.stats.burnDamage = Math.ceil(this.stats.burnDamage * 1.1);
        if (this.stats.slowAmount) this.stats.slowAmount = Math.min(0.85, this.stats.slowAmount + 0.05);
        if (this.stats.criticalChance) this.stats.criticalChance = Math.min(0.5, this.stats.criticalChance + 0.05);
    }

    takeDamage(damage) {
        const defense = Math.max(0, Math.min(0.9, this.stats.defense || 0));
        this.health -= damage * (1 - defense);
        this.damageFlash = 0.18;
        if (this.health < 0) this.health = 0;
    }

    getInfo() {
        return {
            name: this.definition.name,
            weapon: this.definition.weapon || this.definition.name,
            level: this.level,
            damage: (this.stats.damage * this.level).toFixed(1),
            range: this.stats.range,
            attackSpeed: this.stats.attackSpeed,
            cost: this.definition.cost,
            upgradeCost: this.upgradeCost,
            description: this.definition.description_full,
            element: this.definition.element,
            faction: this.definition.faction
        };
    }
}