import { UPGRADE_CARDS } from './cards';
import { ALL_FICHAS } from './fichas';
import {
  loadCoins,
  loadPermanentUpgrades,
  PERMANENT_UPGRADES,
  PermanentUpgradeLevels,
} from './shop';
import { CardIconKey } from './types';

export type AchievementId =
  | 'first_run'
  | 'shooting_star'
  | 'first_boss'
  | 'wave_50'
  | 'wave_100'
  | 'all_cards'
  | 'all_fichas'
  | 'shop_first'
  | 'shop_all'
  | 'coins_5000'
  | 'coins_10000';

export interface AchievementProgressState {
  unlocked: Record<string, boolean>;
  collectedCardIds: string[];
  collectedFichaIds: string[];
  gamesCompleted: number;
  shootingStarsCollected: number;
  bossesDefeatedCount: number;
  maxWaveReached: number;
  maxCoinsHeld: number;
}

export interface AchievementDef {
  id: AchievementId;
  name: string;
  description: string;
  icon: CardIconKey;
  getProgress: (
    state: AchievementProgressState,
    coins: number,
    upgrades: PermanentUpgradeLevels
  ) => { current: number; target: number } | null;
  checkUnlocked: (
    state: AchievementProgressState,
    coins: number,
    upgrades: PermanentUpgradeLevels
  ) => boolean;
}

const VALID_CARD_IDS = new Set(UPGRADE_CARDS.map((c) => c.id));
const VALID_FICHA_IDS = new Set(ALL_FICHAS.map((f) => f.cardId));
const TOTAL_CARDS_COUNT = UPGRADE_CARDS.length;
const TOTAL_FICHAS_COUNT = ALL_FICHAS.length;
const TOTAL_SHOP_LEVELS = PERMANENT_UPGRADES.reduce(
  (sum, u) => sum + u.maxLevel,
  0
);

