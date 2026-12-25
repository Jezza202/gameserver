const characterClasses = [
  { id: "vanguard", name: "Vanguard", skill: "bladeTraining", summary: "A bold frontliner who opens with Blade Training." },
  { id: "warden", name: "Warden", skill: "heartroot", summary: "A sturdy guardian who begins with Heartroot." },
  { id: "mooncaller", name: "Mooncaller", skill: "wellspring", summary: "A moon mage who starts with Wellspring." }
];

const coinUpgradeDefinitions = [
  { id: "spawnRate", name: "Quicker respawns", limit: 4, baseCost: 30, costStep: 35, summary: rank => `${Math.max(5, 15 - rank * 2.5).toFixed(1)}s enemy respawn` },
  { id: "spawnLimit", name: "More enemies", limit: 2, baseCost: 50, costStep: 60, summary: rank => `${3 + rank} max active enemies` },
  { id: "attackDamage", name: "Weapon damage", limit: 10, baseCost: 40, costStep: 45, summary: rank => `+${rank * 3} basic attack damage` },
  { id: "moonlightDamage", name: "Moonlight damage", limit: 10, baseCost: 45, costStep: 50, summary: rank => `+${rank * 5} Moonlight damage` },
  { id: "vitality", name: "Vitality", limit: 8, baseCost: 45, costStep: 40, summary: rank => `+${rank * 8} maximum health`, maxHealth: 8 },
  { id: "manaReserve", name: "Mana reserve", limit: 8, baseCost: 40, costStep: 40, summary: rank => `+${rank * 5} maximum mana`, maxMana: 5 },
  { id: "potionPower", name: "Potion potency", limit: 5, baseCost: 35, costStep: 35, summary: rank => `+${rank * 5} health per potion` },
  { id: "armor", name: "Reinforced armor", limit: 5, baseCost: 60, costStep: 60, summary: rank => `-${rank} damage taken` },
  { id: "xpBoost", name: "Scholar's insight", limit: 5, baseCost: 70, costStep: 65, summary: rank => `+${rank * 10}% XP earned` },
  { id: "coinBoost", name: "Bounty purse", limit: 5, baseCost: 60, costStep: 55, summary: rank => `+${rank * 10}% coins earned` },
  { id: "lootLuck", name: "Fortune charm", limit: 5, baseCost: 75, costStep: 65, summary: rank => `+${rank * 5}% loot chance` },
  { id: "potionCapacity", name: "Potion satchel", limit: 5, baseCost: 50, costStep: 50, summary: rank => `+${rank} potion capacity`, maxPotions: 1 },
  { id: "criticalChance", name: "Critical strikes", limit: 5, baseCost: 70, costStep: 70, summary: rank => `+${rank * 4}% critical chance` },
  { id: "manaRegen", name: "Mana focus", limit: 5, baseCost: 60, costStep: 55, summary: rank => `Regenerate mana every ${Math.max(.8, 3 - rank * .35).toFixed(2)}s` },
  { id: "criticalPower", name: "Critical force", limit: 5, baseCost: 85, costStep: 75, summary: rank => `Critical hits deal +${rank * 25}% extra damage` },
  { id: "lootQuality", name: "Relic appraisal", limit: 5, baseCost: 90, costStep: 80, summary: rank => `+${rank * 12}% weight for higher rarity loot` },
  { id: "victoryRecovery", name: "Battle recovery", limit: 5, baseCost: 55, costStep: 50, summary: rank => `Restore ${rank * 2} health after victories` }
];

function createInitialState() {
  return {
    heroName: "Wayfarer", heroClass: "wayfarer", characterCreated: false, campaignVersion: 2,
    level: 1, xp: 0, xpNext: 30,
    maxHealth: 30, health: 30,
    maxMana: 15, mana: 15,
    coins: 12, gems: 2, potions: 3, maxPotions: 3,
    kills: 0, stage: 1, stageKills: 0, stageReady: false, autoStage: true,
    bossReady: false, campaignComplete: false, endlessMode: false,
    day: 1,
    skillPoints: 0,
    upgrades: Object.fromEntries(coinUpgradeDefinitions.map(({ id }) => [id, 0])),
    skills: {
      bladeTraining: false, deepCut: false, executioner: false, sunderingStrike: false, warCry: false,
      heartroot: false, stoneSkin: false, secondWind: false, oakblood: false, rejuvenation: false,
      wellspring: false, moonfire: false, starfire: false, arcaneFlow: false, lunarMastery: false,
      pathfinder: false, predatorMark: false, trailblazer: false, fieldMedic: false, keenSenses: false,
      coinAffinity: false, luckyFind: false, merchantFavor: false, potionScavenger: false, bossBane: false,
      ironhide: false, fortitude: false, fieldDressing: false, thickSkin: false, unbreakable: false,
      relicHunter: false, gildedTouch: false, runeWeaver: false, deadeye: false, masterwork: false
    },
    weapons: [
      { id: "starter-iron-sword", name: "Iron Sword", icon: "⚔", rarity: "common", damage: 2, stage: 1, perks: [] }
    ],
    equippedWeaponId: "starter-iron-sword",
    armors: [
      { id: "starter-travelers-coat", name: "Wayfarer's Coat", icon: "◈", rarity: "common", defense: 1, stage: 1 }
    ],
    equippedArmorId: "starter-travelers-coat",
    defending: false,
    battle: null,
    questDone: false,
    questProgress: { kills: 0, bosses: 0, loot: 0, stages: 0 },
    completedQuests: [],
    inventory: [
      { name: "Health Potion", icon: "♦", rarity: "rare", count: 3 },
      { name: "Moon Shard", icon: "◆", rarity: "rare", count: 2 },
      { name: "Old Key", icon: "⚿", rarity: "", count: 1 }
    ]
  };
}

let state = createInitialState();
const saveKey = "moonlight-valley-save";
let hasSavedGame = false;
let saveLoadError = "";
let selectedClassId = "vanguard";
let autoSaveTimer;
let activeGameTab = "world";

const skillBranches = [
  {
    name: "VANGUARD",
    color: "#dc6677",
    description: "Strike harder and stand your ground.",
    skills: [
      { id: "bladeTraining", name: "Blade Training", detail: "+2 damage with every basic attack." },
      { id: "deepCut", name: "Deep Cut", detail: "+4 more basic attack damage.", requires: "bladeTraining" },
      { id: "executioner", name: "Executioner", detail: "+4 damage with every basic attack.", requires: "deepCut" },
      { id: "sunderingStrike", name: "Sundering Strike", detail: "+6 basic attack damage.", requires: "executioner" },
      { id: "warCry", name: "War Cry", detail: "+8 basic attack damage.", requires: "sunderingStrike" }
    ]
  },
  {
    name: "WARDEN",
    color: "#81b99e",
    description: "Grow tougher and endure the dark.",
    skills: [
      { id: "heartroot", name: "Heartroot", detail: "+10 maximum health and restore 10 health." },
      { id: "stoneSkin", name: "Stone Skin", detail: "Take 2 less damage from each enemy hit.", requires: "heartroot" },
      { id: "secondWind", name: "Second Wind", detail: "Restore 5 health after each victory.", requires: "stoneSkin" },
      { id: "oakblood", name: "Oakblood", detail: "+20 maximum health and restore 20 health.", requires: "secondWind" },
      { id: "rejuvenation", name: "Rejuvenation", detail: "Restore 10 health after each victory.", requires: "oakblood" }
    ]
  },
  {
    name: "MOONCALLER",
    color: "#66c7d5",
    description: "Deepen your mana and shape moonlight.",
    skills: [
      { id: "wellspring", name: "Wellspring", detail: "+4 maximum mana and restore 4 mana." },
      { id: "moonfire", name: "Moonfire", detail: "+5 damage with Moonlight.", requires: "wellspring" },
      { id: "starfire", name: "Starfire", detail: "+4 more damage with Moonlight.", requires: "moonfire" },
      { id: "arcaneFlow", name: "Arcane Flow", detail: "Regenerate 1 mana every 2 seconds instead of every 3.", requires: "starfire" },
      { id: "lunarMastery", name: "Lunar Mastery", detail: "+8 damage with Moonlight.", requires: "arcaneFlow" }
    ]
  },
  {
    name: "RANGER",
    color: "#86c8a4",
    description: "Move swiftly, strike true, and survive the long road.",
    skills: [
      { id: "pathfinder", name: "Pathfinder", detail: "Move 20% faster." },
      { id: "predatorMark", name: "Predator Mark", detail: "+5 damage with basic attacks.", requires: "pathfinder" },
      { id: "trailblazer", name: "Trailblazer", detail: "Earn 15% more XP from victories.", requires: "predatorMark" },
      { id: "fieldMedic", name: "Field Medic", detail: "Potions restore 8 additional health.", requires: "trailblazer" },
      { id: "keenSenses", name: "Keen Senses", detail: "Encounter enemies from farther away.", requires: "fieldMedic" }
    ]
  },
  {
    name: "PROSPERITY",
    color: "#edca72",
    description: "Find better spoils and make every coin count.",
    skills: [
      { id: "coinAffinity", name: "Coin Affinity", detail: "Earn 15% more coins from victories." },
      { id: "luckyFind", name: "Lucky Find", detail: "Increase loot drop chance by 15%.", requires: "coinAffinity" },
      { id: "merchantFavor", name: "Merchant Favor", detail: "Coin upgrades cost 12% less.", requires: "luckyFind" },
      { id: "potionScavenger", name: "Potion Scavenger", detail: "Gain a chance to find a potion after normal victories.", requires: "merchantFavor" },
      { id: "bossBane", name: "Boss Bane", detail: "Deal 20% more damage to bosses.", requires: "potionScavenger" }
    ]
  },
  {
    name: "GUARDIAN",
    color: "#8bb8a4",
    description: "Withstand the dark and recover between battles.",
    skills: [
      { id: "ironhide", name: "Ironhide", detail: "Take 1 less damage from each enemy hit." },
      { id: "fortitude", name: "Fortitude", detail: "+15 maximum health and restore 15 health.", requires: "ironhide" },
      { id: "fieldDressing", name: "Field Dressing", detail: "Restore 5 health after each victory.", requires: "fortitude" },
      { id: "thickSkin", name: "Thick Skin", detail: "Take 1 less damage from each enemy hit.", requires: "fieldDressing" },
      { id: "unbreakable", name: "Unbreakable", detail: "+20 maximum health and restore 20 health.", requires: "thickSkin" }
    ]
  },
  {
    name: "ARTIFICER",
    color: "#c798e8",
    description: "Refine your craft and turn found relics into greater power.",
    skills: [
      { id: "relicHunter", name: "Relic Hunter", detail: "+10% chance to find loot." },
      { id: "gildedTouch", name: "Gilded Touch", detail: "Earn 10% more coins from victories.", requires: "relicHunter" },
      { id: "runeWeaver", name: "Rune Weaver", detail: "+5 Moonlight damage.", requires: "gildedTouch" },
      { id: "deadeye", name: "Deadeye", detail: "+5% critical chance.", requires: "runeWeaver" },
      { id: "masterwork", name: "Masterwork", detail: "Improve your odds of finding higher rarity loot.", requires: "deadeye" }
    ]
  }
];

function makeStageColors(skyTop, skyBottom, ground, ridge, accent, creature, eyes) {
  return {
    skyTop, skyBottom, ground, ridge, foliage: ridge, detail: accent, accent, creature, eyes,
    arena: accent, arenaCore: ridge, map: skyTop
  };
}

