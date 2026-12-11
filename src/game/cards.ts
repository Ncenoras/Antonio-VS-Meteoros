import {
  CardDefinition,
  CardRarity,
  PlayerStats,
  ShootingStarVariant,
} from './types';

export const UPGRADE_CARDS: CardDefinition[] = [
  // ================= COMUNS (CARTAS AZUIS) =================
  {
    id: 'gatilho_relampago',
    name: 'Gatilho Relâmpago',
    description: '+10% de cadência de tiro para o canhão laser.',
    rarity: 'comum',
    icon: 'zap',
    apply: (stats) => {
      stats.fireRateMultiplier = Number((stats.fireRateMultiplier + 0.1).toFixed(2));
    },
  },
  {
    id: 'botas_propulsoras',
    name: 'Botas Propulsoras',
    description: '+20% de velocidade de movimento lateral.',
    rarity: 'comum',
    icon: 'wind',
    apply: (stats) => {
      stats.moveSpeedMultiplier = Number((stats.moveSpeedMultiplier + 0.2).toFixed(2));
    },
  },
  {
    id: 'feixe_acelerado',
    name: 'Feixe Acelerado',
    description: '+30% de velocidade dos projéteis disparados.',
    rarity: 'comum',
    icon: 'rocket',
    apply: (stats) => {
      stats.projectileSpeedMultiplier = Number(
        (stats.projectileSpeedMultiplier + 0.3).toFixed(2)
      );
    },
  },
  {
    id: 'nucleo_sobrecarregado',
    name: 'Núcleo Sobrecarregado',
    description: '+2 de dano base em todos os disparos.',
    rarity: 'comum',
    icon: 'crosshair',
    apply: (stats) => {
      stats.damage += 2;
    },
  },
  {
    id: 'blindagem_estelar',
    name: 'Blindagem Estelar',
    description: '+20% de vida máxima e fortalece a base.',
    rarity: 'comum',
    icon: 'shield-plus',
    apply: (stats, player) => {
      const prevMax = stats.maxHp;
      const newMax = Math.round(prevMax * 1.2);
      const gained = newMax - prevMax;
      stats.maxHp = newMax;
      player.hp = Math.min(newMax, player.hp + gained);
    },
  },
  {
    id: 'molas_gravitacionais',
    name: 'Molas Gravitacionais',
    description: '+20% de altura de pulo para esquivar melhor.',
    rarity: 'comum',
    icon: 'arrow-up',
    apply: (stats) => {
      stats.jumpHeightMultiplier = Number(
        (stats.jumpHeightMultiplier + 0.2).toFixed(2)
      );
    },
  },
  {
    id: 'coletor_cosmico',
    name: 'Coletor Cósmico',
    description: '+15% de ganhos de XP ao destruir meteoros.',
    rarity: 'comum',
    icon: 'trending-up',
    apply: (stats) => {
      stats.xpMultiplier = Number((stats.xpMultiplier + 0.15).toFixed(2));
    },
  },
  {
    id: 'radar_raridades',
    name: 'Radar de Raridades',
    description: '+8% de chance de encontrar cartas raras ao upar.',
    rarity: 'comum',
    icon: 'compass',
    apply: (stats) => {
      stats.rareChanceBonus = Number(
        Math.min(0.5, stats.rareChanceBonus + 0.08).toFixed(2)
      );
    },
  },
  {
    id: 'kit_reparo_solar',
    name: 'Kit de Reparo Solar',
    description: 'Recupera imediatamente 50% da sua vida máxima.',
    rarity: 'comum',
    icon: 'heart-pulse',
    apply: (stats, player) => {
      const heal = Math.round(stats.maxHp * 0.5);
      player.hp = Math.min(stats.maxHp, player.hp + heal);
    },
  },
  {
    id: 'feixe_expandido',
    name: 'Feixe Expandido',
    description: '+20% de tamanho para os projéteis disparados por Antonio e drones.',
    rarity: 'comum',
    icon: 'maximize-2',
    apply: (stats) => {
      stats.projectileSizeMultiplier = Number(
        (stats.projectileSizeMultiplier + 0.2).toFixed(2)
      );
    },
  },

  // ================= RARAS (CARTAS LARANJAS) =================
  {
    id: 'laser_perfurante',
    name: 'Laser Perfurante',
    description: '+1 de perfuração para os disparos atravessarem meteoros.',
    rarity: 'rara',
    icon: 'move-up',
    trioMultiplier: 2,
    apply: (stats, _player, powerMultiplier = 1) => {
      stats.pierce = Number((stats.pierce + powerMultiplier).toFixed(2));
    },
  },
  {
    id: 'mira_cirurgica',
    name: 'Mira Cirúrgica',
    description: '+5% de chance de dano crítico (+50% de dano extra).',
    rarity: 'rara',
    icon: 'target',
    apply: (stats, _player, powerMultiplier = 1) => {
      stats.critChance = Number(
        Math.min(1, stats.critChance + 0.05 * powerMultiplier).toFixed(3)
      );
    },
  },
  {
    id: 'fusao_letal',
    name: 'Fusão Letal',
    description: '+15% de dano crítico adicional nos acertos críticos.',
    rarity: 'rara',
    icon: 'swords',
    apply: (stats, _player, powerMultiplier = 1) => {
      stats.critBonusDamage = Number(
        (stats.critBonusDamage + 0.15 * powerMultiplier).toFixed(3)
      );
    },
  },
  {
    id: 'estilhaco_estelar',
    name: 'Estilhaço Estelar',
    description: '+4 balas extras disparadas em leque ao destruir um meteoro.',
    rarity: 'rara',
    icon: 'bomb',
    apply: (stats, _player, powerMultiplier = 1) => {
      stats.shrapnelCount += Math.round(4 * powerMultiplier);
    },
  },
  {
    id: 'propulsor_aereo',
    name: 'Propulsor Aéreo',
    description: '+1 pulo extra no ar para manobras evasivas.',
    rarity: 'rara',
    icon: 'chevrons-up',
    trioMultiplier: 2,
    apply: (stats, _player, powerMultiplier = 1) => {
      stats.extraAirJumps = Number(
        (stats.extraAirJumps + powerMultiplier).toFixed(2)
      );
    },
  },
  {
    id: 'sintonia_epica',
    name: 'Sintonia Épica',
    description: '+6% de chance de encontrar cartas épicas ao upar.',
    rarity: 'rara',
    icon: 'crown',
    apply: (stats, _player, powerMultiplier = 1) => {
      stats.epicChanceBonus = Number(
        Math.min(0.4, stats.epicChanceBonus + 0.06 * powerMultiplier).toFixed(3)
      );
    },
  },
  {
    id: 'traje_compacto',
    name: 'Traje Compacto',
    description:
      'Antonio fica 10% menor para desviar com facilidade, mantendo velocidade e altura de pulo.',
    rarity: 'rara',
    icon: 'minimize-2',
    apply: (stats, player, powerMultiplier = 1) => {
      const reduction = 0.1 * powerMultiplier;
      const nextScale = Math.max(
        0.45,
        Number((stats.playerScale * (1 - reduction)).toFixed(3))
      );
      stats.playerScale = nextScale;
      player.scale = nextScale;
    },
  },

  // ================= ÉPICAS (CARTAS ROXAS) =================
  {
    id: 'chama_solar',
    name: 'Chama Solar',
    description:
      'Efeito de incineração: inimigos queimam por segundo após o acerto (50% do dano normal por acúmulo).',
    rarity: 'epica',
    icon: 'flame',
    apply: (stats, _player, powerMultiplier = 1) => {
      stats.burnStacks = Number((stats.burnStacks + powerMultiplier).toFixed(2));
    },
  },
  {
    id: 'visao_expandida',
    name: 'Visão Expandida',
    description: '+1 opção extra de carta sempre que você subir de nível.',
    rarity: 'epica',
    icon: 'layers',
    trioMultiplier: 2,
    apply: (stats, _player, powerMultiplier = 1) => {
      stats.cardChoicesBonus = Number(
        (stats.cardChoicesBonus + powerMultiplier).toFixed(2)
      );
    },
  },
  {
    id: 'robozinho_guardiao',
    name: 'Robôzinho Guardião',
    description:
      'Cria 1 drone robótico que segue Antonio e dispara lasers com 50% do dano base.',
    rarity: 'epica',
    icon: 'bot',
    apply: (stats, _player, powerMultiplier = 1) => {
      stats.droneCount += 1;
      if (powerMultiplier > 1) {
        stats.droneDamageMultiplier = Number(
          (stats.droneDamageMultiplier * powerMultiplier).toFixed(3)
        );
      }
    },
  },
  {
    id: 'colheita_critica',
    name: 'Colheita Crítica',
    description: '+25% de XP ganho ao destruir um inimigo com dano crítico.',
    rarity: 'epica',
    icon: 'award',
    apply: (stats, _player, powerMultiplier = 1) => {
      stats.critKillXpBonus = Number(
        (stats.critKillXpBonus + 0.25 * powerMultiplier).toFixed(3)
      );
    },
  },
  {
    id: 'descarga_em_cadeia',
    name: 'Descarga em Cadeia',
    description:
      '+10% de chance de laser sobrecarregado que salta 1 raio (50% do dano base). Acumula mais raios.',
    rarity: 'epica',
    icon: 'cloud-lightning',
    trioMultiplier: 2,
    apply: (stats, _player, powerMultiplier = 1) => {
      stats.chainLightningChance = Number(
        Math.min(1, stats.chainLightningChance + 0.1 * powerMultiplier).toFixed(2)
      );
      stats.chainLightningRays += Math.round(powerMultiplier);
    },
  },
  // ================= LENDÁRIAS (CARTAS AMARELAS · ESTRELA CADENTE) =================
  {
    id: 'estrela_restauracao',
    name: 'Luz Restauradora',
    description: 'Recupera imediatamente 20% da sua vida total máxima.',
    rarity: 'especial',
    icon: 'heart-pulse',
    apply: (stats, player) => {
      const heal = Math.round(stats.maxHp * 0.2);
      player.hp = Math.min(stats.maxHp, player.hp + heal);
    },
  },
  {
    id: 'estrela_vitalidade',
    name: 'Vigor Estelar',
    description: '+10% de vida máxima permanente para aguentar mais impactos.',
    rarity: 'especial',
    icon: 'shield-plus',
    apply: (stats, player) => {
      const prevMax = stats.maxHp;
      const newMax = Math.round(prevMax * 1.1);
      const gained = newMax - prevMax;
      stats.maxHp = newMax;
      player.hp = Math.min(newMax, player.hp + gained);
    },
  },
  {
    id: 'estrela_raridade',
    name: 'Presságio Dourado',
    description: '+6% de chance de pegar cartas raras ao subir de nível.',
    rarity: 'especial',
    icon: 'compass',
    apply: (stats) => {
      stats.rareChanceBonus = Number(
        Math.min(0.6, stats.rareChanceBonus + 0.06).toFixed(2)
      );
    },
  },
  {
    id: 'estrela_epica',
    name: 'Brilho Supernova',
    description: '+4% de chance de pegar cartas épicas ao subir de nível.',
    rarity: 'especial',
    icon: 'sparkles',
    apply: (stats) => {
      stats.epicChanceBonus = Number(
        Math.min(0.45, stats.epicChanceBonus + 0.04).toFixed(2)
      );
    },
  },
  {
    id: 'estrela_fortuna',
    name: 'Fortuna Estelar',
    description: '+10% de moedas recebidas no final da partida.',
    rarity: 'especial',
    icon: 'coins',
    apply: (stats) => {
      stats.coinMultiplier = Number((stats.coinMultiplier + 0.1).toFixed(2));
    },
  },
  {
    id: 'estrela_sabedoria',
    name: 'Sabedoria Cósmica',
    description: '+10% de ganhos de XP ao destruir meteoros.',
    rarity: 'especial',
    icon: 'trending-up',
    apply: (stats) => {
      stats.xpMultiplier = Number((stats.xpMultiplier + 0.1).toFixed(2));
    },
  },
];

