import { CardIconKey, CardRarity, FichaDefinition } from './types';

export const CARDS_REQUIRED_FOR_FICHA = 5;
export const RARE_CARDS_REQUIRED_FOR_FICHA = 4;
export const EPIC_CARDS_REQUIRED_FOR_FICHA = 3;

export function getRequiredCardsForFicha(rarity: CardRarity): number {
  if (rarity === 'epica') return EPIC_CARDS_REQUIRED_FOR_FICHA;
  if (rarity === 'rara') return RARE_CARDS_REQUIRED_FOR_FICHA;
  return CARDS_REQUIRED_FOR_FICHA;
}

export const COMMON_FICHAS: FichaDefinition[] = [
  {
    cardId: 'gatilho_relampago',
    name: 'Frenesi de Disparo',
    description: 'Ao destruir um inimigo, dobra a cadência de tiro por 0,5 segundo.',
    rarity: 'comum',
    icon: 'zap',
  },
  {
    cardId: 'botas_propulsoras',
    name: 'Impulso Cinético',
    description: 'Causa +25% de dano ao acertar um inimigo enquanto Antonio anda.',
    rarity: 'comum',
    icon: 'wind',
  },
  {
    cardId: 'feixe_acelerado',
    name: 'Tiro de Longo Alcance',
    description:
      'Quanto mais longe o inimigo estiver, mais dano o disparo causa (até +25%).',
    rarity: 'comum',
    icon: 'rocket',
  },
  {
    cardId: 'nucleo_sobrecarregado',
    name: 'Pulso Destruidor',
    description:
      'Ao acertar um inimigo ou chefe com vida atual maior que o dano base de Antonio, cada disparo tem 20% de chance de causar o dobro do dano.',
    rarity: 'comum',
    icon: 'crosshair',
  },
  {
    cardId: 'blindagem_estelar',
    name: 'Regeneração Orbital',
    description: 'Recupera 4% da vida máxima ao final de cada onda.',
    rarity: 'comum',
    icon: 'shield-plus',
  },
  {
    cardId: 'molas_gravitacionais',
    name: 'Controle de Impulso',
    description:
      'O pulo passa a responder ao tempo segurando o botão: segure para pular mais alto ou toque rápido para um pulo baixo.',
    rarity: 'comum',
    icon: 'arrow-up',
  },
  {
    cardId: 'coletor_cosmico',
    name: 'Pulso Repulsor',
    description:
      'Subir de nível libera uma onda de energia que afasta um pouco todos os inimigos.',
    rarity: 'comum',
    icon: 'trending-up',
  },
  {
    cardId: 'radar_raridades',
    name: 'Sinal Dourado',
    description:
      'Ao escolher uma carta comum, o próximo nível ganha +10% de chance de vir cartas raras.',
    rarity: 'comum',
    icon: 'compass',
  },
  {
    cardId: 'kit_reparo_solar',
    name: 'Instinto de Sobrevivência',
    description: 'Enquanto tiver menos de 50% da vida máxima, causa +25% de dano.',
    rarity: 'comum',
    icon: 'heart-pulse',
  },
  {
    cardId: 'feixe_expandido',
    name: 'Onda de Recuo',
    description:
      'Acertar inimigos muito próximos aplica um pequeno empurrão para longe de Antonio.',
    rarity: 'comum',
    icon: 'maximize-2',
  },
];

export const RARE_FICHAS: FichaDefinition[] = [
  {
    cardId: 'laser_perfurante',
    name: 'Perfuração Crescente',
    description:
      'Cada vez que o projétil atravessa um alvo, ele fica 20% mais rápido e causa 20% a mais de dano.',
    rarity: 'rara',
    icon: 'move-up',
  },
  {
    cardId: 'mira_cirurgica',
    name: 'Marca Vital',
    description:
      'Acertar danos críticos marca o alvo, fazendo ele tomar 25% a mais de dano.',
    rarity: 'rara',
    icon: 'target',
  },
  {
    cardId: 'fusao_letal',
    name: 'Ressonância Crítica',
    description:
      'Se um inimigo for destruído com dano crítico, um inimigo aleatório é marcado por 4 segundos, tomando 25% a mais de dano.',
    rarity: 'rara',
    icon: 'swords',
  },
  {
    cardId: 'estilhaco_estelar',
    name: 'Espiral de Estilhaços',
    description:
      'Os disparos que saem do estilhaço passam a se mover em um arco curvo no sentido horário.',
    rarity: 'rara',
    icon: 'bomb',
  },
  {
    cardId: 'propulsor_aereo',
    name: 'Amortecedor Aéreo',
    description: 'Se Antonio for acertado no ar, recebe 20% a menos de dano.',
    rarity: 'rara',
    icon: 'chevrons-up',
  },
  {
    cardId: 'sintonia_epica',
    name: 'Eco Experimental',
    description:
      'Ao escolher uma carta rara, o próximo nível ganha +8% de chance de vir cartas épicas.',
    rarity: 'rara',
    icon: 'crown',
  },
  {
    cardId: 'traje_compacto',
    name: 'Defesa Reativa',
    description:
      'Ao tomar dano de qualquer jeito, dispara um tiro automático na direção de um inimigo aleatório com o dano base e leve perseguição.',
    rarity: 'rara',
    icon: 'minimize-2',
  },
];

export const EPIC_FICHAS: FichaDefinition[] = [
  {
    cardId: 'chama_solar',
    name: 'Explosão Solar',
    description:
      'Se um alvo for derrotado por dano de incineração, ele explode em fogo, causando 25% do dano base nos inimigos próximos e aplicando incineração neles.',
    rarity: 'epica',
    icon: 'flame',
  },
  {
    cardId: 'visao_expandida',
    name: 'Visão Econômica',
    description: 'A rerrolagem de cartas passa a ter 50% de desconto.',
    rarity: 'epica',
    icon: 'layers',
  },
  {
    cardId: 'robozinho_guardiao',
    name: 'Sobrecarga Robótica',
    description:
      'Os drones robóticos passam a causar 100% do dano base por tiro.',
    rarity: 'epica',
    icon: 'bot',
  },
  {
    cardId: 'colheita_critica',
    name: 'Chuva de Estrelas',
    description:
      'Ao destruir 3 inimigos seguidos com dano crítico, uma estrela cadente aparece.',
    rarity: 'epica',
    icon: 'award',
  },
  {
    cardId: 'descarga_em_cadeia',
    name: 'Arco Paralisante',
    description:
      'Os raios da Descarga em Cadeia deixam os inimigos atingidos paralisados por 0,5 segundo, interrompendo movimentos e ataques.',
    rarity: 'epica',
    icon: 'cloud-lightning',
  },
];

export const ALL_FICHAS: FichaDefinition[] = [
  ...COMMON_FICHAS,
  ...RARE_FICHAS,
  ...EPIC_FICHAS,
];

export const FICHA_BY_CARD_ID: Record<string, FichaDefinition> = Object.fromEntries(
  ALL_FICHAS.map((ficha) => [ficha.cardId, ficha])
);

export function getFichaForCard(cardId: string): FichaDefinition | undefined {
  return FICHA_BY_CARD_ID[cardId];
}

export function getFichaIcon(cardId: string): CardIconKey | undefined {
  return FICHA_BY_CARD_ID[cardId]?.icon;
}
