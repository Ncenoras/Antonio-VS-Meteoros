import {
  AchievementProgressState,
  clearAchievementState,
  loadAchievementState,
  sanitizeAchievementState,
  saveAchievementState,
  syncAchievementsFromSave,
} from './achievements';
import {
  loadCoins,
  loadPermanentUpgrades,
  PERMANENT_UPGRADES,
  PermanentUpgradeLevels,
  saveCoins,
  savePermanentUpgrades,
} from './shop';

export interface GameSettings {
  masterVolume: number; // 0..1
  masterMuted: boolean;
  musicVolume: number; // 0..1 (Volume da música)
  musicMuted: boolean;
  sfxVolume: number; // 0..1 (Volume in game)
  sfxMuted: boolean;
  uiVolume: number; // 0..1 (Volume da UI)
  uiMuted: boolean;
  screenShake: boolean;
  maxFpsEnabled: boolean;
  maxFps: number; // 30..240
  showFps: boolean;
}

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.8,
  masterMuted: false,
  musicVolume: 0.7,
  musicMuted: false,
  sfxVolume: 0.85,
  sfxMuted: false,
  uiVolume: 0.85,
  uiMuted: false,
  screenShake: true,
  maxFpsEnabled: false,
  maxFps: 60,
  showFps: false,
};

const SETTINGS_STORAGE_KEY = 'antonio_settings';
const SAVE_APP_ID = 'antonio-vs-meteoros';
const SAVE_SALT = 'AVM_CORE_2026_SIG_v1';

function clamp01(val: unknown, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(1, num));
}