export const SPECIAL_CARDS: CardDefinition[] = UPGRADE_CARDS.filter(
  (card) => card.rarity === 'especial'
);

export const STANDARD_CARDS: CardDefinition[] = UPGRADE_CARDS.filter(
  (card) => card.rarity !== 'especial'
);

export const CARD_BY_ID: Record<string, CardDefinition> = Object.fromEntries(
  UPGRADE_CARDS.map((card) => [card.id, card])
);

export function getTrioPowerMultiplier(card: CardDefinition): number {
  return card.trioMultiplier ?? 1.5;
}

const SHOOTING_STAR_POOL_IDS: Record<
  Exclude<ShootingStarVariant, 'yellow'>,
  [string, string]
> = {
  red: ['estrela_restauracao', 'estrela_vitalidade'],
  blue: ['estrela_raridade', 'estrela_epica'],
  green: ['estrela_fortuna', 'estrela_sabedoria'],
};

export function rollSpecialCards(
  variant: ShootingStarVariant = 'yellow'
): CardDefinition[] {
  if (variant !== 'yellow') {
    const ids = SHOOTING_STAR_POOL_IDS[variant];
    const specific = ids
      .map((id) => CARD_BY_ID[id])
      .filter((c): c is CardDefinition => Boolean(c));
    if (specific.length > 0) {
      return specific;
    }
  }

  const pool = [...SPECIAL_CARDS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 2);
}

