import { CardIconKey, PlayerState, PlayerStats } from './types';

export type PermanentUpgradeLevels = Record<string, number>;
export type PermanentUpgradeCategory = 'comum' | 'rara';

export interface PermanentUpgradeDef {
  id: string;
  name: string;
  category: PermanentUpgradeCategory;
  effectLabel: string;
  icon: CardIconKey;
  maxLevel: 5;
  costs: [number, number, number, number, number];
  levelValues: [string, string, string, string, string];
  applyLevel: (level: number, stats: PlayerStats, player: PlayerState) => void;
}

export const PERMANENT_UPGRADES: PermanentUpgradeDef[] = [
  // ================= COMUNS =================
  {
    id: 'perm_fire_rate',
    name: 'Gatilho Relâmpago',
    category: 'comum',
    effectLabel: 'Aumenta a cadência de tiro inicial.',
    icon: 'zap',
    maxLevel: 5,
    costs: [40, 95, 190, 340, 560],
    levelValues: [
      '+6% cadência',
      '+12% cadência',
      '+18% cadência',
      '+24% cadência',
      '+30% cadência',
    ],
    applyLevel: (level, stats) => {
      stats.fireRateMultiplier = Number(
        (stats.fireRateMultiplier + level * 0.06).toFixed(2)
      );
    },
  },
  {
    id: 'perm_move_speed',
    name: 'Botas Propulsoras',
    category: 'comum',
    effectLabel: 'Aumenta a velocidade de movimento inicial.',
    icon: 'wind',
    maxLevel: 5,
    costs: [35, 80, 165, 295, 490],
    levelValues: [
      '+10% velocidade',
      '+20% velocidade',
      '+30% velocidade',
      '+40% velocidade',
      '+50% velocidade',
    ],
    applyLevel: (level, stats) => {
      stats.moveSpeedMultiplier = Number(
        (stats.moveSpeedMultiplier + level * 0.1).toFixed(2)
      );
    },
  },
  {
    id: 'perm_proj_speed',
    name: 'Feixe Acelerado',
    category: 'comum',
    effectLabel: 'Aumenta a velocidade inicial dos projéteis.',
    icon: 'rocket',
    maxLevel: 5,
    costs: [35, 80, 165, 295, 490],
    levelValues: [
      '+15% velocidade',
      '+30% velocidade',
      '+45% velocidade',
      '+60% velocidade',
      '+75% velocidade',
    ],
    applyLevel: (level, stats) => {
      stats.projectileSpeedMultiplier = Number(
        (stats.projectileSpeedMultiplier + level * 0.15).toFixed(2)
      );
    },
  },
  {
    id: 'perm_damage',
    name: 'Núcleo Sobrecarregado',
    category: 'comum',
    effectLabel: 'Aumenta o ataque inicial da arma laser.',
    icon: 'crosshair',
    maxLevel: 5,
    costs: [65, 150, 300, 540, 880],
    levelValues: [
      '+1 de dano',
      '+2 de dano',
      '+3 de dano',
      '+4 de dano',
      '+5 de dano',
    ],
    applyLevel: (level, stats) => {
      stats.damage += level;
    },
  },
  {
    id: 'perm_max_hp',
    name: 'Blindagem Estelar',
    category: 'comum',
    effectLabel: 'Aumenta a vida máxima inicial de Antonio e da base.',
    icon: 'shield-plus',
    maxLevel: 5,
    costs: [45, 105, 210, 380, 620],
    levelValues: [
      '+15 HP máximo',
      '+30 HP máximo',
      '+45 HP máximo',
      '+60 HP máximo',
      '+75 HP máximo',
    ],
    applyLevel: (level, stats, player) => {
      const bonus = level * 15;
      stats.maxHp += bonus;
      player.hp += bonus;
    },
  },
  {
    id: 'perm_jump_height',
    name: 'Molas Gravitacionais',
    category: 'comum',
    effectLabel: 'Aumenta a altura inicial do pulo.',
    icon: 'arrow-up',
    maxLevel: 5,
    costs: [30, 70, 145, 260, 430],
    levelValues: [
      '+10% pulo',
      '+20% pulo',
      '+30% pulo',
      '+40% pulo',
      '+50% pulo',
    ],
    applyLevel: (level, stats) => {
      stats.jumpHeightMultiplier = Number(
        (stats.jumpHeightMultiplier + level * 0.1).toFixed(2)
      );
    },
  },
  {
    id: 'perm_xp_gain',
    name: 'Coletor Cósmico',
    category: 'comum',
    effectLabel: 'Aumenta permanentemente todo XP ganho.',
    icon: 'trending-up',
    maxLevel: 5,
    costs: [50, 115, 230, 415, 680],
    levelValues: [
      '+10% de XP',
      '+20% de XP',
      '+30% de XP',
      '+40% de XP',
      '+50% de XP',
    ],
    applyLevel: (level, stats) => {
      stats.xpMultiplier = Number((stats.xpMultiplier + level * 0.1).toFixed(2));
    },
  },
  {
    id: 'perm_rare_chance',
    name: 'Radar de Raridades',
    category: 'comum',
    effectLabel: 'Aumenta a chance de cartas raras aparecerem.',
    icon: 'compass',
    maxLevel: 5,
    costs: [55, 130, 260, 465, 760],
    levelValues: [
      '+4% chance rara',
      '+8% chance rara',
      '+12% chance rara',
      '+16% chance rara',
      '+20% chance rara',
    ],
    applyLevel: (level, stats) => {
      stats.rareChanceBonus = Number(
        (stats.rareChanceBonus + level * 0.04).toFixed(2)
      );
    },
  },
  {
    id: 'perm_proj_size',
    name: 'Feixe Expandido',
    category: 'comum',
    effectLabel: 'Aumenta o tamanho inicial dos projéteis aliados.',
    icon: 'maximize-2',
    maxLevel: 5,
    costs: [45, 105, 210, 380, 620],
    levelValues: [
      '+10% tamanho',
      '+20% tamanho',
      '+30% tamanho',
      '+40% tamanho',
      '+50% tamanho',
    ],
    applyLevel: (level, stats) => {
      stats.projectileSizeMultiplier = Number(
        (stats.projectileSizeMultiplier + level * 0.1).toFixed(2)
      );
    },
  },

  // ================= RARAS =================
  {
    id: 'perm_pierce',
    name: 'Laser Perfurante',
    category: 'rara',
    effectLabel: 'Permite que seus lasers iniciais atravessem meteoros.',
    icon: 'move-up',
    maxLevel: 5,
    costs: [140, 320, 620, 1080, 1750],
    levelValues: [
      '+1 perfuração',
      '+2 perfurações',
      '+3 perfurações',
      '+4 perfurações',
      '+5 perfurações',
    ],
    applyLevel: (level, stats) => {
      stats.pierce += level;
    },
  },
  {
    id: 'perm_crit_chance',
    name: 'Mira Cirúrgica',
    category: 'rara',
    effectLabel: 'Concede chance inicial de causar acertos críticos.',
    icon: 'target',
    maxLevel: 5,
    costs: [120, 270, 520, 920, 1480],
    levelValues: [
      '+5% chance crítica',
      '+10% chance crítica',
      '+15% chance crítica',
      '+20% chance crítica',
      '+25% chance crítica',
    ],
    applyLevel: (level, stats) => {
      stats.critChance = Number(
        Math.min(1, stats.critChance + level * 0.05).toFixed(2)
      );
    },
  },
  {
    id: 'perm_crit_damage',
    name: 'Fusão Letal',
    category: 'rara',
    effectLabel: 'Aumenta o bônus inicial de dano dos acertos críticos.',
    icon: 'swords',
    maxLevel: 5,
    costs: [110, 250, 490, 860, 1380],
    levelValues: [
      '+10% dano crítico',
      '+20% dano crítico',
      '+30% dano crítico',
      '+40% dano crítico',
      '+50% dano crítico',
    ],
    applyLevel: (level, stats) => {
      stats.critBonusDamage = Number(
        (stats.critBonusDamage + level * 0.1).toFixed(2)
      );
    },
  },
  {
    id: 'perm_shrapnel',
    name: 'Estilhaço Estelar',
    category: 'rara',
    effectLabel: 'Dispara estilhaços azuis ao destruir cada meteoro.',
    icon: 'bomb',
    maxLevel: 5,
    costs: [130, 290, 560, 980, 1580],
    levelValues: [
      '+2 estilhaços',
      '+4 estilhaços',
      '+6 estilhaços',
      '+8 estilhaços',
      '+10 estilhaços',
    ],
    applyLevel: (level, stats) => {
      stats.shrapnelCount += level * 2;
    },
  },
  {
    id: 'perm_air_jumps',
    name: 'Propulsor Aéreo',
    category: 'rara',
    effectLabel: 'Concede pulos extras no ar desde o início da partida.',
    icon: 'chevrons-up',
    maxLevel: 5,
    costs: [125, 280, 540, 950, 1520],
    levelValues: [
      '+1 pulo no ar',
      '+2 pulos no ar',
      '+3 pulos no ar',
      '+4 pulos no ar',
      '+5 pulos no ar',
    ],
    applyLevel: (level, stats) => {
      stats.extraAirJumps += level;
    },
  },
  {
    id: 'perm_epic_chance',
    name: 'Sintonia Épica',
    category: 'rara',
    effectLabel: 'Aumenta permanentemente a chance de cartas épicas.',
    icon: 'crown',
    maxLevel: 5,
    costs: [135, 300, 580, 1020, 1640],
    levelValues: [
      '+3% chance épica',
      '+6% chance épica',
      '+9% chance épica',
      '+12% chance épica',
      '+15% chance épica',
    ],
    applyLevel: (level, stats) => {
      stats.epicChanceBonus = Number(
        Math.min(0.45, stats.epicChanceBonus + level * 0.03).toFixed(2)
      );
    },
  },
];