const campaignStages = [
  {
    name: "Moonhaven Outskirts", shortName: "MOONHAVEN",
    description: "Follow the moonlit trail through the old forest.",
    threat: "LOW", biome: "woods", emblem: "☾",
    enemies: ["Gloomfang", "Shade", "Wisp"], boss: "The Hollow King",
    positions: [[670, 350], [250, 370], [760, 440]],
    colors: {
      skyTop: "#15243a", skyBottom: "#253a38", ground: "#1b302e", ridge: "#0d1b20",
      foliage: "#0b1518", detail: "#263b36", accent: "#c96a81", creature: "#1b1c2b",
      eyes: "#c96a81", arena: "#c3b079", arenaCore: "#7e795e", map: "#0a101c"
    }
  },
  {
    name: "Emberfall Ruins", shortName: "EMBERFALL",
    description: "Cross the scorched forge where ash-born beasts gather.",
    threat: "GUARDED", biome: "embers", emblem: "♨",
    enemies: ["Cinderwolf", "Ash Warden", "Magma Mite"], boss: "The Furnace Colossus",
    positions: [[690, 390], [265, 365], [760, 465]],
    colors: {
      skyTop: "#4b1b1c", skyBottom: "#160d15", ground: "#39231e", ridge: "#1a141a",
      foliage: "#211519", detail: "#582b20", accent: "#ff9a59", creature: "#36212a",
      eyes: "#ffbb62", arena: "#d45d34", arenaCore: "#4b2224", map: "#170d15"
    }
  },
  {
    name: "Frostglass Tundra", shortName: "FROSTGLASS",
    description: "Climb the frozen pass before the whiteout closes in.",
    threat: "DANGEROUS", biome: "frost", emblem: "❄",
    enemies: ["Rime Stalker", "Hail Wraith", "Icebound Drake"], boss: "The Glacier Wyrm",
    positions: [[675, 365], [245, 390], [765, 455]],
    colors: {
      skyTop: "#203e5a", skyBottom: "#a1c9d7", ground: "#8db4c4", ridge: "#375973",
      foliage: "#cadfe4", detail: "#b8d2dc", accent: "#90ebff", creature: "#2d4458",
      eyes: "#c6f6ff", arena: "#c2e9ed", arenaCore: "#66899d", map: "#0c1a28"
    }
  },
  {
    name: "Sunken Archive", shortName: "SUNKEN ARCHIVE",
    description: "Search the drowned library for the source of the curse.",
    threat: "SEVERE", biome: "drowned", emblem: "≈",
    enemies: ["Drowned Scribe", "Brine Horror", "Lantern Leech"], boss: "The Abyssal Curator",
    positions: [[690, 390], [250, 370], [760, 455]],
    colors: {
      skyTop: "#06233c", skyBottom: "#087b86", ground: "#0d4c5a", ridge: "#123546",
      foliage: "#1b7a75", detail: "#24665e", accent: "#56e9d2", creature: "#14384c",
      eyes: "#81ffe9", arena: "#438b85", arenaCore: "#123f50", map: "#071a2a"
    }
  },
  {
    name: "Eclipse Citadel", shortName: "ECLIPSE CITADEL",
    description: "Storm the throne room and confront the shadow king.",
    threat: "HIGH", biome: "citadel", emblem: "✦",
    enemies: ["Void Sentinel", "Starved Shade", "Astral Hound"], boss: "The Hollow King",
    positions: [[685, 385], [250, 375], [760, 455]],
    colors: {
      skyTop: "#100f2d", skyBottom: "#532749", ground: "#211d34", ridge: "#20152c",
      foliage: "#39223d", detail: "#56304c", accent: "#f0bf78", creature: "#23192c",
      eyes: "#f9d079", arena: "#9c684e", arenaCore: "#442c45", map: "#0d0b1c"
    }
  },
  {
    name: "Verdant Hollow", shortName: "VERDANT",
    description: "Follow the living roots into a forest that remembers every footstep.",
    threat: "FERAL", biome: "woods", emblem: "❋",
    enemies: ["Briar Stalker", "Mossling", "Thornback"], boss: "Elderbloom Guardian",
    positions: [[670, 350], [250, 370], [760, 440]],
    colors: makeStageColors("#173b32", "#477c55", "#315b3e", "#17372e", "#8bd17b", "#18362d", "#d4ff8a")
  },
  {
    name: "Glassroot Caverns", shortName: "GLASSROOT",
    description: "Descend beneath the hills where crystal veins sing in the dark.",
    threat: "ARCANE", biome: "frost", emblem: "◇",
    enemies: ["Quartz Wraith", "Crystal Crawler", "Geode Brute"], boss: "The Prism Colossus",
    positions: [[675, 365], [245, 390], [765, 455]],
    colors: makeStageColors("#2d2453", "#61558d", "#51417a", "#282044", "#d28cff", "#30264b", "#ffe29a")
  },
  {
    name: "Stormcall Cliffs", shortName: "STORMCALL",
    description: "Cross the wind-carved heights as lightning hunts the ridgelines.",
    threat: "TEMPEST", biome: "frost", emblem: "ϟ",
    enemies: ["Storm Harrier", "Gale Stalker", "Thunder Roc"], boss: "The Tempest Herald",
    positions: [[675, 365], [245, 390], [765, 455]],
    colors: makeStageColors("#182f4c", "#507da0", "#426582", "#1a2e47", "#87dcff", "#192b43", "#f7f5bf")
  },
  {
    name: "Saffron Dunes", shortName: "SAFFRON DUNES",
    description: "Navigate the sunken caravan roads beneath a burning amber sky.",
    threat: "SCORCHED", biome: "embers", emblem: "☼",
    enemies: ["Dune Strider", "Sunscarab", "Glass Viper"], boss: "The Sand Tyrant",
    positions: [[690, 390], [265, 365], [760, 465]],
    colors: makeStageColors("#74402c", "#d18b4d", "#a86f3b", "#593725", "#ffd16a", "#4b3027", "#fff2ad")
  },
  {
    name: "Thornwake Marsh", shortName: "THORNWAKE",
    description: "Pick through the drowned fen where every lantern marks a trap.",
    threat: "BLIGHTED", biome: "drowned", emblem: "♧",
    enemies: ["Bog Lantern", "Mirefang", "Reed Witch"], boss: "The Rotwood Behemoth",
    positions: [[690, 390], [250, 370], [760, 455]],
    colors: makeStageColors("#15363b", "#35766a", "#285b51", "#12343c", "#9ac96c", "#18383a", "#dfff9b")
  },
  {
    name: "Cinderdeep Foundry", shortName: "CINDERDEEP",
    description: "Enter the abandoned foundry still hammering beneath the mountain.",
    threat: "FORGED", biome: "embers", emblem: "⚒",
    enemies: ["Forge Imp", "Iron Revenant", "Coal Drake"], boss: "The Molten Artificer",
    positions: [[690, 390], [265, 365], [760, 465]],
    colors: makeStageColors("#411a24", "#9e422d", "#713323", "#321923", "#ff784f", "#3b2027", "#ffd579")
  },
  {
    name: "Aurorafall Reach", shortName: "AURORAFALL",
    description: "Climb through dancing polar lights to the last untouched snowfield.",
    threat: "GLACIAL", biome: "frost", emblem: "✧",
    enemies: ["Aurora Elk", "Snowblind", "Star Lynx"], boss: "The Borealis Queen",
    positions: [[675, 365], [245, 390], [765, 455]],
    colors: makeStageColors("#143b52", "#69a6b0", "#508b9b", "#16384c", "#8dffe1", "#1a3b4a", "#ebfff5")
  },
  {
    name: "Obsidian Crown", shortName: "OBSIDIAN",
    description: "Scale a black-glass fortress where old kings still guard their thrones.",
    threat: "REGAL", biome: "citadel", emblem: "♜",
    enemies: ["Obsidian Knight", "Rift Hound", "Ash Oracle"], boss: "The Obsidian Monarch",
    positions: [[685, 385], [250, 375], [760, 455]],
    colors: makeStageColors("#25152c", "#573346", "#38253e", "#21172b", "#d781a8", "#261b32", "#ffd1a8")
  },
  {
    name: "Whispering Canopy", shortName: "WHISPERING",
    description: "Walk the high boughs where moonlit flowers echo forgotten names.",
    threat: "ENCHANTED", biome: "woods", emblem: "❀",
    enemies: ["Ghost Orchid", "Moon Moth", "Wisp Stag"], boss: "The Rootbound Oracle",
    positions: [[670, 350], [250, 370], [760, 440]],
    colors: makeStageColors("#24264b", "#655b85", "#41466c", "#202543", "#e79ad3", "#28243c", "#fff1bd")
  },
  {
    name: "Sunken Crown", shortName: "SUNKEN CROWN",
    description: "Search the drowned palace before its last air pockets collapse.",
    threat: "ABYSSAL", biome: "drowned", emblem: "♛",
    enemies: ["Pearl Diver", "Tide Wraith", "Coral Golem"], boss: "The Leviathan Heir",
    positions: [[690, 390], [250, 370], [760, 455]],
    colors: makeStageColors("#092c48", "#147a8c", "#126074", "#0b3149", "#5ce6d0", "#103b50", "#c5fff0")
  },
  {
    name: "Shatterstar Expanse", shortName: "SHATTERSTAR",
    description: "Cross a meteor-scarred plain under stars that have fallen from the sky.",
    threat: "COSMIC", biome: "citadel", emblem: "✦",
    enemies: ["Starforged Drone", "Comet Shade", "Void Harpy"], boss: "The Starfall Titan",
    positions: [[685, 385], [250, 375], [760, 455]],
    colors: makeStageColors("#171b42", "#4a4b83", "#30355d", "#181a3b", "#89aaff", "#1d2040", "#e5f3ff")
  },
  {
    name: "Bloodmoon Badlands", shortName: "BLOODMOON",
    description: "Survive the red moon's pull across a land split by ancient fault lines.",
    threat: "RAVENOUS", biome: "embers", emblem: "☾",
    enemies: ["Redhorn", "Dusk Scorpion", "Rift Jackal"], boss: "The Bloodmoon Behemoth",
    positions: [[690, 390], [265, 365], [760, 465]],
    colors: makeStageColors("#481923", "#9b3b40", "#6f3038", "#3b1725", "#ff6575", "#391c2c", "#ffd07d")
  },
  {
    name: "Celestial Archive", shortName: "CELESTIAL",
    description: "Unlock a library adrift among the stars, sealed by living runes.",
    threat: "ANCIENT", biome: "drowned", emblem: "▤",
    enemies: ["Ink Warden", "Rune Eater", "Astral Scribe"], boss: "The Unwritten",
    positions: [[690, 390], [250, 370], [760, 455]],
    colors: makeStageColors("#152d4b", "#4b7093", "#354e75", "#162a45", "#b2a1ff", "#202c49", "#e9d8ff")
  },
  {
    name: "Dreaming Void", shortName: "DREAMING VOID",
    description: "Face the shapes your fears leave behind at the edge of sleep.",
    threat: "NIGHTMARE", biome: "frost", emblem: "☁",
    enemies: ["Dream Stalker", "Nightmare Weaver", "Hollow Chimera"], boss: "The Sleepless One",
    positions: [[675, 365], [245, 390], [765, 455]],
    colors: makeStageColors("#29203f", "#51406d", "#40345d", "#251d3c", "#c58cff", "#281f3e", "#f5d5ff")
  },
  {
    name: "Eclipse Throne", shortName: "ECLIPSE THRONE",
    description: "Ascend the last stair and challenge the sovereign of the long night.",
    threat: "ULTIMATE", biome: "citadel", emblem: "☼",
    enemies: ["Void Herald", "Moon Devourer", "Crownless King"], boss: "The Astral Sovereign",
    positions: [[685, 385], [250, 375], [760, 455]],
    colors: makeStageColors("#110d25", "#49304f", "#261c38", "#171226", "#f0bf78", "#20182e", "#fff0a8")
  }
];

const lootRarities = [
  { id: "common", name: "Common", minStage: 1, weight: 50, statBonus: 0, perkCount: 1 },
  { id: "uncommon", name: "Uncommon", minStage: 2, weight: 24, statBonus: 1, perkCount: 1 },
  { id: "rare", name: "Rare", minStage: 5, weight: 15, statBonus: 2, perkCount: 1 },
  { id: "epic", name: "Epic", minStage: 10, weight: 7, statBonus: 3, perkCount: 2 },
  { id: "legendary", name: "Legendary", minStage: 20, weight: 3, statBonus: 5, perkCount: 2 },
  { id: "mythic", name: "Mythic", minStage: 40, weight: 1, statBonus: 7, perkCount: 3, endlessOnly: true }
];

const lootPools = [
  [
    { name: "Moonleaf", icon: "❋", rarity: "common", weight: 6, coinValue: 4 },
    { name: "Moon Shard", icon: "◆", rarity: "rare", weight: 3, coinValue: 8 },
    { name: "Gloom Essence", icon: "◈", rarity: "epic", weight: 1, coinValue: 14 }
  ],
  [
    { name: "Cinder Core", icon: "🔥", rarity: "common", weight: 6, coinValue: 5 },
    { name: "Emberglass", icon: "✧", rarity: "rare", weight: 3, coinValue: 9 },
    { name: "Forge Sigil", icon: "⚒", rarity: "epic", weight: 1, coinValue: 15 }
  ],
  [
    { name: "Frost Bloom", icon: "❄", rarity: "common", weight: 6, coinValue: 6 },
    { name: "Rime Crystal", icon: "◇", rarity: "rare", weight: 3, coinValue: 10 },
    { name: "Drake Scale", icon: "◈", rarity: "epic", weight: 1, coinValue: 16 }
  ],
  [
    { name: "Drowned Page", icon: "▤", rarity: "common", weight: 6, coinValue: 7 },
    { name: "Abyssal Pearl", icon: "◉", rarity: "rare", weight: 3, coinValue: 11 },
    { name: "Deep Ink", icon: "≋", rarity: "epic", weight: 1, coinValue: 17 }
  ],
  [
    { name: "Void Shard", icon: "✦", rarity: "common", weight: 6, coinValue: 8 },
    { name: "Eclipse Sigil", icon: "✧", rarity: "rare", weight: 3, coinValue: 12 },
    { name: "King's Crown", icon: "♛", rarity: "epic", weight: 1, coinValue: 18 }
  ],
  [
    { name: "Briarheart", icon: "❋", rarity: "common", weight: 6, coinValue: 10 },
    { name: "Living Amber", icon: "◆", rarity: "rare", weight: 3, coinValue: 14 },
    { name: "Elderbloom Seed", icon: "✿", rarity: "epic", weight: 1, coinValue: 20 }
  ],
  [
    { name: "Quartz Chip", icon: "◇", rarity: "common", weight: 6, coinValue: 10 },
    { name: "Prism Dust", icon: "✧", rarity: "rare", weight: 3, coinValue: 14 },
    { name: "Geode Heart", icon: "◈", rarity: "epic", weight: 1, coinValue: 20 }
  ],
  [
    { name: "Charged Feather", icon: "ϟ", rarity: "common", weight: 6, coinValue: 11 },
    { name: "Stormglass", icon: "◇", rarity: "rare", weight: 3, coinValue: 15 },
    { name: "Tempest Core", icon: "✦", rarity: "epic", weight: 1, coinValue: 21 }
  ],
  [
    { name: "Sunbaked Glass", icon: "☼", rarity: "common", weight: 6, coinValue: 11 },
    { name: "Saffron Opal", icon: "◆", rarity: "rare", weight: 3, coinValue: 15 },
    { name: "Tyrant's Seal", icon: "♛", rarity: "epic", weight: 1, coinValue: 21 }
  ],
  [
    { name: "Marsh Reed", icon: "♧", rarity: "common", weight: 6, coinValue: 12 },
    { name: "Bog Pearl", icon: "◉", rarity: "rare", weight: 3, coinValue: 16 },
    { name: "Rotwood Heart", icon: "◈", rarity: "epic", weight: 1, coinValue: 22 }
  ],
  [
    { name: "Cinder Gear", icon: "⚙", rarity: "common", weight: 6, coinValue: 12 },
    { name: "Molten Rivet", icon: "⚒", rarity: "rare", weight: 3, coinValue: 16 },
    { name: "Artificer's Core", icon: "🔥", rarity: "epic", weight: 1, coinValue: 22 }
  ],
  [
    { name: "Aurora Flake", icon: "✧", rarity: "common", weight: 6, coinValue: 13 },
    { name: "Boreal Glass", icon: "◇", rarity: "rare", weight: 3, coinValue: 17 },
    { name: "Queen's Starlight", icon: "❄", rarity: "epic", weight: 1, coinValue: 23 }
  ],
  [
    { name: "Obsidian Chip", icon: "◆", rarity: "common", weight: 6, coinValue: 13 },
    { name: "Riftstone", icon: "◈", rarity: "rare", weight: 3, coinValue: 17 },
    { name: "Monarch's Signet", icon: "♜", rarity: "epic", weight: 1, coinValue: 23 }
  ],
  [
    { name: "Ghost Orchid", icon: "❀", rarity: "common", weight: 6, coinValue: 14 },
    { name: "Moonwing Dust", icon: "✧", rarity: "rare", weight: 3, coinValue: 18 },
    { name: "Oracle's Bloom", icon: "✿", rarity: "epic", weight: 1, coinValue: 24 }
  ],
  [
    { name: "Coral Coin", icon: "◉", rarity: "common", weight: 6, coinValue: 14 },
    { name: "Tideglass", icon: "◇", rarity: "rare", weight: 3, coinValue: 18 },
    { name: "Leviathan Scale", icon: "≈", rarity: "epic", weight: 1, coinValue: 24 }
  ],
  [
    { name: "Starfall Ore", icon: "✦", rarity: "common", weight: 6, coinValue: 15 },
    { name: "Comet Fragment", icon: "☄", rarity: "rare", weight: 3, coinValue: 19 },
    { name: "Titan's Star", icon: "★", rarity: "epic", weight: 1, coinValue: 25 }
  ],
  [
    { name: "Redhorn Shard", icon: "♦", rarity: "common", weight: 6, coinValue: 15 },
    { name: "Bloodmoon Glass", icon: "☾", rarity: "rare", weight: 3, coinValue: 19 },
    { name: "Behemoth Fang", icon: "◈", rarity: "epic", weight: 1, coinValue: 25 }
  ],
  [
    { name: "Runed Page", icon: "▤", rarity: "common", weight: 6, coinValue: 16 },
    { name: "Astral Ink", icon: "≋", rarity: "rare", weight: 3, coinValue: 20 },
    { name: "Unwritten Rune", icon: "✧", rarity: "epic", weight: 1, coinValue: 26 }
  ],
  [
    { name: "Dream Thread", icon: "☁", rarity: "common", weight: 6, coinValue: 16 },
    { name: "Nightmare Glass", icon: "◇", rarity: "rare", weight: 3, coinValue: 20 },
    { name: "Sleepless Eye", icon: "◉", rarity: "epic", weight: 1, coinValue: 26 }
  ],
  [
    { name: "Eclipse Dust", icon: "☼", rarity: "common", weight: 6, coinValue: 17 },
    { name: "Sovereign Shard", icon: "✦", rarity: "rare", weight: 3, coinValue: 21 },
    { name: "Astral Crown", icon: "♛", rarity: "epic", weight: 1, coinValue: 27 }
  ]
];

const weaponLootPool = [
  { name: "Wayfarer's Edge", icon: "⚔", weight: 5 },
  { name: "Moonlit Saber", icon: "⚔", weight: 4 },
  { name: "Briarfang", icon: "♧", weight: 3 },
  { name: "Embercleaver", icon: "🔥", weight: 3 },
  { name: "Frostbite", icon: "❄", weight: 3 },
  { name: "Stormcaller", icon: "ϟ", weight: 2 },
  { name: "Eclipse Brand", icon: "✦", weight: 2 },
  { name: "Astral Reaver", icon: "☄", weight: 1 }
];