export function rollUpgradeCards(
  stats: PlayerStats,
  bonusRareChance = 0,
  bonusEpicChance = 0,
  excludedIds?: ReadonlySet<string>,
  previousHandIds?: ReadonlySet<string>
): CardDefinition[] {
  const bonusChoices =
    Math.floor(stats.cardChoicesBonus) +
    (Math.random() < stats.cardChoicesBonus % 1 ? 1 : 0);
  const count = 3 + bonusChoices;
  const epicProb = Math.min(0.45, 0.05 + stats.epicChanceBonus + bonusEpicChance);
  const rareProb = Math.min(0.65, 0.18 + stats.rareChanceBonus + bonusRareChance);

  const byRarity: Record<Exclude<CardRarity, 'especial'>, CardDefinition[]> = {
    comum: STANDARD_CARDS.filter((c) => c.rarity === 'comum'),
    rara: STANDARD_CARDS.filter((c) => c.rarity === 'rara'),
    epica: STANDARD_CARDS.filter((c) => c.rarity === 'epica'),
  };

  const chosen: CardDefinition[] = [];
  const usedIds = new Set<string>();

  for (let i = 0; i < count; i++) {
    let picked: CardDefinition | null = null;
    for (let attempt = 0; attempt < 24; attempt++) {
      const roll = Math.random();
      let rarity: Exclude<CardRarity, 'especial'> = 'comum';
      if (roll < epicProb) {
        rarity = 'epica';
      } else if (roll < epicProb + rareProb) {
        rarity = 'rara';
      }
      const pool = byRarity[rarity].filter(
        (c) => !usedIds.has(c.id) && !(excludedIds && excludedIds.has(c.id))
      );
      if (pool.length > 0) {
        picked = pool[Math.floor(Math.random() * pool.length)];
        break;
      }
    }

    if (!picked) {
      const unseenRemaining = STANDARD_CARDS.filter(
        (c) => !usedIds.has(c.id) && !(excludedIds && excludedIds.has(c.id))
      );
      if (unseenRemaining.length > 0) {
        picked =
          unseenRemaining[Math.floor(Math.random() * unseenRemaining.length)];
      }
    }

    if (!picked) {
      const notInPrevHand = STANDARD_CARDS.filter(
        (c) =>
          !usedIds.has(c.id) && !(previousHandIds && previousHandIds.has(c.id))
      );
      if (notInPrevHand.length > 0) {
        picked =
          notInPrevHand[Math.floor(Math.random() * notInPrevHand.length)];
      }
    }

    if (!picked) {
      const remaining = STANDARD_CARDS.filter((c) => !usedIds.has(c.id));
      if (remaining.length === 0) break;
      picked = remaining[Math.floor(Math.random() * remaining.length)];
    }

    usedIds.add(picked.id);
    chosen.push(picked);
  }

  return chosen;
}