function clampFps(val: unknown, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(30, Math.min(240, Math.round(num)));
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return {
      masterVolume: clamp01(parsed.masterVolume, DEFAULT_SETTINGS.masterVolume),
      masterMuted:
        typeof parsed.masterMuted === 'boolean'
          ? parsed.masterMuted
          : DEFAULT_SETTINGS.masterMuted,
      musicVolume: clamp01(parsed.musicVolume, DEFAULT_SETTINGS.musicVolume),
      musicMuted:
        typeof parsed.musicMuted === 'boolean'
          ? parsed.musicMuted
          : DEFAULT_SETTINGS.musicMuted,
      sfxVolume: clamp01(parsed.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
      sfxMuted:
        typeof parsed.sfxMuted === 'boolean'
          ? parsed.sfxMuted
          : DEFAULT_SETTINGS.sfxMuted,
      uiVolume: clamp01(parsed.uiVolume, DEFAULT_SETTINGS.uiVolume),
      uiMuted:
        typeof parsed.uiMuted === 'boolean'
          ? parsed.uiMuted
          : DEFAULT_SETTINGS.uiMuted,
      screenShake:
        typeof parsed.screenShake === 'boolean'
          ? parsed.screenShake
          : DEFAULT_SETTINGS.screenShake,
      maxFpsEnabled:
        typeof parsed.maxFpsEnabled === 'boolean'
          ? parsed.maxFpsEnabled
          : DEFAULT_SETTINGS.maxFpsEnabled,
      maxFps: clampFps(parsed.maxFps, DEFAULT_SETTINGS.maxFps),
      showFps:
        typeof parsed.showFps === 'boolean'
          ? parsed.showFps
          : DEFAULT_SETTINGS.showFps,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings): void {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

interface SaveCoreData {
  appId: string;
  version: 1;
  exportedAt: string;
  coins: number;
  upgrades: PermanentUpgradeLevels;
  bestScore: number;
  bestWave: number;
  settings: GameSettings;
  achievements?: AchievementProgressState;
}

export interface ExportedSavePayload extends SaveCoreData {
  checksum: string;
}

function computeSaveChecksum(
  core: SaveCoreData,
  includeMusicInChecksum = true
): string {
  const sortedUpgrades: Record<string, number> = {};
  for (const key of Object.keys(core.upgrades).sort()) {
    sortedUpgrades[key] = core.upgrades[key];
  }
  const canonicalObj: Record<string, unknown> = {
    appId: core.appId,
    version: core.version,
    exportedAt: core.exportedAt,
    coins: core.coins,
    upgrades: sortedUpgrades,
    bestScore: core.bestScore,
    bestWave: core.bestWave,
    settings: {
      masterVolume: core.settings.masterVolume,
      masterMuted: core.settings.masterMuted,
      ...(includeMusicInChecksum
        ? {
            musicVolume: core.settings.musicVolume,
            musicMuted: core.settings.musicMuted,
          }
        : {}),
      sfxVolume: core.settings.sfxVolume,
      sfxMuted: core.settings.sfxMuted,
      uiVolume: core.settings.uiVolume,
      uiMuted: core.settings.uiMuted,
      screenShake: core.settings.screenShake,
      maxFpsEnabled: core.settings.maxFpsEnabled,
      maxFps: core.settings.maxFps,
      showFps: core.settings.showFps,
    },
  };
  if (core.achievements !== undefined) {
    canonicalObj.achievements = core.achievements;
  }
  const canonical = JSON.stringify(canonicalObj);

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const salted = `${SAVE_SALT}:${canonical}:${SAVE_SALT}`;
  for (let i = 0; i < salted.length; i++) {
    const c = salted.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0')
  );
}

export function exportSaveString(): string {
  const core: SaveCoreData = {
    appId: SAVE_APP_ID,
    version: 1,
    exportedAt: new Date().toISOString(),
    coins: loadCoins(),
    upgrades: loadPermanentUpgrades(),
    bestScore: Number(localStorage.getItem('antonio_best_score') || '0') || 0,
    bestWave: Number(localStorage.getItem('antonio_best_wave') || '0') || 0,
    settings: loadSettings(),
    achievements: loadAchievementState(),
  };

  const payload: ExportedSavePayload = {
    ...core,
    checksum: computeSaveChecksum(core),
  };
  return JSON.stringify(payload, null, 2);
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function importSaveString(rawInput: string): {
  ok: boolean;
  error?: string;
  verifiedSteps: string[];
  coins?: number;
  upgrades?: PermanentUpgradeLevels;
  settings?: GameSettings;
} {
  const verifiedSteps: string[] = [];

  // Etapa 1: Tamanho, formato JSON e proteção contra chaves inválidas
  if (typeof rawInput !== 'string' || rawInput.trim().length === 0) {
    return {
      ok: false,
      verifiedSteps,
      error: 'Etapa 1/5 falhou: o arquivo está vazio.',
    };
  }
  if (rawInput.length > 64_000) {
    return {
      ok: false,
      verifiedSteps,
      error: 'Etapa 1/5 falhou: arquivo excede o limite de tamanho permitido.',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawInput);
  } catch {
    return {
      ok: false,
      verifiedSteps,
      error: 'Etapa 1/5 falhou: arquivo JSON inválido ou corrompido.',
    };
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      verifiedSteps,
      error: 'Etapa 1/5 falhou: estrutura raiz inválida.',
    };
  }
  if (
    Object.prototype.hasOwnProperty.call(parsed, '__proto__') ||
    Object.prototype.hasOwnProperty.call(parsed, 'constructor')
  ) {
    return {
      ok: false,
      verifiedSteps,
      error: 'Etapa 1/5 falhou: propriedades não autorizadas detectadas.',
    };
  }
  verifiedSteps.push('1/5 Sintaxe JSON e segurança validadas');

  // Etapa 2: Identificador da aplicação, versão e data
  if (parsed.appId !== SAVE_APP_ID || parsed.version !== 1) {
    return {
      ok: false,
      verifiedSteps,
      error:
        'Etapa 2/5 falhou: este arquivo não pertence a esta versão de Antonio vs Meteoros.',
    };
  }
  if (
    typeof parsed.exportedAt !== 'string' ||
    Number.isNaN(Date.parse(parsed.exportedAt))
  ) {
    return {
      ok: false,
      verifiedSteps,
      error: 'Etapa 2/5 falhou: carimbo de data do save inválido.',
    };
  }
  verifiedSteps.push('2/5 Identidade e versão do jogo verificadas');

  // Etapa 3: Validação estrita de moedas, recordes e upgrades permanentes
  if (
    typeof parsed.coins !== 'number' ||
    !Number.isInteger(parsed.coins) ||
    parsed.coins < 0 ||
    parsed.coins > 10_000_000
  ) {
    return {
      ok: false,
      verifiedSteps,
      error: 'Etapa 3/5 falhou: saldo de moedas fora dos limites válidos.',
    };
  }
  if (
    typeof parsed.bestScore !== 'number' ||
    !Number.isInteger(parsed.bestScore) ||
    parsed.bestScore < 0 ||
    parsed.bestScore > 100_000_000 ||
    typeof parsed.bestWave !== 'number' ||
    !Number.isInteger(parsed.bestWave) ||
    parsed.bestWave < 0 ||
    parsed.bestWave > 1000
  ) {
    return {
      ok: false,
      verifiedSteps,
      error: 'Etapa 3/5 falhou: valores de recorde inválidos.',
    };
  }
  if (!isPlainObject(parsed.upgrades)) {
    return {
      ok: false,
      verifiedSteps,
      error: 'Etapa 3/5 falhou: lista de melhorias permanente inválida.',
    };
  }

  const allowedUpgrades = new Map(
    PERMANENT_UPGRADES.map((u) => [u.id, u.maxLevel])
  );
  const cleanUpgrades: PermanentUpgradeLevels = {};
  for (const [key, rawVal] of Object.entries(parsed.upgrades)) {
    const maxLvl = allowedUpgrades.get(key);
    if (maxLvl === undefined) {
      return {
        ok: false,
        verifiedSteps,
        error: `Etapa 3/5 falhou: melhoria desconhecida (${key}).`,
      };
    }
    if (
      typeof rawVal !== 'number' ||
      !Number.isInteger(rawVal) ||
      rawVal < 0 ||
      rawVal > maxLvl
    ) {
      return {
        ok: false,
        verifiedSteps,
        error: `Etapa 3/5 falhou: nível inválido para ${key}.`,
      };
    }
    if (rawVal > 0) {
      cleanUpgrades[key] = rawVal;
    }
  }
  verifiedSteps.push('3/5 Moedas, recordes e upgrades verificados');

  // Etapa 4: Validação de configurações de áudio e tela
  if (!isPlainObject(parsed.settings)) {
    return {
      ok: false,
      verifiedSteps,
      error: 'Etapa 4/5 falhou: bloco de configurações ausente.',
    };
  }
  const s = parsed.settings;
  const volKeys = ['masterVolume', 'sfxVolume', 'uiVolume'] as const;
  for (const vk of volKeys) {
    const v = s[vk];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 1) {
      return {
        ok: false,
        verifiedSteps,
        error: `Etapa 4/5 falhou: valor de volume inválido (${vk}).`,
      };
    }
  }
  const boolKeys = [
    'masterMuted',
    'sfxMuted',
    'uiMuted',
    'screenShake',
    'maxFpsEnabled',
    'showFps',
  ] as const;
  for (const bk of boolKeys) {
    if (typeof s[bk] !== 'boolean') {
      return {
        ok: false,
        verifiedSteps,
        error: `Etapa 4/5 falhou: configuração booleana inválida (${bk}).`,
      };
    }
  }
  if (
    typeof s.maxFps !== 'number' ||
    !Number.isInteger(s.maxFps) ||
    s.maxFps < 30 ||
    s.maxFps > 240
  ) {
    return {
      ok: false,
      verifiedSteps,
      error: 'Etapa 4/5 falhou: valor de FPS máximo fora de 30–240.',
    };
  }

  const hasMusicSettings =
    s.musicVolume !== undefined || s.musicMuted !== undefined;
  if (hasMusicSettings) {
    if (
      typeof s.musicVolume !== 'number' ||
      !Number.isFinite(s.musicVolume) ||
      s.musicVolume < 0 ||
      s.musicVolume > 1
    ) {
      return {
        ok: false,
        verifiedSteps,
        error: 'Etapa 4/5 falhou: valor de volume inválido (musicVolume).',
      };
    }
    if (typeof s.musicMuted !== 'boolean') {
      return {
        ok: false,
        verifiedSteps,
        error: 'Etapa 4/5 falhou: configuração booleana inválida (musicMuted).',
      };
    }
  }

  const nextSettings: GameSettings = {
    masterVolume: s.masterVolume as number,
    masterMuted: s.masterMuted as boolean,
    musicVolume: hasMusicSettings
      ? (s.musicVolume as number)
      : DEFAULT_SETTINGS.musicVolume,
    musicMuted: hasMusicSettings
      ? (s.musicMuted as boolean)
      : DEFAULT_SETTINGS.musicMuted,
    sfxVolume: s.sfxVolume as number,
    sfxMuted: s.sfxMuted as boolean,
    uiVolume: s.uiVolume as number,
    uiMuted: s.uiMuted as boolean,
    screenShake: s.screenShake as boolean,
    maxFpsEnabled: s.maxFpsEnabled as boolean,
    maxFps: s.maxFps as number,
    showFps: s.showFps as boolean,
  };
  verifiedSteps.push('4/5 Configurações de áudio e tela verificadas');

  const hasAchievements = parsed.achievements !== undefined;
  let cleanAchievements: AchievementProgressState | undefined;
  if (hasAchievements) {
    if (!isPlainObject(parsed.achievements)) {
      return {
        ok: false,
        verifiedSteps,
        error: 'Etapa 4/5 falhou: bloco de conquistas inválido.',
      };
    }
    cleanAchievements = sanitizeAchievementState(parsed.achievements);
  }

  // Etapa 5: Verificação criptográfica de integridade (checksum)
  if (typeof parsed.checksum !== 'string') {
    return {
      ok: false,
      verifiedSteps,
      error: 'Etapa 5/5 falhou: assinatura de integridade ausente.',
    };
  }
  const expectedChecksum = computeSaveChecksum(
    {
      appId: SAVE_APP_ID,
      version: 1,
      exportedAt: parsed.exportedAt,
      coins: parsed.coins,
      upgrades: cleanUpgrades,
      bestScore: parsed.bestScore,
      bestWave: parsed.bestWave,
      settings: nextSettings,
      ...(hasAchievements
        ? { achievements: parsed.achievements as AchievementProgressState }
        : {}),
    },
    hasMusicSettings
  );
  if (parsed.checksum !== expectedChecksum) {
    return {
      ok: false,
      verifiedSteps,
      error:
        'Etapa 5/5 falhou: assinatura de integridade inválida ou arquivo modificado manualmente.',
    };
  }
  verifiedSteps.push('5/5 Assinatura de integridade autenticada');

  // Persistir dados validados
  saveCoins(parsed.coins);
  savePermanentUpgrades(cleanUpgrades);
  localStorage.setItem('antonio_best_score', String(parsed.bestScore));
  localStorage.setItem('antonio_best_wave', String(parsed.bestWave));
  saveSettings(nextSettings);
  if (cleanAchievements) {
    saveAchievementState(cleanAchievements);
  } else {
    clearAchievementState();
  }
  syncAchievementsFromSave(parsed.coins, cleanUpgrades);

  return {
    ok: true,
    verifiedSteps,
    coins: parsed.coins,
    upgrades: cleanUpgrades,
    settings: nextSettings,
  };
}

export function wipeAllSaveData(): {
  coins: number;
  upgrades: PermanentUpgradeLevels;
} {
  localStorage.removeItem('antonio_coins');
  localStorage.removeItem('antonio_perm_upgrades');
  localStorage.removeItem('antonio_best_score');
  localStorage.removeItem('antonio_best_wave');
  clearAchievementState();
  return {
    coins: 0,
    upgrades: {},
  };
}