function countShopLevels(upgrades: PermanentUpgradeLevels): number {
  return PERMANENT_UPGRADES.reduce(
    (sum, u) => sum + Math.min(u.maxLevel, upgrades[u.id] || 0),
    0
  );
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_run',
    name: 'Aterrissagem Forçada',
    description: 'Termine sua primeira partida.',
    icon: 'shield-plus',
    getProgress: () => null,
    checkUnlocked: (state) => state.gamesCompleted >= 1,
  },
  {
    id: 'shooting_star',
    name: 'Desejo na Base do Laser',
    description: 'Pegue uma estrela cadente.',
    icon: 'sparkles',
    getProgress: () => null,
    checkUnlocked: (state) => state.shootingStarsCollected >= 1,
  },
  {
    id: 'first_boss',
    name: 'Pedra Grande Também Cai',
    description: 'Derrote seu primeiro chefe.',
    icon: 'swords',
    getProgress: () => null,
    checkUnlocked: (state) => state.bossesDefeatedCount >= 1,
  },
  {
    id: 'wave_50',
    name: 'Meio Século de Pedrada',
    description: 'Chegue até a onda 50.',
    icon: 'flame',
    getProgress: (state) => ({
      current: Math.min(50, state.maxWaveReached),
      target: 50,
    }),
    checkUnlocked: (state) => state.maxWaveReached >= 50,
  },
  {
    id: 'wave_100',
    name: 'Alô, NASA? Já Pode Parar!',
    description: 'Chegue até a onda 100.',
    icon: 'crown',
    getProgress: (state) => ({
      current: Math.min(100, state.maxWaveReached),
      target: 100,
    }),
    checkUnlocked: (state) => state.maxWaveReached >= 100,
  },
  {
    id: 'all_cards',
    name: 'Viciado em Papelão Cósmico',
    description: 'Pegue todas as cartas possíveis ao longo das suas partidas.',
    icon: 'layers',
    getProgress: (state) => ({
      current: Math.min(TOTAL_CARDS_COUNT, state.collectedCardIds.length),
      target: TOTAL_CARDS_COUNT,
    }),
    checkUnlocked: (state) => state.collectedCardIds.length >= TOTAL_CARDS_COUNT,
  },
  {
    id: 'all_fichas',
    name: 'Senhor das Fichinhas',
    description: 'Pegue todas as fichas possíveis ao longo das suas partidas.',
    icon: 'award',
    getProgress: (state) => ({
      current: Math.min(TOTAL_FICHAS_COUNT, state.collectedFichaIds.length),
      target: TOTAL_FICHAS_COUNT,
    }),
    checkUnlocked: (state) =>
      state.collectedFichaIds.length >= TOTAL_FICHAS_COUNT,
  },
  {
    id: 'shop_first',
    name: 'Cliente VIP da Órbita',
    description: 'Compre algo na loja.',
    icon: 'rocket',
    getProgress: () => null,
    checkUnlocked: (_state, _coins, upgrades) => countShopLevels(upgrades) >= 1,
  },
  {
    id: 'shop_all',
    name: 'Acabou o Estoque, Chefia!',
    description: 'Compre todas as melhorias da loja até o nível máximo.',
    icon: 'zap',
    getProgress: (_state, _coins, upgrades) => ({
      current: countShopLevels(upgrades),
      target: TOTAL_SHOP_LEVELS,
    }),
    checkUnlocked: (_state, _coins, upgrades) =>
      countShopLevels(upgrades) >= TOTAL_SHOP_LEVELS,
  },
  {
    id: 'coins_5000',
    name: 'Cofrinho de Pó Estelar',
    description: 'Acumule 5.000 moedas no seu saldo.',
    icon: 'coins',
    getProgress: (state, coins) => ({
      current: Math.min(5000, Math.max(coins, state.maxCoinsHeld)),
      target: 5000,
    }),
    checkUnlocked: (state, coins) => Math.max(coins, state.maxCoinsHeld) >= 5000,
  },
  {
    id: 'coins_10000',
    name: 'Tio Patinhas da Galáxia',
    description: 'Acumule 10.000 moedas no seu saldo.',
    icon: 'coins',
    getProgress: (state, coins) => ({
      current: Math.min(10000, Math.max(coins, state.maxCoinsHeld)),
      target: 10000,
    }),
    checkUnlocked: (state, coins) =>
      Math.max(coins, state.maxCoinsHeld) >= 10000,
  },
];

export const ACHIEVEMENT_BY_ID: Record<string, AchievementDef> =
  Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

const ACHIEVEMENTS_STORAGE_KEY = 'antonio_achievements';

export function createDefaultAchievementState(): AchievementProgressState {
  return {
    unlocked: {},
    collectedCardIds: [],
    collectedFichaIds: [],
    gamesCompleted: 0,
    shootingStarsCollected: 0,
    bossesDefeatedCount: 0,
    maxWaveReached: 0,
    maxCoinsHeld: 0,
  };
}

export function sanitizeAchievementState(
  raw: unknown
): AchievementProgressState {
  const base = createDefaultAchievementState();
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return base;
  }
  const obj = raw as Record<string, unknown>;

  const unlocked: Record<string, boolean> = {};
  if (
    typeof obj.unlocked === 'object' &&
    obj.unlocked !== null &&
    !Array.isArray(obj.unlocked)
  ) {
    for (const def of ACHIEVEMENTS) {
      if ((obj.unlocked as Record<string, unknown>)[def.id] === true) {
        unlocked[def.id] = true;
      }
    }
  }

  const cardSet = new Set<string>();
  if (Array.isArray(obj.collectedCardIds)) {
    for (const id of obj.collectedCardIds) {
      if (typeof id === 'string' && VALID_CARD_IDS.has(id)) {
        cardSet.add(id);
      }
    }
  }

  const fichaSet = new Set<string>();
  if (Array.isArray(obj.collectedFichaIds)) {
    for (const id of obj.collectedFichaIds) {
      if (typeof id === 'string' && VALID_FICHA_IDS.has(id)) {
        fichaSet.add(id);
      }
    }
  }

  const toNonNegInt = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  };

  return {
    unlocked,
    collectedCardIds: Array.from(cardSet),
    collectedFichaIds: Array.from(fichaSet),
    gamesCompleted: toNonNegInt(obj.gamesCompleted),
    shootingStarsCollected: toNonNegInt(obj.shootingStarsCollected),
    bossesDefeatedCount: toNonNegInt(obj.bossesDefeatedCount),
    maxWaveReached: toNonNegInt(obj.maxWaveReached),
    maxCoinsHeld: toNonNegInt(obj.maxCoinsHeld),
  };
}