const COINS_STORAGE_KEY = 'antonio_coins';
const UPGRADES_STORAGE_KEY = 'antonio_perm_upgrades';

export function loadCoins(): number {
  const raw = localStorage.getItem(COINS_STORAGE_KEY);
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
}

export function saveCoins(coins: number): void {
  localStorage.setItem(COINS_STORAGE_KEY, String(Math.max(0, Math.floor(coins))));
}

export function loadPermanentUpgrades(): PermanentUpgradeLevels {
  try {
    const raw = localStorage.getItem(UPGRADES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: PermanentUpgradeLevels = {};
    for (const def of PERMANENT_UPGRADES) {
      const val = Number(parsed[def.id]);
      if (Number.isFinite(val) && val > 0) {
        clean[def.id] = Math.min(def.maxLevel, Math.floor(val));
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function savePermanentUpgrades(levels: PermanentUpgradeLevels): void {
  localStorage.setItem(UPGRADES_STORAGE_KEY, JSON.stringify(levels));
}

export function applyPermanentUpgrades(
  levels: PermanentUpgradeLevels,
  stats: PlayerStats,
  player: PlayerState
): void {
  for (const def of PERMANENT_UPGRADES) {
    const lvl = levels[def.id] || 0;
    if (lvl > 0) {
      def.applyLevel(Math.min(def.maxLevel, lvl), stats, player);
    }
  }
}

export function calculateRunCoins(
  kills: number,
  wave: number,
  bossesDefeated: number
): number {
  return Math.max(
    5,
    Math.floor(kills * 1.4) + Math.max(0, wave - 1) * 8 + bossesDefeated * 45
  );
}