const armorLootPool = [
  { name: "Trailworn Mantle", icon: "♧", weight: 5 },
  { name: "Cinderplate Vest", icon: "🔥", weight: 4 },
  { name: "Rimeguard Mail", icon: "❄", weight: 3 },
  { name: "Stormwoven Cloak", icon: "ϟ", weight: 3 },
  { name: "Moonstone Hauberk", icon: "✧", weight: 2 },
  { name: "Briarheart Carapace", icon: "❋", weight: 2 },
  { name: "Eclipse Aegis", icon: "☼", weight: 1 }
];

const weaponPerks = [
  { id: "sharpened", name: "Sharpened", detail: "+2 basic attack damage.", attackBonus: 2 },
  { id: "keen", name: "Keen", detail: "+5% critical chance.", criticalChance: .05 },
  { id: "moonbound", name: "Moonbound", detail: "+3 Moonlight damage.", moonlightBonus: 3 },
  { id: "bloodbound", name: "Bloodbound", detail: "Restore 3 health after victories.", healOnVictory: 3 },
  { id: "fortunate", name: "Fortunate", detail: "Earn 10% more coins.", coinBonus: .1 }
];

const bossLoot = [
  { name: "Crown of the Hollow King", icon: "♛", rarity: "epic", coinValue: 25 },
  { name: "Heart of the Furnace", icon: "🔥", rarity: "epic", coinValue: 25 },
  { name: "Glacier Wyrm Fang", icon: "❄", rarity: "epic", coinValue: 25 },
  { name: "Curator's Pearl", icon: "◉", rarity: "epic", coinValue: 25 },
  { name: "Eclipse Crown", icon: "♛", rarity: "epic", coinValue: 35 },
  { name: "Elderbloom Crest", icon: "✿", rarity: "epic", coinValue: 40 },
  { name: "Prism Colossus Core", icon: "◇", rarity: "epic", coinValue: 40 },
  { name: "Tempest Herald's Talon", icon: "ϟ", rarity: "epic", coinValue: 42 },
  { name: "Sand Tyrant's Crown", icon: "☼", rarity: "epic", coinValue: 42 },
  { name: "Rotwood Heart", icon: "♧", rarity: "epic", coinValue: 44 },
  { name: "Molten Artificer's Gear", icon: "⚙", rarity: "epic", coinValue: 44 },
  { name: "Borealis Queen's Veil", icon: "❄", rarity: "epic", coinValue: 46 },
  { name: "Obsidian Monarch's Seal", icon: "♜", rarity: "epic", coinValue: 46 },
  { name: "Rootbound Oracle's Bloom", icon: "❀", rarity: "epic", coinValue: 48 },
  { name: "Leviathan Heir's Pearl", icon: "◉", rarity: "epic", coinValue: 48 },
  { name: "Starfall Titan's Heart", icon: "★", rarity: "epic", coinValue: 50 },
  { name: "Bloodmoon Behemoth Fang", icon: "☾", rarity: "epic", coinValue: 50 },
  { name: "The Unwritten's Rune", icon: "▤", rarity: "epic", coinValue: 52 },
  { name: "Sleepless One's Eye", icon: "◈", rarity: "epic", coinValue: 52 },
  { name: "Astral Sovereign's Crown", icon: "♛", rarity: "epic", coinValue: 60 }
];

const questDefinitions = [
  {
    id: "whispers", title: "Whispers in the Woods",
    description: "Defeat the shadow creatures lurking east of Moonhaven.",
    event: "kills", target: 3,
    reward: { xp: 45, coins: 30, gems: 1, item: { name: "Moon Shard", icon: "◆", rarity: "rare", coinValue: 8 } }
  },
  {
    id: "path-cleared", title: "Clear the Path",
    description: "Defeat 15 creatures and make the roads safe for travelers.",
    event: "kills", target: 15,
    reward: { xp: 90, coins: 55, gems: 1 }
  },
  {
    id: "champion-hunter", title: "Champion Hunter",
    description: "Defeat a region boss and claim its bounty.",
    event: "bosses", target: 1,
    reward: { xp: 130, coins: 85, gems: 2 }
  },
  {
    id: "relic-seeker", title: "Relic Seeker",
    description: "Collect five pieces of loot from your adventures.",
    event: "loot", target: 5,
    reward: { xp: 75, coins: 60, gems: 1 }
  },
  {
    id: "region-rover", title: "Beyond the Trail",
    description: "Advance through three new stages.",
    event: "stages", target: 3,
    reward: { xp: 100, coins: 75, gems: 1 }
  }
];
const questProgressKeys = ["kills", "bosses", "loot", "stages"];
const inventoryLimit = 12;

const gameShell = document.getElementById("gameShell");
const homeScreen = document.getElementById("homeScreen");
const characterCreationScreen = document.getElementById("characterCreationScreen");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const mapCanvas = document.getElementById("mapCanvas");
const mapCtx = mapCanvas.getContext("2d");
const enemyCanvas = document.getElementById("enemyCanvas");
const enemyCtx = enemyCanvas.getContext("2d");
let player = { x: 450, y: 355 };
let playerMoving = false;
let keys = {};
const activeMovementPointers = new Map();
const additionalEnemyPositions = [[125, 440], [835, 365]];
let enemies = [
  { x: 670, y: 350, type: "Gloomfang", active: true },
  { x: 250, y: 370, type: "Shade", active: true },
  { x: 760, y: 440, type: "Wisp", active: true },
  { x: 125, y: 440, type: "Shade", active: false },
  { x: 835, y: 365, type: "Gloomfang", active: false }
];

function configureStageEnemies() {
  const region = getStageDefinition();
  for (let i = 0; i < enemies.length; i++) {
    const enemy = enemies[i];
    const position = region.positions[i] || additionalEnemyPositions[i - region.positions.length];
    [enemy.x, enemy.y] = position;
    enemy.type = region.enemies[i % region.enemies.length];
    enemy.active = !state.campaignComplete && !state.bossReady && i < getEnemySpawnLimit();
    enemy.isBoss = false;
    delete enemy.respawnAt;
  }
  if (state.bossReady && !state.campaignComplete) spawnFinalBoss();
}

function spawnFinalBoss() {
  const region = getStageDefinition();
  for (const enemy of enemies) {
    enemy.active = false;
    enemy.isBoss = false;
    delete enemy.respawnAt;
  }
  Object.assign(enemies[0], {
    x: 690, y: 385, type: region.boss, active: true, isBoss: true
  });
}

let encounterCooldown = 0;
let lastTime = 0;
let manaRegenElapsed = 0;
let soundEnabled = true;
let idleMode = false;
let lastAutoActionAt = 0;
const baseEnemyRespawnDelay = 15000;
const upgradeLimits = Object.fromEntries(
  coinUpgradeDefinitions.map(({ id, limit }) => [id, limit])
);

function getEnemyRespawnDelay() {
  return Math.max(5000, baseEnemyRespawnDelay - state.upgrades.spawnRate * 2500);
}

function getEnemySpawnLimit() {
  return Math.min(enemies.length, 3 + state.upgrades.spawnLimit);
}

function getUpgradeCost(type) {
  const definition = coinUpgradeDefinitions.find(item => item.id === type);
  if (!definition) return Number.POSITIVE_INFINITY;
  const baseCost = definition.baseCost + state.upgrades[type] * definition.costStep;
  return Math.max(1, Math.floor(baseCost * (state.skills.merchantFavor ? .88 : 1)));
}

function activateUnlockedEnemySlots() {
  if (state.campaignComplete || state.bossReady) return;
  let activeCount = enemies.filter(enemy => enemy.active).length;
  for (const enemy of enemies) {
    if (activeCount >= getEnemySpawnLimit()) break;
    if (enemy.active || enemy.respawnAt) continue;
    enemy.active = true;
    activeCount++;
    addLog(`${enemy.type} joined the hunt.`);
  }
}

function purchaseUpgrade(type) {
  if (!Object.prototype.hasOwnProperty.call(upgradeLimits, type)) return;
  const definition = coinUpgradeDefinitions.find(item => item.id === type);
  if (!definition) return;
  if (state.bossReady || state.campaignComplete) {
    showToast("Upgrades aren't available during a boss hunt.");
    return;
  }
  const rank = state.upgrades[type];
  if (rank >= upgradeLimits[type]) {
    showToast("That upgrade is already maxed.");
    return;
  }
  const cost = getUpgradeCost(type);
  if (state.coins < cost) {
    showToast(`You need ${cost} coins for this upgrade.`);
    return;
  }

  state.coins -= cost;
  state.upgrades[type]++;
  if (definition.maxHealth) {
    state.maxHealth += definition.maxHealth;
    state.health = Math.min(state.maxHealth, state.health + definition.maxHealth);
  }
  if (definition.maxMana) {
    state.maxMana += definition.maxMana;
    state.mana = Math.min(state.maxMana, state.mana + definition.maxMana);
  }
  if (definition.maxPotions) {
    state.maxPotions += definition.maxPotions;
    state.potions += definition.maxPotions;
  }
  if (type === "spawnLimit") activateUnlockedEnemySlots();
  addLog(`${definition.name} upgraded to rank ${state.upgrades[type]}.`);
  showToast(`${definition.name} upgraded`);
  updateUI();
}

function renderUpgradeList(container) {
  for (const definition of coinUpgradeDefinitions) {
    const row = document.createElement("div");
    row.className = "upgrade-row";
    const details = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = definition.name;
    const summary = document.createElement("small");
    summary.id = `${definition.id}Level`;
    details.append(title, summary);

    const button = document.createElement("button");
    button.id = `${definition.id}Upgrade`;
    button.className = "upgrade-buy";
    button.type = "button";
    button.dataset.upgrade = definition.id;
    row.append(details, button);
    container.appendChild(row);
  }
}

function updateUpgradeUI() {
  document.getElementById("shopCoinValue").textContent = state.coins;
  const container = document.getElementById("upgradeList");
  if (!container.childElementCount) renderUpgradeList(container);

  for (const definition of coinUpgradeDefinitions) {
    const { id, limit } = definition;
    const rank = state.upgrades[id];
    const cost = getUpgradeCost(id);
    const button = document.getElementById(`${id}Upgrade`);
    const summary = definition.summary(rank);
    document.getElementById(`${id}Level`).textContent = `${summary} · ${rank}/${limit}`;
    button.textContent = rank >= limit ? "MAX" : `${cost} ●`;
    button.disabled = state.bossReady || state.campaignComplete ||
      rank >= limit || state.coins < cost;
    button.setAttribute("aria-label", rank >= limit
      ? `${definition.name} upgrade is maxed`
      : `Upgrade ${definition.name.toLowerCase()} for ${cost} coins`);
  }
}

function getCurrentStage() {
  return state.stage;
}

function getStageDefinition() {
  const stageIndex = state.endlessMode
    ? (state.stage - 1) % campaignStages.length
    : Math.min(state.stage, campaignStages.length) - 1;
  return campaignStages[stageIndex];
}