export function loadAchievementState(): AchievementProgressState {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return createDefaultAchievementState();
    return sanitizeAchievementState(JSON.parse(raw));
  } catch {
    return createDefaultAchievementState();
  }
}

export function saveAchievementState(state: AchievementProgressState): void {
  localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(state));
}

export function clearAchievementState(): void {
  localStorage.removeItem(ACHIEVEMENTS_STORAGE_KEY);
}

function evaluateAndPersist(
  mutator: (state: AchievementProgressState) => void,
  coinsOverride?: number,
  upgradesOverride?: PermanentUpgradeLevels
): AchievementDef[] {
  const state = loadAchievementState();
  const coins = coinsOverride ?? loadCoins();
  const upgrades = upgradesOverride ?? loadPermanentUpgrades();

  state.maxCoinsHeld = Math.max(state.maxCoinsHeld, coins);
  const bestWaveSaved =
    Number(localStorage.getItem('antonio_best_wave') || '0') || 0;
  if (bestWaveSaved > state.maxWaveReached) {
    state.maxWaveReached = bestWaveSaved;
  }

  mutator(state);

  const newlyUnlocked: AchievementDef[] = [];
  for (const def of ACHIEVEMENTS) {
    if (!state.unlocked[def.id] && def.checkUnlocked(state, coins, upgrades)) {
      state.unlocked[def.id] = true;
      newlyUnlocked.push(def);
    }
  }

  saveAchievementState(state);
  return newlyUnlocked;
}

export function syncAchievementsFromSave(
  coins?: number,
  upgrades?: PermanentUpgradeLevels
): AchievementDef[] {
  return evaluateAndPersist(() => {}, coins, upgrades);
}

export function recordAchievementCard(cardId: string): AchievementDef[] {
  if (!VALID_CARD_IDS.has(cardId)) return [];
  return evaluateAndPersist((state) => {
    if (!state.collectedCardIds.includes(cardId)) {
      state.collectedCardIds.push(cardId);
    }
  });
}

export function recordAchievementFicha(cardId: string): AchievementDef[] {
  if (!VALID_FICHA_IDS.has(cardId)) return [];
  return evaluateAndPersist((state) => {
    if (!state.collectedFichaIds.includes(cardId)) {
      state.collectedFichaIds.push(cardId);
    }
  });
}

export function recordAchievementShootingStar(): AchievementDef[] {
  return evaluateAndPersist((state) => {
    state.shootingStarsCollected += 1;
  });
}

export function recordAchievementBossDefeated(): AchievementDef[] {
  return evaluateAndPersist((state) => {
    state.bossesDefeatedCount += 1;
  });
}

export function recordAchievementWave(wave: number): AchievementDef[] {
  return evaluateAndPersist((state) => {
    if (wave > state.maxWaveReached) {
      state.maxWaveReached = wave;
    }
  });
}

export function recordAchievementRunCompleted(
  totalCoinsAfterRun: number
): AchievementDef[] {
  return evaluateAndPersist((state) => {
    state.gamesCompleted += 1;
    state.maxCoinsHeld = Math.max(state.maxCoinsHeld, totalCoinsAfterRun);
  }, totalCoinsAfterRun);
}

export function recordAchievementCoins(coins: number): AchievementDef[] {
  return evaluateAndPersist((state) => {
    state.maxCoinsHeld = Math.max(state.maxCoinsHeld, coins);
  }, coins);
}

export function recordAchievementShopPurchase(
  upgrades: PermanentUpgradeLevels,
  remainingCoins: number
): AchievementDef[] {
  return evaluateAndPersist(() => {}, remainingCoins, upgrades);
}