function drawStageEnvironment(region, time) {
  const { colors } = region;
  const w = canvas.width, h = canvas.height;

  if (region.biome === "woods") {
    ctx.fillStyle = "#b8c1b2";
    ctx.beginPath(); ctx.arc(710, 72, 45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = colors.ridge;
    ctx.beginPath();
    ctx.moveTo(0, 300); ctx.lineTo(120, 210); ctx.lineTo(210, 300);
    ctx.lineTo(330, 180); ctx.lineTo(470, 300); ctx.lineTo(610, 195);
    ctx.lineTo(760, 300); ctx.lineTo(900, 220); ctx.lineTo(900, h); ctx.lineTo(0, h);
    ctx.fill();
    ctx.fillStyle = colors.ground; ctx.fillRect(0, 330, w, h - 330);
    ctx.fillStyle = colors.detail;
    for (let i = 0; i < 38; i++) {
      const x = (i * 83) % w, y = 350 + (i * 47) % 190;
      ctx.beginPath(); ctx.arc(x, y, 30 + (i % 4) * 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = colors.foliage;
    for (let i = 0; i < 18; i++) {
      const x = (i * 61 + 20) % w, y = 280 + (i % 3) * 20;
      ctx.fillRect(x - 3, y, 6, 75);
      ctx.beginPath(); ctx.moveTo(x, y - 45); ctx.lineTo(x - 28, y + 18); ctx.lineTo(x + 28, y + 18); ctx.fill();
    }
  } else if (region.biome === "embers") {
    ctx.fillStyle = "#f08349"; ctx.beginPath(); ctx.arc(720, 95, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = colors.ridge;
    ctx.beginPath();
    ctx.moveTo(0, 310); ctx.lineTo(90, 245); ctx.lineTo(155, 296); ctx.lineTo(260, 205);
    ctx.lineTo(350, 300); ctx.lineTo(475, 220); ctx.lineTo(590, 298); ctx.lineTo(735, 205);
    ctx.lineTo(830, 285); ctx.lineTo(900, 245); ctx.lineTo(900, h); ctx.lineTo(0, h); ctx.fill();
    ctx.fillStyle = colors.ground; ctx.fillRect(0, 330, w, h - 330);
    ctx.lineCap = "round"; ctx.lineWidth = 12; ctx.strokeStyle = "rgba(255,111,52,.65)";
    ctx.beginPath(); ctx.moveTo(45, 515); ctx.lineTo(175, 478); ctx.lineTo(260, 505); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(650, 540); ctx.lineTo(725, 480); ctx.lineTo(860, 500); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = "#ffca62";
    ctx.beginPath(); ctx.moveTo(45, 515); ctx.lineTo(175, 478); ctx.lineTo(260, 505); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(650, 540); ctx.lineTo(725, 480); ctx.lineTo(860, 500); ctx.stroke();
    ctx.fillStyle = colors.detail;
    for (let i = 0; i < 24; i++) {
      const x = (i * 97 + 20) % w, y = 345 + (i * 59) % 185;
      ctx.fillRect(x, y, 12 + i % 8, 5 + i % 4);
    }
    ctx.fillStyle = colors.accent;
    for (let i = 0; i < 18; i++) {
      const x = (i * 71 + time / 20) % w, y = 300 + (i * 37 + time / 14) % 250;
      ctx.globalAlpha = .35 + (i % 3) * .15;
      ctx.fillRect(x, y, 3, 3);
    }
    ctx.globalAlpha = 1;
  } else if (region.biome === "frost") {
    ctx.fillStyle = colors.ridge;
    ctx.beginPath();
    ctx.moveTo(0, 310); ctx.lineTo(105, 190); ctx.lineTo(195, 295); ctx.lineTo(325, 145);
    ctx.lineTo(455, 300); ctx.lineTo(610, 175); ctx.lineTo(745, 300); ctx.lineTo(850, 200);
    ctx.lineTo(900, 260); ctx.lineTo(900, h); ctx.lineTo(0, h); ctx.fill();
    ctx.fillStyle = "#d8edf0";
    for (const [x, y, width] of [[105,190,42],[325,145,54],[610,175,48],[850,200,30]]) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - width, y + 70); ctx.lineTo(x, y + 52); ctx.lineTo(x + width, y + 75); ctx.fill();
    }
    ctx.fillStyle = colors.ground; ctx.fillRect(0, 330, w, h - 330);
    ctx.fillStyle = colors.detail;
    for (let i = 0; i < 11; i++) {
      const x = (i * 89 + 14) % w, y = 320 + (i % 3) * 45;
      ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x - 18, y + 30); ctx.lineTo(x + 22, y + 30); ctx.fill();
    }
    ctx.fillStyle = "rgba(232,250,255,.75)";
    for (let i = 0; i < 38; i++) {
      const x = (i * 47 + time / 35) % w, y = (i * 67 + time / 22) % h;
      ctx.fillRect(x, y, 2, 4);
    }
  } else if (region.biome === "drowned") {
    ctx.fillStyle = colors.ridge;
    ctx.beginPath(); ctx.moveTo(0, 305); ctx.lineTo(145, 245); ctx.lineTo(245, 300);
    ctx.lineTo(380, 215); ctx.lineTo(510, 300); ctx.lineTo(655, 235); ctx.lineTo(790, 305);
    ctx.lineTo(900, 230); ctx.lineTo(900, h); ctx.lineTo(0, h); ctx.fill();
    ctx.fillStyle = colors.ground; ctx.fillRect(0, 325, w, h - 325);
    ctx.fillStyle = "#183c49";
    for (let i = 0; i < 6; i++) {
      const x = 70 + i * 150;
      ctx.fillRect(x, 245 + (i % 2) * 12, 24, 155);
      ctx.fillRect(x - 12, 240 + (i % 2) * 12, 48, 12);
      ctx.fillRect(x - 7, 392, 38, 12);
    }
    ctx.fillStyle = colors.foliage;
    for (let i = 0; i < 13; i++) {
      const x = (i * 73 + 35) % w, y = 390 + (i % 3) * 38;
      ctx.beginPath(); ctx.moveTo(x, y + 35); ctx.quadraticCurveTo(x - 20, y, x + 2, y - 15); ctx.quadraticCurveTo(x + 8, y + 8, x, y + 35); ctx.fill();
    }
    ctx.strokeStyle = "rgba(129,255,233,.55)"; ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      const x = (i * 61 + 15) % w, y = 110 + (i * 83 + time / 30) % 410;
      ctx.beginPath(); ctx.arc(x, y, 3 + i % 4, 0, Math.PI * 2); ctx.stroke();
    }
  } else {
    ctx.fillStyle = "rgba(238,191,120,.2)"; ctx.beginPath(); ctx.arc(710, 100, 72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#171225"; ctx.beginPath(); ctx.arc(710, 100, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = colors.ridge;
    ctx.fillRect(0, 280, w, h - 280);
    for (let i = 0; i < 7; i++) {
      const x = 45 + i * 135, width = i % 2 ? 52 : 70, height = 100 + (i % 3) * 35;
      ctx.fillStyle = i % 2 ? "#291c36" : "#34203b";
      ctx.fillRect(x, 330 - height, width, height);
      ctx.beginPath(); ctx.moveTo(x - 8, 330 - height); ctx.lineTo(x + width / 2, 280 - height); ctx.lineTo(x + width + 8, 330 - height); ctx.fill();
      ctx.fillStyle = colors.accent;
      for (let window = 0; window < 3; window++) ctx.fillRect(x + 12 + window * 16, 300 - height / 2, 5, 12);
    }
    ctx.fillStyle = colors.ground; ctx.fillRect(0, 390, w, h - 390);
    ctx.fillStyle = colors.detail;
    for (let i = 0; i < 16; i++) {
      const x = (i * 67 + 18) % w, y = 400 + (i * 41) % 140;
      ctx.fillRect(x, y, 34, 3);
    }
  }

  ctx.fillStyle = colors.arena;
  ctx.beginPath(); ctx.ellipse(450, 430, 150, 55, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = colors.arenaCore;
  ctx.beginPath(); ctx.ellipse(450, 430, 112, 38, 0, 0, Math.PI * 2); ctx.fill();
}

function drawEnemyModel(target, x, y, scale, colors, type, time, isBoss = false) {
  const name = type.toLowerCase();
  const form = /mite|leech/.test(name) ? "insect" :
    /wolf|hound|fang|drake|wyrm/.test(name) ? "beast" :
      /wisp|wraith/.test(name) ? "spirit" : "humanoid";

  target.save();
  target.translate(x, y + Math.sin(time / 420 + x) * 3);
  target.scale(scale, scale);
  target.globalAlpha = .2;
  target.fillStyle = colors.accent;
  target.beginPath();
  target.arc(0, -34, isBoss ? 48 : 34, 0, Math.PI * 2);
  target.fill();
  target.globalAlpha = 1;
  target.fillStyle = "rgba(4, 8, 14, .55)";
  target.beginPath();
  target.ellipse(0, 1, form === "beast" ? 33 : 25, 7, 0, 0, Math.PI * 2);
  target.fill();

  const body = target.createLinearGradient(0, -76, 0, 0);
  body.addColorStop(0, colors.accent);
  body.addColorStop(.28, colors.creature);
  body.addColorStop(1, "#090d16");
  target.lineJoin = "round";
  target.lineCap = "round";

  if (form === "beast") {
    target.strokeStyle = colors.creature;
    target.lineWidth = 9;
    target.beginPath();
    target.moveTo(-22, -30);
    target.quadraticCurveTo(-43, -43, -40, -59);
    target.stroke();
    target.strokeStyle = colors.accent;
    target.lineWidth = 2;
    target.beginPath();
    target.moveTo(-22, -30);
    target.quadraticCurveTo(-43, -43, -40, -59);
    target.stroke();
    target.fillStyle = body;
    target.beginPath();
    target.ellipse(-1, -30, 28, 17, -.08, 0, Math.PI * 2);
    target.fill();
    target.strokeStyle = "#080b13";
    target.lineWidth = 2;
    target.stroke();
    target.fillStyle = colors.creature;
    for (const legX of [-17, 15]) {
      target.beginPath();
      target.moveTo(legX - 6, -25);
      target.lineTo(legX - 4, -5);
      target.lineTo(legX + 5, -2);
      target.lineTo(legX + 9, -23);
      target.closePath();
      target.fill();
      target.stroke();
    }
    target.fillStyle = body;
    target.beginPath();
    target.ellipse(19, -46, 16, 13, .2, 0, Math.PI * 2);
    target.fill();
    target.stroke();
    target.beginPath();
    target.moveTo(29, -43);
    target.lineTo(43, -39);
    target.lineTo(30, -34);
    target.closePath();
    target.fill();
    target.fillStyle = colors.accent;
    for (const spineX of [-15, -3, 9]) {
      target.beginPath();
      target.moveTo(spineX, -44);
      target.lineTo(spineX + 3, -58 - (spineX === -3 ? 5 : 0));
      target.lineTo(spineX + 9, -40);
      target.closePath();
      target.fill();
    }
    target.fillStyle = colors.eyes;
    target.shadowColor = colors.eyes;
    target.shadowBlur = 10;
    target.fillRect(23, -50, 5, 3);
    target.shadowBlur = 0;
  } else if (form === "insect") {
    target.strokeStyle = colors.accent;
    target.lineWidth = 3;
    for (const side of [-1, 1]) {
      for (let leg = 0; leg < 3; leg++) {
        const legY = -30 + leg * 9;
        target.beginPath();
        target.moveTo(side * 13, legY);
        target.lineTo(side * (25 + leg % 2 * 4), legY + 5);
        target.lineTo(side * 31, legY + 15);
        target.stroke();
      }
    }
    target.fillStyle = body;
    target.beginPath();
    target.ellipse(0, -31, 18, 24, 0, 0, Math.PI * 2);
    target.fill();
    target.strokeStyle = "#080b13";
    target.lineWidth = 2;
    target.stroke();
    target.fillStyle = colors.creature;
    target.beginPath();
    target.ellipse(0, -56, 12, 12, 0, 0, Math.PI * 2);
    target.fill();
    target.stroke();
    target.strokeStyle = colors.accent;
    target.lineWidth = 2;
    for (const side of [-1, 1]) {
      target.beginPath();
      target.moveTo(side * 5, -63);
      target.quadraticCurveTo(side * 18, -79, side * 22, -68);
      target.stroke();
    }
    target.fillStyle = colors.eyes;
    target.shadowColor = colors.eyes;
    target.shadowBlur = 9;
    target.fillRect(-6, -59, 4, 4);
    target.fillRect(3, -59, 4, 4);
    target.shadowBlur = 0;
  } else if (form === "spirit") {
    target.fillStyle = body;
    target.beginPath();
    target.moveTo(-22, -51);
    target.quadraticCurveTo(-26, -76, 0, -73);
    target.quadraticCurveTo(25, -73, 22, -48);
    target.lineTo(19, -20);
    target.quadraticCurveTo(13, -13, 20, -3);
    target.quadraticCurveTo(8, -8, 2, 0);
    target.quadraticCurveTo(-6, -8, -18, -2);
    target.quadraticCurveTo(-10, -14, -21, -19);
    target.closePath();
    target.fill();
    target.strokeStyle = colors.accent;
    target.lineWidth = 2;
    target.stroke();
    target.fillStyle = colors.creature;
    target.beginPath();
    target.ellipse(0, -53, 14, 17, 0, 0, Math.PI * 2);
    target.fill();
    target.fillStyle = colors.eyes;
    target.shadowColor = colors.eyes;
    target.shadowBlur = 11;
    target.fillRect(-9, -57, 6, 4);
    target.fillRect(3, -57, 6, 4);
    target.shadowBlur = 0;
    target.strokeStyle = colors.accent;
    target.globalAlpha = .75;
    target.lineWidth = 2;
    target.beginPath();
    target.moveTo(-22, -30);
    target.quadraticCurveTo(-36, -22, -29, -10);
    target.moveTo(22, -30);
    target.quadraticCurveTo(36, -22, 29, -10);
    target.stroke();
    target.globalAlpha = 1;
  } else {
    target.fillStyle = body;
    target.beginPath();
    target.moveTo(-18, -48);
    target.lineTo(-27, -18);
    target.lineTo(-17, -4);
    target.lineTo(-10, -22);
    target.lineTo(0, -13);
    target.lineTo(10, -22);
    target.lineTo(18, -4);
    target.lineTo(27, -18);
    target.lineTo(18, -48);
    target.closePath();
    target.fill();
    target.strokeStyle = "#080b13";
    target.lineWidth = 2;
    target.stroke();
    target.fillStyle = colors.creature;
    target.beginPath();
    target.moveTo(-15, -47);
    target.quadraticCurveTo(-14, -70, 0, -72);
    target.quadraticCurveTo(15, -68, 15, -47);
    target.lineTo(0, -39);
    target.closePath();
    target.fill();
    target.stroke();
    target.fillStyle = colors.accent;
    target.fillRect(-16, -43, 32, 5);
    target.fillStyle = colors.eyes;
    target.shadowColor = colors.eyes;
    target.shadowBlur = 10;
    target.fillRect(-9, -52, 5, 4);
    target.fillRect(4, -52, 5, 4);
    target.shadowBlur = 0;
    target.strokeStyle = colors.accent;
    target.lineWidth = 5;
    target.beginPath();
    target.moveTo(-17, -40);
    target.lineTo(-30, -21);
    target.moveTo(17, -40);
    target.lineTo(30, -21);
    target.stroke();
    target.fillStyle = colors.creature;
    target.beginPath();
    target.moveTo(-24, -23);
    target.lineTo(-34, -18);
    target.lineTo(-27, -11);
    target.lineTo(-17, -18);
    target.closePath();
    target.fill();
    target.beginPath();
    target.moveTo(24, -23);
    target.lineTo(34, -18);
    target.lineTo(27, -11);
    target.lineTo(17, -18);
    target.closePath();
    target.fill();
  }

  if (isBoss) {
    target.strokeStyle = colors.accent;
    target.globalAlpha = .7;
    target.lineWidth = 2;
    target.beginPath();
    target.ellipse(0, -67, 35, 10, 0, Math.PI, Math.PI * 2);
    target.stroke();
    target.globalAlpha = 1;
    target.fillStyle = colors.accent;
    target.beginPath();
    target.moveTo(-14, -69);
    target.lineTo(-18, -84);
    target.lineTo(-5, -74);
    target.lineTo(0, -91);
    target.lineTo(6, -74);
    target.lineTo(18, -84);
    target.lineTo(14, -68);
    target.closePath();
    target.fill();
  }
  target.restore();
}

function drawHeroModel(time) {
  const step = playerMoving ? Math.sin(time / 85) * 3 : 0;
  ctx.save();
  ctx.translate(player.x, player.y + (playerMoving ? Math.sin(time / 85) * 1.5 : 0));
  ctx.fillStyle = "rgba(4, 8, 14, .58)";
  ctx.beginPath();
  ctx.ellipse(0, 3, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const cloak = ctx.createLinearGradient(-24, -47, 24, 3);
  cloak.addColorStop(0, "#71879a");
  cloak.addColorStop(.45, "#344b60");
  cloak.addColorStop(1, "#172536");
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-13, -49);
  ctx.lineTo(-21, -31);
  ctx.lineTo(-16, -7);
  ctx.lineTo(-8, -13);
  ctx.lineTo(0, -4);
  ctx.lineTo(8, -13);
  ctx.lineTo(16, -7);
  ctx.lineTo(21, -31);
  ctx.lineTo(13, -49);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#101b28";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#27374a";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 10, -21);
    ctx.lineTo(side * 12 + step, -3);
    ctx.lineTo(side * 19 + step, 0);
    ctx.lineTo(side * 19, -20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#b3c2c9";
    ctx.fillRect(side * 17 + step, -3, 9, 4);
    ctx.fillStyle = "#27374a";
  }

  const armor = ctx.createLinearGradient(-15, -49, 16, -16);
  armor.addColorStop(0, "#8296a0");
  armor.addColorStop(.38, "#506a7a");
  armor.addColorStop(1, "#26384a");
  ctx.fillStyle = armor;
  ctx.beginPath();
  ctx.moveTo(-13, -49);
  ctx.lineTo(-18, -40);
  ctx.lineTo(-13, -24);
  ctx.lineTo(0, -18);
  ctx.lineTo(13, -24);
  ctx.lineTo(18, -40);
  ctx.lineTo(12, -49);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#172333";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#c2a56d";
  ctx.beginPath();
  ctx.moveTo(-8, -44);
  ctx.lineTo(0, -48);
  ctx.lineTo(8, -44);
  ctx.lineTo(5, -29);
  ctx.lineTo(0, -26);
  ctx.lineTo(-5, -29);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#30445a";
  ctx.beginPath();
  ctx.moveTo(-4, -42);
  ctx.lineTo(0, -45);
  ctx.lineTo(4, -42);
  ctx.lineTo(2, -31);
  ctx.lineTo(0, -30);
  ctx.lineTo(-2, -31);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#d4b673";
  ctx.fillRect(-13, -24, 26, 4);
  ctx.fillStyle = "#27384b";
  ctx.fillRect(-3, -24, 6, 5);

  ctx.fillStyle = "#9e7d6a";
  ctx.beginPath();
  ctx.ellipse(0, -61, 10, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#272738";
  ctx.beginPath();
  ctx.moveTo(-11, -62);
  ctx.lineTo(-10, -73);
  ctx.lineTo(-2, -77);
  ctx.lineTo(9, -73);
  ctx.lineTo(12, -61);
  ctx.lineTo(6, -66);
  ctx.lineTo(0, -68);
  ctx.lineTo(-7, -65);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#dbc39a";
  ctx.fillRect(-7, -61, 3, 2);
  ctx.fillRect(4, -61, 3, 2);
  ctx.fillStyle = "#5b7382";
  ctx.beginPath();
  ctx.moveTo(-13, -47);
  ctx.lineTo(-19, -43);
  ctx.lineTo(-12, -35);
  ctx.lineTo(-7, -43);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(20, -33);
  ctx.rotate(.3);
  const blade = ctx.createLinearGradient(-3, 0, 4, 0);
  blade.addColorStop(0, "#607c8b");
  blade.addColorStop(.5, "#f2ead0");
  blade.addColorStop(1, "#91a6aa");
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-3, 3);
  ctx.lineTo(-2, -42);
  ctx.lineTo(1, -51);
  ctx.lineTo(4, -42);
  ctx.lineTo(4, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#d0b576";
  ctx.fillRect(-7, 1, 14, 3);
  ctx.fillRect(-2, 4, 4, 10);
  ctx.fillStyle = "#677788";
  ctx.fillRect(-3, 13, 6, 3);
  ctx.restore();
  ctx.restore();
}

function drawWorld(time) {
  const w = canvas.width, h = canvas.height;
  const region = getStageDefinition();
  const { colors } = region;
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, colors.skyTop);
  gradient.addColorStop(.58, colors.skyBottom);
  gradient.addColorStop(1, colors.ground);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  drawStageEnvironment(region, time);

  for (const enemy of enemies) {
    if (!enemy.active) continue;
    drawEnemyModel(ctx, enemy.x, enemy.y, enemy.isBoss ? 1.55 : 1, colors, enemy.type, time, enemy.isBoss);
  }

  drawHeroModel(time);
  enemyCtx.clearRect(0, 0, enemyCanvas.width, enemyCanvas.height);
  if (state.battle) {
    drawEnemyModel(enemyCtx, enemyCanvas.width / 2, enemyCanvas.height - 5, 1.3,
      colors, state.battle.type, time, Boolean(state.battle.isBoss));
  }
}

function updatePlayer(deltaTime) {
  if (state.campaignComplete || state.battle || encounterCooldown > 0 || activeGameTab !== "world") {
    playerMoving = false;
    return;
  }
  const speed = 190 * (state.skills.pathfinder ? 1.2 : 1);
  let dx = 0, dy = 0;
  if (keys.arrowleft || keys.a) dx--;
  if (keys.arrowright || keys.d) dx++;
  if (keys.arrowup || keys.w) dy--;
  if (keys.arrowdown || keys.s) dy++;

  if (!dx && !dy && idleMode) {
    const target = enemies
      .filter(enemy => enemy.active)
      .sort((a, b) => Math.hypot(player.x - a.x, player.y - a.y) -
        Math.hypot(player.x - b.x, player.y - b.y))[0];
    if (target) {
      dx = target.x - player.x;
      dy = target.y - player.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 0) { dx /= distance; dy /= distance; }
    }
  }

  if (dx && dy) { dx *= .707; dy *= .707; }
  playerMoving = Boolean(dx || dy);
  player.x = Math.max(25, Math.min(canvas.width - 25, player.x + dx * speed * deltaTime));
  player.y = Math.max(260, Math.min(canvas.height - 35, player.y + dy * speed * deltaTime));
  if (dx || dy) drawMap();

  for (const enemy of enemies) {
    if (!enemy.active) continue;
    const encounterRange = state.skills.keenSenses ? 60 : 48;
    if (Math.hypot(player.x - enemy.x, player.y - enemy.y) < encounterRange) {
      encounter(enemy);
      break;
    }
  }
}

function encounter(enemy) {
  state.battle = enemy;
  player.x = 450;
  lastAutoActionAt = performance.now();
  document.getElementById("battleOverlay").classList.remove("hidden");
  document.getElementById("enemyName").textContent = enemy.type;
  enemyCanvas.setAttribute("aria-label", `${enemy.type} enemy model`);
  enemy.stage = getCurrentStage();
  document.getElementById("enemyKind").textContent =
    `${enemy.isBoss ? (state.endlessMode ? "ENDLESS BOSS" : "FINAL BOSS") : "STAGE ENCOUNTER"} · STAGE ${enemy.stage}`;
  enemy.maxHealth = enemy.isBoss
    ? 135 + state.level * 5 + Math.max(0, enemy.stage - campaignStages.length) * 12
    : 20 + state.level * 4 + (enemy.stage - 1) * 12;
  enemy.health = enemy.maxHealth;
  updateEnemyHealth();
  updateCombatButtons();
  addLog(`You encountered ${enemy.type}.`);
}

function updateEnemyHealth() {
  const enemy = state.battle;
  if (!enemy) return;
  document.getElementById("enemyHealthBar").style.width = `${Math.max(0, enemy.health / enemy.maxHealth * 100)}%`;
  document.getElementById("enemyHealthText").textContent = `${Math.max(0, enemy.health)} / ${enemy.maxHealth}`;
}

function updateCombatButtons() {
  const inBattle = Boolean(state.battle);
  document.querySelector('[data-action="attack"]').disabled = !inBattle;
  document.querySelector('[data-action="skill"]').disabled = !inBattle || state.mana < 6;
  document.querySelector('[data-action="potion"]').disabled =
    !inBattle || state.potions <= 0 || state.health >= state.maxHealth;
  document.querySelector('[data-action="defend"]').disabled = !inBattle;
}

function updateManaUI() {
  document.getElementById("manaText").textContent = `${state.mana}/${state.maxMana}`;
  document.getElementById("manaBar").style.width = `${state.mana / state.maxMana * 100}%`;
}

function enemyTurn() {
  if (!state.battle) return;
  const enemy = state.battle;
  const raw = Math.max(1, 5 + state.level * 2 + (enemy.stage - 1) * 3 +
    Math.floor(Math.random() * 4) - (state.skills.stoneSkin ? 2 : 0) -
    (state.skills.ironWill ? 3 : 0) - (state.skills.ironhide ? 1 : 0) -
    (state.skills.thickSkin ? 1 : 0) - (getEquippedArmor()?.defense ?? 0) -
    state.upgrades.armor);
  const damage = state.defending ? Math.ceil(raw / 2) : raw;
  state.health = Math.max(0, state.health - damage);
  state.defending = false;
  updateUI();
  addLog(`${enemy.type} dealt ${damage} damage.`);
  showToast(`${enemy.type} hits you for ${damage}`);
  if (state.health <= 0) {
    state.health = state.maxHealth;
    state.coins = Math.max(0, state.coins - 5);
    endBattle(false, `You retreat from ${getStageDefinition().name}, lighter by 5 coins.`);
  }
}

function performAction(action) {
  if (!state.battle) {
    showToast("Wander closer to a shadow creature.");
    return;
  }
  if (action === "potion") {
    if (state.potions <= 0) { showToast("No potions remaining."); return; }
    if (state.health >= state.maxHealth) { showToast("Your health is already full."); return; }
    state.potions--;
    state.health = Math.min(state.maxHealth, state.health + 18 +
      state.upgrades.potionPower * 5 + (state.skills.fieldMedic ? 8 : 0));
    updateUI();
    addLog("You drank a healing potion.");
    enemyTurn();
    return;
  }
  if (action === "defend") {
    state.defending = true;
    addLog("You brace for the next attack.");
    showToast("Guard raised");
    enemyTurn();
    return;
  }
  if (action === "skill") {
    if (state.mana < 6) { showToast("Not enough mana."); return; }
    state.mana -= 6;
    const baseDamage = 12 + state.level * 3 + Math.floor(Math.random() * 5) +
      (state.skills.moonfire ? 5 : 0) + (state.skills.starfire ? 4 : 0) +
      (state.skills.lunarMastery ? 8 : 0) + (state.skills.runeWeaver ? 5 : 0) +
      state.upgrades.moonlightDamage * 5 +
      getWeaponPerkValue("moonlightBonus");
    const { damage, critical } = calculateOutgoingDamage(baseDamage);
    state.battle.health -= damage;
    addLog(`Moonlight${critical ? " critical strike" : ""} struck for ${damage} damage.`);
    showToast(`${critical ? "Critical! " : ""}Moonlight -${damage}`);
  } else {
    const baseDamage = 7 + state.level * 2 + Math.floor(Math.random() * 5) +
      (state.skills.bladeTraining ? 2 : 0) + (state.skills.deepCut ? 4 : 0) +
      (state.skills.executioner ? 4 : 0) + (state.skills.sunderingStrike ? 6 : 0) +
      (state.skills.warCry ? 8 : 0) + (state.skills.predatorMark ? 5 : 0) +
      state.upgrades.attackDamage * 3 + (getEquippedWeapon()?.damage ?? 0) +
      getWeaponPerkValue("attackBonus");
    const { damage, critical } = calculateOutgoingDamage(baseDamage);
    state.battle.health -= damage;
    addLog(`You${critical ? " critically" : ""} struck for ${damage} damage.`);
    showToast(`${critical ? "Critical! " : ""}Attack -${damage}`);
  }
  updateUI();
  updateEnemyHealth();
  if (state.battle.health <= 0) {
    endBattle(true);
  } else {
    enemyTurn();
  }
}

function calculateOutgoingDamage(baseDamage) {
  const bossMultiplier = state.battle.isBoss && state.skills.bossBane ? 1.2 : 1;
  const damage = Math.floor(baseDamage * bossMultiplier);
  const criticalChance = Math.min(.75, state.upgrades.criticalChance * .04 +
    (state.skills.deadeye ? .05 : 0) + getWeaponPerkValue("criticalChance"));
  const critical = Math.random() < criticalChance;
  const criticalMultiplier = 2 + state.upgrades.criticalPower * .25;
  return { damage: critical ? Math.floor(damage * criticalMultiplier) : damage, critical };
}

function chooseAutoAction() {
  if (state.potions > 0 && state.health <= state.maxHealth * .4) return "potion";
  if (state.mana >= 6) return "skill";
  return "attack";
}

function updateEnemyRespawns(now = Date.now()) {
  if (state.campaignComplete || state.bossReady) return;
  const spawnLimit = getEnemySpawnLimit();
  let activeCount = enemies.filter(enemy => enemy.active).length;
  let respawned = false;
  for (const enemy of enemies) {
    if (!enemy.active && enemy.respawnAt && now >= enemy.respawnAt && activeCount < spawnLimit) {
      enemy.active = true;
      delete enemy.respawnAt;
      activeCount++;
      respawned = true;
      addLog(`${enemy.type} has returned.`);
      showToast(`${enemy.type} has respawned`);
    }
  }
  if (respawned) updateUpgradeUI();
}

function updateIdleButton() {
  const button = document.getElementById("idleButton");
  button.textContent = `IDLE: ${idleMode ? "ON" : "OFF"}`;
  button.setAttribute("aria-pressed", String(idleMode));
  button.classList.toggle("is-active", idleMode);
  button.disabled = state.campaignComplete;
}

function toggleIdleMode() {
  if (state.campaignComplete) return;
  idleMode = !idleMode;
  keys = {};
  lastAutoActionAt = performance.now();
  updateIdleButton();
  addLog(`Idle auto-adventure ${idleMode ? "enabled" : "disabled"}.`);
  showToast(idleMode ? "Auto-adventure enabled" : "Auto-adventure disabled");
}

function advanceStage() {
  if (!state.stageReady || (!state.endlessMode && state.stage >= campaignStages.length) ||
      state.campaignComplete) return;
  state.stage++;
  trackQuestEvent("stages");
  state.stageKills = 0;
  state.stageReady = false;
  configureStageEnemies();
  addLog(`Entering ${getStageDefinition().name}.`);
  showToast(`${getStageDefinition().name}`);
  updateUI();
}

function toggleAutoStage() {
  if ((!state.endlessMode && state.stage >= campaignStages.length) || state.campaignComplete) return;
  state.autoStage = !state.autoStage;
  addLog(`Automatic stage advancement ${state.autoStage ? "enabled" : "disabled"}.`);
  if (state.autoStage && state.stageReady) {
    advanceStage();
    return;
  }
  showToast(state.autoStage ? "Auto-stage enabled" : "Auto-stage disabled");
  updateUI();
}

function getEquippedWeapon() {
  return state.weapons.find(weapon => weapon.id === state.equippedWeaponId) ?? null;
}

function getEquippedArmor() {
  return state.armors.find(armor => armor.id === state.equippedArmorId) ?? null;
}

function getWeaponPerkValue(perkKey) {
  return (getEquippedWeapon()?.perks ?? []).reduce((total, perk) => total + (perk[perkKey] ?? 0), 0);
}

function addItemToInventory(item, source) {
  if (item.type === "weapon") {
    state.weapons.push(item);
    addLog(`${source}: ${item.name} (${item.rarity}) added to your weapon collection.`);
    return true;
  }
  if (item.type === "armor") {
    state.armors.push(item);
    addLog(`${source}: ${item.name} (${item.rarity}) added to your armor collection.`);
    return true;
  }

  const count = item.count ?? 1;
  const stack = state.inventory.find(entry => entry.name === item.name);
  if (stack) {
    stack.count = (stack.count ?? 1) + count;
  } else if (state.inventory.length < inventoryLimit) {
    state.inventory.push({
      name: item.name, icon: item.icon, rarity: item.rarity, count
    });
  } else {
    const coins = item.coinValue ?? 5;
    state.coins += coins;
    addLog(`Inventory full: ${item.name} was exchanged for ${coins} coins.`);
    return false;
  }
  addLog(`${source}: ${item.name}${count > 1 ? ` x${count}` : ""} added to inventory.`);
  return true;
}

function completeQuest(quest) {
  const reward = quest.reward;
  state.completedQuests.push(quest.id);
  state.xp += reward.xp;
  state.coins += reward.coins;
  state.gems += reward.gems;
  if (reward.item) addItemToInventory(reward.item, "Quest reward");
  state.questDone = state.completedQuests.includes("whispers");
  addLog(`Quest complete: ${quest.title}. +${reward.xp} XP, +${reward.coins} coins, +${reward.gems} Moon Gems.`);
  showToast(`${quest.title} complete`);
}

function trackQuestEvent(event) {
  if (!questProgressKeys.includes(event)) return;
  const eventLimit = Math.max(...questDefinitions
    .filter(quest => quest.event === event)
    .map(quest => quest.target));
  state.questProgress[event] = Math.min(eventLimit, state.questProgress[event] + 1);
  for (const quest of questDefinitions) {
    if (quest.event === event && state.questProgress[event] >= quest.target &&
        !state.completedQuests.includes(quest.id)) {
      completeQuest(quest);
    }
  }
}

function processLevelUps() {
  while (state.xp >= state.xpNext) {
    state.xp -= state.xpNext;
    state.level++;
    state.skillPoints++;
    state.xpNext = 30 + state.level * 15;
    state.maxHealth += 8;
    state.maxMana += 4;
    state.health = state.maxHealth;
    state.mana = state.maxMana;
    addLog(`Level ${state.level}! You earned a skill point.`);
  }
}

function rollLootRarity(stage, minimumRarity = "common") {
  const minimumIndex = lootRarities.findIndex(rarity => rarity.id === minimumRarity);
  const eligible = lootRarities.filter((rarity, index) =>
    stage >= rarity.minStage && index >= Math.max(0, minimumIndex) &&
    (!rarity.endlessOnly || state.endlessMode));
  const candidates = eligible.length ? eligible : [lootRarities[Math.max(0, minimumIndex)]];
  const qualityBonus = state.upgrades.lootQuality * .12 +
    (state.skills.masterwork ? .25 : 0);
  const totalWeight = candidates.reduce((total, rarity) => {
    const rarityIndex = lootRarities.indexOf(rarity);
    const bonus = rarityIndex === 0 ? 1 : 1 + qualityBonus * rarityIndex;
    return total + rarity.weight * bonus;
  }, 0);
  let roll = Math.random() * totalWeight;
  for (const rarity of candidates) {
    const rarityIndex = lootRarities.indexOf(rarity);
    const bonus = rarityIndex === 0 ? 1 : 1 + qualityBonus * rarityIndex;
    roll -= rarity.weight * bonus;
    if (roll < 0) return rarity;
  }
  return candidates[candidates.length - 1];
}

function rollLoot(stage) {
  const dropChance = Math.min(.95, .5 + state.upgrades.lootLuck * .05 +
    (state.skills.luckyFind ? .15 : 0) + (state.skills.relicHunter ? .1 : 0));
  if (Math.random() >= dropChance) return null;
  if (Math.random() < .2) return rollWeaponLoot(stage);
  if (Math.random() < .2) return rollArmorLoot(stage);
  const poolIndex = state.endlessMode ? (stage - 1) % lootPools.length :
    Math.max(0, Math.min(lootPools.length - 1, stage - 1));
  const pool = lootPools[poolIndex];
  const totalWeight = pool.reduce((total, item) => total + item.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const item of pool) {
    roll -= item.weight;
    if (roll < 0) return { ...item, rarity: rollLootRarity(stage, item.rarity).id };
  }
  const item = pool[pool.length - 1];
  return { ...item, rarity: rollLootRarity(stage, item.rarity).id };
}

function rollWeaponLoot(stage) {
  const totalWeight = weaponLootPool.reduce((total, weapon) => total + weapon.weight, 0);
  let roll = Math.random() * totalWeight;
  let baseWeapon = weaponLootPool[weaponLootPool.length - 1];
  for (const weapon of weaponLootPool) {
    roll -= weapon.weight;
    if (roll < 0) {
      baseWeapon = weapon;
      break;
    }
  }

  const rarity = rollLootRarity(stage);
  const rarityBonus = rarity.statBonus;
  const availablePerks = [...weaponPerks];
  const perks = [];
  const perkCount = rarity.perkCount;
  for (let i = 0; i < perkCount; i++) {
    const index = Math.floor(Math.random() * availablePerks.length);
    perks.push(availablePerks.splice(index, 1)[0]);
  }
  return {
    type: "weapon",
    id: `weapon-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: baseWeapon.name,
    icon: baseWeapon.icon,
    rarity: rarity.id,
    damage: 2 + Math.floor((stage - 1) / 3) + rarityBonus,
    stage,
    perks
  };
}

function rollArmorLoot(stage) {
  const totalWeight = armorLootPool.reduce((total, armor) => total + armor.weight, 0);
  let roll = Math.random() * totalWeight;
  let baseArmor = armorLootPool[armorLootPool.length - 1];
  for (const armor of armorLootPool) {
    roll -= armor.weight;
    if (roll < 0) {
      baseArmor = armor;
      break;
    }
  }

  const rarity = rollLootRarity(stage);
  const rarityBonus = rarity.statBonus;
  return {
    type: "armor",
    id: `armor-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: baseArmor.name,
    icon: baseArmor.icon,
    rarity: rarity.id,
    defense: 1 + Math.floor((stage - 1) / 4) + rarityBonus,
    stage
  };
}

function awardLoot(stage, isBoss) {
  const bossRewardIndex = state.endlessMode ? (stage - 1) % bossLoot.length :
    Math.max(0, Math.min(bossLoot.length - 1, stage - 1));
  const item = isBoss ? bossLoot[bossRewardIndex] : rollLoot(stage);
  if (item) {
    const source = isBoss ? "Boss reward" : "Loot";
    if (addItemToInventory(item, source)) {
      trackQuestEvent("loot");
      showToast(`${source}: ${item.name}`);
    }
  }
  if (isBoss) {
    const weapon = rollWeaponLoot(stage);
    if (addItemToInventory(weapon, "Boss weapon reward")) trackQuestEvent("loot");
    showToast(`Boss weapon: ${weapon.name}`);
    const armor = rollArmorLoot(stage);
    if (addItemToInventory(armor, "Boss armor reward")) trackQuestEvent("loot");
    showToast(`Boss armor: ${armor.name}`);
  }
}

function endBattle(won, message) {
  if (won) {
    const enemy = state.battle;
    const enemyName = enemy.type;
    const enemyStage = enemy.stage ?? state.stage;
    const isBoss = Boolean(enemy.isBoss);
    let stageAdvanced = false;
    let bossUnlocked = false;
    enemy.active = false;
    const clearsStage = !isBoss && !state.stageReady && state.stageKills + 1 >= 10;
    const opensBoss = state.endlessMode ? state.stage % 5 === 0 :
      state.stage === campaignStages.length;
    const changesRegion = clearsStage && (opensBoss || (state.autoStage &&
      (state.endlessMode || state.stage < campaignStages.length)));
    if (!isBoss && !changesRegion) {
      const respawnDelay = getEnemyRespawnDelay();
      enemy.respawnAt = Date.now() + respawnDelay;
      addLog(`${enemyName} will respawn in ${respawnDelay / 1000} seconds.`);
    } else {
      delete enemy.respawnAt;
    }

    state.kills++;
    const victoryHealing = state.upgrades.victoryRecovery * 2 +
      (state.skills.secondWind ? 5 : 0) +
      (state.skills.rejuvenation ? 10 : 0) + (state.skills.fieldDressing ? 5 : 0) +
      getWeaponPerkValue("healOnVictory");
    if (victoryHealing) {
      const restored = Math.min(victoryHealing, state.maxHealth - state.health);
      if (restored > 0) {
        state.health += restored;
        addLog(`Victory healing restored ${restored} health.`);
      }
    }
    const baseXp = isBoss ? 150 : 12 + (enemyStage - 1) * 3;
    const xp = Math.floor(baseXp * (1 + state.upgrades.xpBoost * .1 +
      (state.skills.trailblazer ? .15 : 0)));
    const baseCoins = isBoss ? 75 : 4 + Math.floor(Math.random() * 5) + (enemyStage - 1) * 2;
    const coins = Math.floor(baseCoins * (1 + state.upgrades.coinBoost * .1 +
      (state.skills.coinAffinity ? .15 : 0) + (state.skills.gildedTouch ? .1 : 0) +
      getWeaponPerkValue("coinBonus")));
    state.xp += xp;
    state.coins += coins;
    addLog(`${enemyName} defeated. +${xp} XP, +${coins} coins.`);
    if (!isBoss && state.skills.potionScavenger &&
        state.potions < state.maxPotions && Math.random() < .2) {
      state.potions++;
      addLog(`Potion Scavenger found a potion (${state.potions}/${state.maxPotions}).`);
    }
    trackQuestEvent("kills");
    if (isBoss) trackQuestEvent("bosses");
    awardLoot(enemyStage, isBoss);
    showToast(`Victory! +${xp} XP`);

    if (isBoss && state.endlessMode) {
      state.bossReady = false;
      state.stage++;
      trackQuestEvent("stages");
      state.stageKills = 0;
      stageAdvanced = true;
      configureStageEnemies();
      addLog("The endless champion falls. The hunt continues.");
    } else if (isBoss) {
      state.campaignComplete = true;
      state.bossReady = false;
      state.gems += 5;
      idleMode = false;
      keys = {};
      for (const foe of enemies) {
        foe.active = false;
        delete foe.respawnAt;
      }
      addLog(`${getStageDefinition().boss} is defeated. The 20-stage campaign is complete!`);
    } else if (!state.stageReady) {
      state.stageKills++;
      if (state.stageKills >= 10) {
        const endlessBossStage = state.endlessMode && state.stage % 5 === 0;
        if ((!state.endlessMode && state.stage === campaignStages.length) || endlessBossStage) {
          state.stageKills = 10;
          state.bossReady = true;
          bossUnlocked = true;
          spawnFinalBoss();
          addLog(state.endlessMode
            ? `${getStageDefinition().boss} has emerged to challenge you.`
            : `${getStageDefinition().boss} has emerged in the citadel.`);
        } else if (state.autoStage) {
          state.stage++;
          trackQuestEvent("stages");
          state.stageKills = 0;
          stageAdvanced = true;
          configureStageEnemies();
        } else {
          state.stageKills = 10;
          state.stageReady = true;
          addLog("Stage cleared. Advance when you are ready.");
          showToast("Stage clear! Advance when ready");
        }
      }
    }
    processLevelUps();
    if (stageAdvanced) {
      addLog(`Entering ${getStageDefinition().name}.`);
      showToast(`${getStageDefinition().name}`);
    } else if (bossUnlocked) {
      showToast(`${getStageDefinition().boss} has awakened`);
    }
  } else if (message) {
    addLog(message);
  }
  state.battle = null;
  document.getElementById("battleOverlay").classList.add("hidden");
  encounterCooldown = 2;
  player.x = 450; player.y = 355;
  updateUI();
  if (state.campaignComplete) {
    document.getElementById("campaignVictoryModal").hidden = false;
    document.getElementById("campaignVictoryTitle").textContent =
      `${getStageDefinition().boss.toUpperCase()} HAS FALLEN`;
    document.querySelector(".campaign-victory-card > p").textContent =
      `You conquered all ${campaignStages.length} regions and ended the shadow curse.`;
    document.getElementById("continueEndlessButton").focus();
  }
}

function updateUI() {
  const region = getStageDefinition();
  updateIdleButton();
  document.getElementById("levelValue").textContent = state.level;
  document.getElementById("skillPointValue").textContent = state.skillPoints;
  document.getElementById("heroName").textContent = state.heroName.toUpperCase();
  document.getElementById("heroName").title = state.heroName;
  document.getElementById("heroClassText").textContent =
    characterClasses.find(item => item.id === state.heroClass)?.name.toUpperCase() || "WAYFARER";
  document.getElementById("healthText").textContent = `${state.health}/${state.maxHealth}`;
  updateManaUI();
  document.getElementById("xpText").textContent = `${state.xp}/${state.xpNext}`;
  document.getElementById("healthBar").style.width = `${state.health / state.maxHealth * 100}%`;
  document.getElementById("xpBar").style.width = `${state.xp / state.xpNext * 100}%`;
  document.getElementById("worldXpBar").style.width = `${state.xp / state.xpNext * 100}%`;
  document.getElementById("worldXpText").textContent = `${state.xp} / ${state.xpNext} XP`;
  document.getElementById("worldLevelText").textContent = `LEVEL ${state.level}`;
  const experienceTrack = document.querySelector(".experience-track");
  experienceTrack.setAttribute("aria-valuemax", state.xpNext);
  experienceTrack.setAttribute("aria-valuenow", state.xp);
  document.getElementById("coinValue").textContent = state.coins;
  document.getElementById("gemValue").textContent = state.gems;
  updateUpgradeUI();
  document.getElementById("potionCount").textContent =
    `${state.potions}/${state.maxPotions} remaining`;
  document.getElementById("dayLabel").textContent = `DAY ${state.day}`;
  document.getElementById("locationName").textContent = region.name.toUpperCase();
  document.getElementById("zoneDanger").textContent = state.endlessMode
    ? `ENDLESS · STAGE ${state.stage}` : `STAGE ${state.stage}/${campaignStages.length}`;
  const autoStageButton = document.getElementById("autoStageButton");
  autoStageButton.textContent = `AUTO ${state.autoStage ? "ON" : "OFF"}`;
  autoStageButton.setAttribute("aria-pressed", String(state.autoStage));
  autoStageButton.hidden = (!state.endlessMode && state.stage >= campaignStages.length) || state.campaignComplete;
  document.getElementById("nextStageButton").hidden = !state.stageReady || state.campaignComplete ||
    (!state.endlessMode && state.stage >= campaignStages.length);
  const stageCard = document.getElementById("stageCard");
  stageCard.style.setProperty("--stage-accent", region.colors.accent);
  document.getElementById("stageNumber").textContent = state.endlessMode
    ? `ENDLESS STAGE ${state.stage}` : `STAGE ${state.stage} OF ${campaignStages.length}`;
  document.getElementById("stageName").textContent = region.name;
  document.getElementById("stageEmblem").textContent = region.emblem;
  document.getElementById("stageDescription").textContent = region.description;
  document.getElementById("stageThreat").textContent =
    state.campaignComplete ? "CLEARED" : state.bossReady ? "BOSS" : region.threat;
  document.getElementById("stageEnemyRoster").textContent =
    state.campaignComplete ? `${region.boss} — DEFEATED` :
      state.bossReady ? region.boss : region.enemies.join(" · ");
  document.getElementById("stageObjective").textContent =
    state.campaignComplete ? "CAMPAIGN COMPLETE" :
      state.bossReady ? (state.endlessMode ? "DEFEAT THE ENDLESS BOSS" : "DEFEAT THE FINAL BOSS") :
        state.stageReady ? "REGION CLEARED — ADVANCE" :
          !state.endlessMode && state.stage === campaignStages.length
            ? "DEFEAT 10 FOES TO REVEAL THE FINAL BOSS"
            : state.endlessMode && state.stage % 5 === 0
              ? "DEFEAT 10 FOES TO REVEAL THE ENDLESS BOSS" : "DEFEAT 10 FOES";
  document.getElementById("stageKillText").textContent =
    state.campaignComplete ? "COMPLETE" : state.bossReady ? "BOSS" : `${state.stageKills} / 10`;
  document.getElementById("stageKillBar").style.width =
    `${state.campaignComplete || state.bossReady ? 100 : Math.min(state.stageKills / 10, 1) * 100}%`;
  document.getElementById("mapLabel").textContent = region.shortName;
  renderQuestList();
  document.getElementById("inventoryCount").textContent = `${state.inventory.length}/12`;
  document.getElementById("equipmentCount").textContent =
    `${state.weapons.length} ${state.weapons.length === 1 ? "WEAPON" : "WEAPONS"} · ${state.armors.length} ARMOR`;
  updateCombatButtons();
  renderInventory();
  renderEquipment();
  renderSkillTree();
  drawMap();
  scheduleAutosave();
}

function renderQuestList() {
  const container = document.getElementById("questList");
  container.replaceChildren();
  const completedCount = state.completedQuests.length;
  document.getElementById("questCount").textContent =
    `${completedCount}/${questDefinitions.length} DONE`;
  for (const quest of questDefinitions) {
    const completed = state.completedQuests.includes(quest.id);
    const progress = Math.min(state.questProgress[quest.event], quest.target);
    const card = document.createElement("article");
    card.className = `quest-card${completed ? " is-complete" : ""}`;

    const header = document.createElement("div");
    header.className = "quest-card-heading";
    const title = document.createElement("h3");
    title.textContent = quest.title;
    const status = document.createElement("strong");
    status.className = "quest-status";
    status.textContent = completed ? "COMPLETE" : "ACTIVE";
    header.append(title, status);

    const description = document.createElement("p");
    description.textContent = quest.description;
    const progressTrack = document.createElement("div");
    progressTrack.className = "quest-progress";
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-label", `${quest.title} progress`);
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", String(quest.target));
    progressTrack.setAttribute("aria-valuenow", String(completed ? quest.target : progress));
    const progressBar = document.createElement("div");
    progressBar.style.width = `${completed ? 100 : progress / quest.target * 100}%`;
    progressTrack.appendChild(progressBar);

    const progressText = document.createElement("span");
    const unit = { kills: "creatures", bosses: "bosses", loot: "loot pieces", stages: "stages" }[quest.event];
    progressText.textContent = `${completed ? quest.target : progress} / ${quest.target} ${unit}`;

    const reward = document.createElement("div");
    reward.className = "quest-reward";
    const rewardDetails = document.createElement("div");
    const rewardLabel = document.createElement("small");
    rewardLabel.textContent = "REWARD";
    const rewardText = document.createElement("span");
    const rewardParts = [
      `+${quest.reward.xp} XP`,
      `+${quest.reward.coins} coins`,
      `+${quest.reward.gems} ${quest.reward.gems === 1 ? "Moon Gem" : "Moon Gems"}`
    ];
    if (quest.reward.item) rewardParts.push(quest.reward.item.name);
    rewardText.textContent = rewardParts.join(" · ");
    rewardDetails.append(rewardLabel, rewardText);
    const rewardStatus = document.createElement("strong");
    rewardStatus.textContent = completed ? "CLAIMED" : "AUTO";
    reward.append(rewardDetails, rewardStatus);

    card.append(header, description, progressTrack, progressText, reward);
    container.appendChild(card);
  }
}

function renderSkillTree() {
  const container = document.getElementById("skillTreeNodes");
  document.getElementById("skillTreePoints").textContent = state.skillPoints;
  container.replaceChildren();

  for (const branch of skillBranches) {
    const section = document.createElement("section");
    section.className = "skill-branch";
    section.style.setProperty("--branch-color", branch.color);

    const heading = document.createElement("h3");
    heading.textContent = branch.name;
    const description = document.createElement("p");
    description.textContent = branch.description;
    section.append(heading, description);

    branch.skills.forEach((skill, index) => {
      if (index > 0) {
        const connector = document.createElement("div");
        connector.className = "skill-connector";
        connector.textContent = "↓";
        section.appendChild(connector);
      }

      const learned = Boolean(state.skills[skill.id]);
      const prerequisiteMet = !skill.requires || state.skills[skill.requires];
      const node = document.createElement("button");
      node.className = `skill-node${learned ? " unlocked" : ""}${!prerequisiteMet ? " locked" : ""}`;
      node.type = "button";
      node.disabled = learned || !prerequisiteMet || state.skillPoints < 1;
      node.dataset.skillId = skill.id;

      const title = document.createElement("span");
      title.className = "skill-node-title";
      const name = document.createElement("strong");
      name.textContent = skill.name;
      const cost = document.createElement("b");
      cost.textContent = "1 PT";
      title.append(name, cost);

      const detail = document.createElement("p");
      detail.textContent = skill.detail;
      const status = document.createElement("span");
      status.className = "skill-node-status";
      status.textContent = learned ? "LEARNED" :
        !prerequisiteMet ? `REQUIRES ${skillBranches.flatMap(item => item.skills).find(item => item.id === skill.requires).name.toUpperCase()}` :
          state.skillPoints > 0 ? "CLICK TO LEARN" : "NEED A SKILL POINT";
      node.append(title, detail, status);
      node.addEventListener("click", () => learnSkill(skill.id));
      section.appendChild(node);
    });

    container.appendChild(section);
  }
}

function learnSkill(skillId) {
  const skill = skillBranches.flatMap(branch => branch.skills).find(item => item.id === skillId);
  if (!skill || state.skills[skillId] || state.skillPoints < 1 ||
      (skill.requires && !state.skills[skill.requires])) return;

  state.skillPoints--;
  state.skills[skillId] = true;
  if (skillId === "heartroot") {
    state.maxHealth += 10;
    state.health = Math.min(state.maxHealth, state.health + 10);
  } else if (skillId === "oakblood") {
    state.maxHealth += 20;
    state.health = Math.min(state.maxHealth, state.health + 20);
  } else if (skillId === "fortitude") {
    state.maxHealth += 15;
    state.health = Math.min(state.maxHealth, state.health + 15);
  } else if (skillId === "unbreakable") {
    state.maxHealth += 20;
    state.health = Math.min(state.maxHealth, state.health + 20);
  } else if (skillId === "wellspring") {
    state.maxMana += 4;
    state.mana = Math.min(state.maxMana, state.mana + 4);
  }
  addLog(`Skill learned: ${skill.name}.`);
  showToast(`${skill.name} learned`);
  updateUI();
}

function openSkillTree() {
  renderSkillTree();
  switchGameTab("skills");
  document.getElementById("closeSkillTree").focus();
}

function closeSkillTree() {
  switchGameTab("character");
  document.getElementById("skillTreeButton").focus();
}

function renderInventory() {
  const inventory = document.getElementById("inventory");
  inventory.innerHTML = "";
  for (let i = 0; i < 12; i++) {
    const item = state.inventory[i];
    const slot = document.createElement("button");
    slot.className = item ? "slot" : "slot empty";
    if (!item) { slot.textContent = "·"; }
    else {
      slot.dataset.rarity = item.rarity;
      slot.title = `${item.name} · ${item.rarity || "common"}`;
      slot.setAttribute("aria-label", `${item.name}${item.count > 1 ? `, ${item.count}` : ""}`);
      slot.innerHTML = `<span>${item.icon}</span>${item.count > 1 ? `<small>${item.count}</small>` : ""}`;
      slot.addEventListener("click", () => showToast(item.name));
    }
    inventory.appendChild(slot);
  }
}

function renderWeaponDetails(weapon, equipped) {
  const details = document.createElement("article");
  details.className = `weapon-card${equipped ? " is-equipped" : ""}`;
  details.dataset.rarity = weapon.rarity;

  const icon = document.createElement("span");
  icon.className = "weapon-icon";
  icon.textContent = weapon.icon;

  const description = document.createElement("div");
  description.className = "weapon-description";
  const name = document.createElement("strong");
  name.textContent = weapon.name;
  const stats = document.createElement("small");
  stats.textContent = `${weapon.rarity.toUpperCase()} · +${weapon.damage} ATTACK DAMAGE · STAGE ${weapon.stage}`;
  description.append(name, stats);

  const perks = document.createElement("ul");
  perks.className = "weapon-perks";
  for (const perk of weapon.perks) {
    const item = document.createElement("li");
    item.textContent = `${perk.name}: ${perk.detail}`;
    perks.appendChild(item);
  }
  if (!weapon.perks.length) {
    const item = document.createElement("li");
    item.textContent = "No additional perks";
    perks.appendChild(item);
  }

  details.append(icon, description, perks);
  if (!equipped) {
    const button = document.createElement("button");
    button.className = "equip-weapon-button";
    button.type = "button";
    button.dataset.equipWeapon = weapon.id;
    button.textContent = "EQUIP";
    details.appendChild(button);
  } else {
    const status = document.createElement("span");
    status.className = "equipped-status";
    status.textContent = "EQUIPPED";
    details.appendChild(status);
  }
  return details;
}

function renderArmorDetails(armor, equipped) {
  const details = document.createElement("article");
  details.className = "armor-card";
  details.dataset.rarity = armor.rarity;

  const icon = document.createElement("span");
  icon.className = "weapon-icon";
  icon.textContent = armor.icon;

  const description = document.createElement("div");
  description.className = "weapon-description";
  const name = document.createElement("strong");
  name.textContent = armor.name;
  const stats = document.createElement("small");
  stats.textContent = `${armor.rarity.toUpperCase()} · ${armor.defense} DAMAGE REDUCTION · STAGE ${armor.stage}`;
  description.append(name, stats);
  details.append(icon, description);

  if (equipped) {
    const status = document.createElement("span");
    status.className = "equipped-status";
    status.textContent = "EQUIPPED";
    details.appendChild(status);
  } else {
    const button = document.createElement("button");
    button.className = "equip-weapon-button";
    button.type = "button";
    button.dataset.equipArmor = armor.id;
    button.textContent = "EQUIP";
    details.appendChild(button);
  }
  return details;
}

function renderEquipment() {
  const equipped = getEquippedWeapon();
  const equippedArmor = getEquippedArmor();
  const equippedContainer = document.getElementById("equippedWeapon");
  const collection = document.getElementById("weaponInventory");
  const equippedArmorContainer = document.getElementById("equippedArmor");
  const armorCollection = document.getElementById("armorInventory");
  equippedContainer.replaceChildren();
  collection.replaceChildren();
  equippedArmorContainer.replaceChildren();
  armorCollection.replaceChildren();

  if (equipped) equippedContainer.appendChild(renderWeaponDetails(equipped, true));
  if (equippedArmor) equippedArmorContainer.appendChild(renderArmorDetails(equippedArmor, true));
  for (const weapon of state.weapons) {
    if (weapon.id !== state.equippedWeaponId) {
      collection.appendChild(renderWeaponDetails(weapon, false));
    }
  }
  for (const armor of state.armors) {
    if (armor.id !== state.equippedArmorId) {
      armorCollection.appendChild(renderArmorDetails(armor, false));
    }
  }
  if (!collection.childElementCount) {
    const empty = document.createElement("p");
    empty.className = "empty-weapon-message";
    empty.textContent = "No other weapons yet. Keep exploring to find more.";
    collection.appendChild(empty);
  }
  if (!armorCollection.childElementCount) {
    const empty = document.createElement("p");
    empty.className = "empty-weapon-message";
    empty.textContent = "No other armor yet. Keep exploring to find more.";
    armorCollection.appendChild(empty);
  }
}

function equipWeapon(weaponId) {
  if (!state.weapons.some(weapon => weapon.id === weaponId) ||
      state.equippedWeaponId === weaponId) return;
  const weapon = state.weapons.find(item => item.id === weaponId);
  state.equippedWeaponId = weaponId;
  addLog(`${weapon.name} equipped.`);
  showToast(`${weapon.name} equipped`);
  updateUI();
}

function equipArmor(armorId) {
  if (!state.armors.some(armor => armor.id === armorId) ||
      state.equippedArmorId === armorId) return;
  const armor = state.armors.find(item => item.id === armorId);
  state.equippedArmorId = armorId;
  addLog(`${armor.name} equipped.`);
  showToast(`${armor.name} equipped`);
  updateUI();
}

function drawMap() {
  const colors = getStageDefinition().colors;
  mapCtx.clearRect(0,0,mapCanvas.width,mapCanvas.height);
  mapCtx.fillStyle=colors.map; mapCtx.fillRect(0,0,260,210);
  mapCtx.strokeStyle=colors.accent; mapCtx.globalAlpha=.5; mapCtx.lineWidth=2;
  mapCtx.beginPath();
  mapCtx.moveTo(45,168); mapCtx.lineTo(92,132); mapCtx.lineTo(128,145);
  mapCtx.lineTo(170,100); mapCtx.lineTo(218,72);
  mapCtx.stroke();
  mapCtx.fillStyle=colors.detail;
  [[45,168],[92,132],[128,145],[170,100],[218,72]].forEach(([x,y],i)=>{
    mapCtx.beginPath(); mapCtx.arc(x,y,i===0?7:4,0,Math.PI*2); mapCtx.fill();
  });
  const px=45+(player.x/canvas.width)*175;
  const py=168-(player.y/canvas.height)*100;
  mapCtx.globalAlpha=1;
  mapCtx.fillStyle=colors.accent;
  mapCtx.beginPath(); mapCtx.arc(px,py,5,0,Math.PI*2); mapCtx.fill();
}

function addLog(text) {
  const log = document.getElementById("log");
  const p = document.createElement("p");
  const time = document.createElement("time");
  time.textContent = "NOW";
  const message = document.createElement("span");
  message.textContent = text;
  p.append(time, message);
  log.prepend(p);
  while (log.children.length > 8) log.lastElementChild.remove();
}

let toastTimer;
function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function updateHomeScreen() {
  const continueButton = document.getElementById("continueButton");
  const canContinue = hasSavedGame && state.characterCreated;
  continueButton.disabled = !canContinue;
  continueButton.textContent = canContinue ? `CONTINUE · ${state.heroName}` : "CONTINUE";
  document.getElementById("homeHint").textContent = saveLoadError ||
    (canContinue ? `Saved adventure: ${state.heroName} · Auto-save is on.` : "No saved adventure yet.");
  document.getElementById("homeHint").classList.toggle("is-error", Boolean(saveLoadError));
}

function switchGameTab(tab, focusTab = false) {
  const tabButton = document.querySelector(`[data-game-tab="${tab}"]`);
  const tabPanel = document.querySelector(`[data-game-panel="${tab}"]`);
  if (!tabButton || !tabPanel) return;

  if (activeGameTab === "world" && tab !== "world") {
    keys = {};
    activeMovementPointers.clear();
    playerMoving = false;
    document.querySelectorAll("#touchControls .pressed").forEach(button => button.classList.remove("pressed"));
  }
  activeGameTab = tab;
  document.querySelectorAll("[data-game-tab]").forEach(button => {
    const selected = button === tabButton;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  document.querySelectorAll("[data-game-panel]").forEach(panel => {
    panel.hidden = panel !== tabPanel;
  });
  if (focusTab) tabButton.focus();
}

function handleGameTabKeydown(event) {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  const tabs = [...document.querySelectorAll("[data-game-tab]")];
  const currentIndex = tabs.indexOf(event.currentTarget);
  const nextIndex = event.key === "Home" ? 0 :
    event.key === "End" ? tabs.length - 1 :
      (currentIndex + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
  event.preventDefault();
  switchGameTab(tabs[nextIndex].dataset.gameTab, true);
}

function openCharacterCreation() {
  selectedClassId = "vanguard";
  document.getElementById("characterCreationForm").reset();
  document.getElementById("characterName").value = "";
  document.getElementById("confirmReplaceSave").checked = false;
  document.getElementById("replaceSaveWarning").hidden = !hasSavedGame;
  selectCharacterClass(selectedClassId);
  homeScreen.hidden = true;
  characterCreationScreen.hidden = false;
  gameShell.hidden = true;
  document.getElementById("characterName").focus();
}

function selectCharacterClass(classId) {
  if (!characterClasses.some(item => item.id === classId)) return;
  selectedClassId = classId;
  document.querySelectorAll(".class-choice").forEach(button => {
    const selected = button.dataset.class === classId;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function continueGame() {
  if (!hasSavedGame || !state.characterCreated) return;
  switchGameTab("world");
  homeScreen.hidden = true;
  characterCreationScreen.hidden = true;
  gameShell.hidden = false;
  lastTime = 0;
  updateUI();
  if (state.campaignComplete) {
    document.getElementById("campaignVictoryModal").hidden = false;
    document.getElementById("continueEndlessButton").focus();
  }
}

function continueInEndlessMode() {
  if (!state.campaignComplete) return;
  state.endlessMode = true;
  state.campaignComplete = false;
  state.stage = campaignStages.length + 1;
  state.stageKills = 0;
  state.stageReady = false;
  state.bossReady = false;
  state.health = state.maxHealth;
  state.mana = state.maxMana;
  idleMode = false;
  lastTime = 0;
  configureStageEnemies();
  switchGameTab("world");
  homeScreen.hidden = true;
  characterCreationScreen.hidden = true;
  gameShell.hidden = false;
  document.getElementById("campaignVictoryModal").hidden = true;
  addLog("Endless mode begins. Stages and enemies will grow stronger without limit.");
  updateUI();
  showToast("Endless mode begins");
}

function returnToHome() {
  keys = {};
  activeMovementPointers.clear();
  playerMoving = false;
  state.battle = null;
  state.defending = false;
  encounterCooldown = 2;
  player = { x: 450, y: 355 };
  document.getElementById("battleOverlay").classList.add("hidden");
  updateCombatButtons();
  if (state.characterCreated) persistGame(true);
  gameShell.hidden = true;
  characterCreationScreen.hidden = true;
  homeScreen.hidden = false;
  updateHomeScreen();
}

function startNewCharacter(event) {
  event.preventDefault();
  const nameInput = document.getElementById("characterName");
  const heroName = nameInput.value.trim();
  if (!heroName) {
    nameInput.setCustomValidity("Enter a character name.");
    nameInput.reportValidity();
    return;
  }
  nameInput.setCustomValidity("");
  if (hasSavedGame && !document.getElementById("confirmReplaceSave").checked) {
    showToast("Confirm that you want to replace the saved adventure.");
    document.getElementById("confirmReplaceSave").focus();
    return;
  }

  const chosenClass = characterClasses.find(item => item.id === selectedClassId);
  if (!chosenClass) return;
  saveLoadError = "";
  state = createInitialState();
  state.heroName = heroName.slice(0, 18);
  state.heroClass = chosenClass.id;
  state.characterCreated = true;
  state.skills[chosenClass.skill] = true;
  if (chosenClass.id === "warden") {
    state.maxHealth += 10;
    state.health = state.maxHealth;
  } else if (chosenClass.id === "mooncaller") {
    state.maxMana += 4;
    state.mana = state.maxMana;
  }

  idleMode = false;
  encounterCooldown = 0;
  manaRegenElapsed = 0;
  lastAutoActionAt = 0;
  lastTime = 0;
  keys = {};
  activeMovementPointers.clear();
  playerMoving = false;
  player = { x: 450, y: 355 };
  configureStageEnemies();
  switchGameTab("world");
  homeScreen.hidden = true;
  characterCreationScreen.hidden = true;
  gameShell.hidden = false;
  addLog(`${state.heroName} the ${chosenClass.name} began the adventure.`);
  updateUI();
  persistGame(true);
}

function scheduleAutosave() {
  if (!state.characterCreated) return;
  const status = document.getElementById("saveStatus");
  status.textContent = "SAVING…";
  status.classList.remove("is-error");
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(() => persistGame(true), 700);
}

function persistGame(automatic) {
  if (!state.characterCreated) return false;
  try {
    const saveData = { ...state, battle: null, defending: false };
    localStorage.setItem(saveKey, JSON.stringify(saveData));
    hasSavedGame = true;
    saveLoadError = "";
    const status = document.getElementById("saveStatus");
    status.textContent = "SAVED";
    status.classList.remove("is-error");
    updateHomeScreen();
    if (!automatic) {
      showToast("Game saved");
      addLog("Progress saved.");
    }
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    saveLoadError = `Save failed: ${message}`;
    const status = document.getElementById("saveStatus");
    status.textContent = "SAVE FAILED";
    status.classList.add("is-error");
    updateHomeScreen();
    showToast(automatic ? "Auto-save failed" : "Save failed");
    addLog(`Save failed: ${message}`);
    return false;
  }
}

function saveGame() {
  persistGame(false);
}

function normalizeSavedWeapon(weapon) {
  if (!weapon || typeof weapon !== "object" || typeof weapon.id !== "string" ||
      typeof weapon.name !== "string") return null;
  const rarity = lootRarities.some(item => item.id === weapon.rarity) ? weapon.rarity : "common";
  const perks = Array.isArray(weapon.perks) ? weapon.perks.flatMap(savedPerk => {
    const perk = weaponPerks.find(item => item.id === savedPerk?.id);
    return perk ? [{ ...perk }] : [];
  }) : [];
  return {
    type: "weapon",
    id: weapon.id.slice(0, 100),
    name: weapon.name.slice(0, 60),
    icon: typeof weapon.icon === "string" ? weapon.icon.slice(0, 8) : "⚔",
    rarity,
    damage: Number.isFinite(weapon.damage) ? Math.max(0, Math.min(100, weapon.damage)) : 0,
    stage: Number.isInteger(weapon.stage) ? Math.max(1, Math.min(Number.MAX_SAFE_INTEGER, weapon.stage)) : 1,
    perks
  };
}

function normalizeSavedArmor(armor) {
  if (!armor || typeof armor !== "object" || typeof armor.id !== "string" ||
      typeof armor.name !== "string") return null;
  const rarity = lootRarities.some(item => item.id === armor.rarity) ? armor.rarity : "common";
  return {
    type: "armor",
    id: armor.id.slice(0, 100),
    name: armor.name.slice(0, 60),
    icon: typeof armor.icon === "string" ? armor.icon.slice(0, 8) : "◈",
    rarity,
    defense: Number.isFinite(armor.defense) ? Math.max(0, Math.min(100, armor.defense)) : 0,
    stage: Number.isInteger(armor.stage) ? Math.max(1, Math.min(Number.MAX_SAFE_INTEGER, armor.stage)) : 1
  };
}

function loadGame() {
  let saved;
  try {
    const stored = localStorage.getItem(saveKey);
    if (!stored) return;
    saved = JSON.parse(stored);
  } catch (error) {
    saveLoadError = `Saved adventure could not be read: ${error instanceof Error ? error.message : String(error)}`;
    return;
  }
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
    saveLoadError = "Saved adventure data is invalid.";
    return;
  }

  hasSavedGame = true;
  Object.assign(state, saved);
  state.heroName = typeof saved.heroName === "string" && saved.heroName.trim() ?
    saved.heroName.trim().slice(0, 18) : "Wayfarer";
  state.heroClass = characterClasses.some(item => item.id === saved.heroClass) ? saved.heroClass : "wayfarer";
  state.characterCreated = saved.characterCreated ?? true;
  state.endlessMode = Boolean(saved.endlessMode);
  state.battle = null;
  state.defending = false;
  state.maxPotions = Number.isInteger(saved.maxPotions) ?
    Math.max(3, Math.min(20, saved.maxPotions)) : 3;
  state.maxPotions = Math.max(state.maxPotions, state.potions);
  state.skillPoints ??= 0;
  state.upgrades = { ...createInitialState().upgrades, ...(saved.upgrades || {}) };
  for (const type of Object.keys(upgradeLimits)) {
    const rank = state.upgrades[type];
    state.upgrades[type] = Number.isInteger(rank) ?
      Math.max(0, Math.min(upgradeLimits[type], rank)) : 0;
  }
  state.skills = { ...createInitialState().skills, ...(saved.skills || {}) };
  const savedQuestProgress = saved.questProgress && typeof saved.questProgress === "object" &&
    !Array.isArray(saved.questProgress) ? saved.questProgress : null;
  const legacyKillProgress = Number.isInteger(saved.kills) ? Math.max(0, saved.kills) : 0;
  state.questProgress = Object.fromEntries(questProgressKeys.map(key => {
    const savedValue = savedQuestProgress?.[key];
    const legacyValue = key === "kills" ? legacyKillProgress : 0;
    const value = Number.isInteger(savedValue) ? savedValue : legacyValue;
    const eventLimit = Math.max(...questDefinitions
      .filter(quest => quest.event === key)
      .map(quest => quest.target));
    return [key, Math.max(0, Math.min(eventLimit, value))];
  }));
  const validQuestIds = new Set(questDefinitions.map(quest => quest.id));
  state.completedQuests = Array.isArray(saved.completedQuests)
    ? [...new Set(saved.completedQuests.filter(id => validQuestIds.has(id)))]
    : [];
  if (saved.questDone && !state.completedQuests.includes("whispers")) {
    state.completedQuests.push("whispers");
  }
  for (const quest of questDefinitions) {
    if (state.questProgress[quest.event] >= quest.target &&
        !state.completedQuests.includes(quest.id)) {
      completeQuest(quest);
    }
  }
  state.questDone = state.completedQuests.includes("whispers");
  if (Array.isArray(saved.weapons)) {
    const seenWeaponIds = new Set();
    state.weapons = saved.weapons.map(normalizeSavedWeapon).filter(weapon => {
      if (!weapon || seenWeaponIds.has(weapon.id)) return false;
      seenWeaponIds.add(weapon.id);
      return true;
    });
  } else {
    state.weapons = createInitialState().weapons;
    if (Array.isArray(state.inventory)) {
      state.inventory = state.inventory.filter(item => item.name !== "Iron Sword");
    }
  }
  if (!state.weapons.length) state.weapons = createInitialState().weapons;
  state.equippedWeaponId = state.weapons.some(weapon => weapon.id === saved.equippedWeaponId) ?
    saved.equippedWeaponId : state.weapons[0].id;
  if (Array.isArray(saved.armors)) {
    const seenArmorIds = new Set();
    state.armors = saved.armors.map(normalizeSavedArmor).filter(armor => {
      if (!armor || seenArmorIds.has(armor.id)) return false;
      seenArmorIds.add(armor.id);
      return true;
    });
  } else {
    state.armors = createInitialState().armors;
  }
  if (!state.armors.length) state.armors = createInitialState().armors;
  state.equippedArmorId = state.armors.some(armor => armor.id === saved.equippedArmorId) ?
    saved.equippedArmorId : state.armors[0].id;
  state.autoStage = saved.autoStage ?? true;
  const isLegacyCampaign = (saved.campaignVersion ?? 1) < 2;
  const passedOldFinale = isLegacyCampaign &&
    (Boolean(saved.campaignComplete) || (saved.stage === 5 && saved.bossReady));
  state.campaignVersion = 2;
  state.campaignComplete = Boolean(saved.campaignComplete) && !passedOldFinale;
  if (passedOldFinale) {
    state.stage = 6;
    state.stageKills = 0;
    state.bossReady = false;
    state.stageReady = false;
  } else if (!Number.isInteger(saved.stage) || !Number.isInteger(saved.stageKills)) {
    state.stage = Math.max(1, Math.floor(state.kills / 10) + 1);
    if (!state.endlessMode) state.stage = Math.min(campaignStages.length, state.stage);
    state.stageKills = Math.min(10, state.kills - (state.stage - 1) * 10);
    state.bossReady = state.endlessMode
      ? state.stage % 5 === 0 && state.stageKills >= 10
      : state.stage === campaignStages.length && state.stageKills >= 10;
    state.stageReady = (state.endlessMode || state.stage < campaignStages.length) &&
      state.stageKills >= 10 && !state.autoStage;
  } else {
    state.stage = Math.max(1, Math.min(state.endlessMode ? Number.MAX_SAFE_INTEGER : campaignStages.length, saved.stage));
    state.stageKills = Math.min(10, Math.max(0, saved.stageKills));
    state.bossReady = Boolean(saved.bossReady) || (!state.endlessMode && saved.stage > campaignStages.length) ||
      (state.endlessMode ? state.stage % 5 === 0 : state.stage === campaignStages.length) &&
      state.stageKills >= 10;
    state.stageReady = Boolean(saved.stageReady) && (state.endlessMode || state.stage < campaignStages.length) &&
      !state.bossReady;
  }
  if (state.campaignComplete) {
    state.stage = campaignStages.length;
    state.stageKills = 10;
    state.stageReady = false;
    state.bossReady = false;
  }
  processLevelUps();
}

function loop(time) {
  if (!gameShell.hidden && homeScreen.hidden && characterCreationScreen.hidden && activeGameTab === "world") {
    const deltaTime = lastTime ? Math.min((time - lastTime) / 1000, .05) : 0;
    if (encounterCooldown > 0) encounterCooldown = Math.max(0, encounterCooldown - deltaTime);
    updateEnemyRespawns();
    if (!state.battle) {
      updatePlayer(deltaTime);
    } else if (idleMode && time - lastAutoActionAt >= 800) {
      lastAutoActionAt = time;
      performAction(chooseAutoAction());
    }
    if (state.mana < state.maxMana) {
      manaRegenElapsed += deltaTime;
      const baseRegenInterval = state.skills.arcaneFlow ? 2 : 3;
      const regenInterval = Math.max(.8, baseRegenInterval - state.upgrades.manaRegen * .35);
      if (manaRegenElapsed >= regenInterval) {
        state.mana = Math.min(state.maxMana, state.mana + Math.floor(manaRegenElapsed / regenInterval));
        manaRegenElapsed %= regenInterval;
        updateManaUI();
        updateCombatButtons();
      }
    } else {
      manaRegenElapsed = 0;
    }
    drawWorld(time);
  }
  lastTime = time;
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", event => {
  if (event.target instanceof HTMLElement &&
      event.target.closest("input, textarea, select, [contenteditable='true']")) return;
  keys[event.key.toLowerCase()] = true;
  if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"," "].includes(event.key)) event.preventDefault();
});
window.addEventListener("keyup", event => keys[event.key.toLowerCase()] = false);
function releaseMovementPointer(event) {
  const direction = activeMovementPointers.get(event.pointerId);
  if (!direction) return;
  activeMovementPointers.delete(event.pointerId);
  if (![...activeMovementPointers.values()].includes(direction)) {
    keys[direction] = false;
    document.querySelector(`[data-move="${direction}"]`)?.classList.remove("pressed");
  }
}

document.querySelectorAll("#touchControls [data-move]").forEach(button => {
  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    const direction = button.dataset.move;
    activeMovementPointers.set(event.pointerId, direction);
    keys[direction] = true;
    button.classList.add("pressed");
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener("pointerup", releaseMovementPointer);
  button.addEventListener("pointercancel", releaseMovementPointer);
  button.addEventListener("lostpointercapture", releaseMovementPointer);
});
window.addEventListener("blur", () => {
  keys = {};
  activeMovementPointers.clear();
  document.querySelectorAll("#touchControls .pressed").forEach(button => button.classList.remove("pressed"));
});
window.addEventListener("keydown", event => {
  if (event.key === "Escape" && activeGameTab === "skills") closeSkillTree();
  if (event.key === "Escape" && !document.getElementById("campaignVictoryModal").hidden) {
    document.getElementById("campaignVictoryModal").hidden = true;
  }
});

document.querySelectorAll("[data-action]").forEach(button => {
  button.addEventListener("click", () => performAction(button.dataset.action));
});
document.getElementById("upgradeList").addEventListener("click", event => {
  const button = event.target instanceof Element ? event.target.closest("[data-upgrade]") : null;
  if (button) purchaseUpgrade(button.dataset.upgrade);
});
document.getElementById("weaponInventory").addEventListener("click", event => {
  const button = event.target instanceof Element ? event.target.closest("[data-equip-weapon]") : null;
  if (button) equipWeapon(button.dataset.equipWeapon);
});
document.getElementById("armorInventory").addEventListener("click", event => {
  const button = event.target instanceof Element ? event.target.closest("[data-equip-armor]") : null;
  if (button) equipArmor(button.dataset.equipArmor);
});
document.getElementById("newAdventureButton").addEventListener("click", openCharacterCreation);
document.getElementById("continueButton").addEventListener("click", continueGame);
document.getElementById("backToHomeButton").addEventListener("click", () => {
  characterCreationScreen.hidden = true;
  homeScreen.hidden = false;
  updateHomeScreen();
});
document.getElementById("cancelCreationButton").addEventListener("click", () => {
  characterCreationScreen.hidden = true;
  homeScreen.hidden = false;
  updateHomeScreen();
});
document.getElementById("characterCreationForm").addEventListener("submit", startNewCharacter);
document.getElementById("characterName").addEventListener("input", event => {
  event.currentTarget.setCustomValidity("");
});
document.querySelectorAll(".class-choice").forEach(button => {
  button.addEventListener("click", () => selectCharacterClass(button.dataset.class));
});
document.getElementById("homeButton").addEventListener("click", returnToHome);
document.getElementById("saveButton").addEventListener("click", saveGame);
document.getElementById("idleButton").addEventListener("click", toggleIdleMode);
document.getElementById("autoStageButton").addEventListener("click", toggleAutoStage);
document.getElementById("nextStageButton").addEventListener("click", advanceStage);
document.getElementById("dismissVictory").addEventListener("click", () => {
  document.getElementById("campaignVictoryModal").hidden = true;
});
document.getElementById("continueEndlessButton").addEventListener("click", continueInEndlessMode);
document.getElementById("skillTreeButton").addEventListener("click", openSkillTree);
document.getElementById("closeSkillTree").addEventListener("click", closeSkillTree);
document.querySelectorAll("[data-game-tab]").forEach(button => {
  button.addEventListener("click", () => switchGameTab(button.dataset.gameTab));
  button.addEventListener("keydown", handleGameTabKeydown);
});
document.getElementById("soundButton").addEventListener("click", event => {
  soundEnabled = !soundEnabled;
  event.currentTarget.textContent = soundEnabled ? "♪" : "×";
  showToast(soundEnabled ? "Sound enabled" : "Sound muted");
});

window.setInterval(() => persistGame(true), 15000);
window.addEventListener("pagehide", () => {
  clearTimeout(autoSaveTimer);
  persistGame(true);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) persistGame(true);
});

loadGame();
configureStageEnemies();
updateUI();
updateHomeScreen();
gameShell.hidden = true;
homeScreen.hidden = false;
characterCreationScreen.hidden = true;
if (state.campaignComplete) {
  document.getElementById("campaignVictoryModal").hidden = false;
  document.getElementById("campaignVictoryTitle").textContent =
    `${getStageDefinition().boss.toUpperCase()} HAS FALLEN`;
  document.querySelector(".campaign-victory-card > p").textContent =
    `You conquered all ${campaignStages.length} regions and ended the shadow curse.`;
}
requestAnimationFrame(loop);
