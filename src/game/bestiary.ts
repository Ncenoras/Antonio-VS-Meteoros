import { UPGRADE_CARDS } from './cards';
import { BossType, CardDefinition, CardRarity, EnemyType } from './types';

export type SpecimenId = EnemyType | BossType;

export interface CardBestiaryMeta {
  rarityLabel: string;
  baseChance: string;
  stackingRule: string;
  loreAndTactics: string;
}

export interface CardBestiaryEntry {
  card: CardDefinition;
  meta: CardBestiaryMeta;
}

export interface MeteorBestiaryEntry {
  id: SpecimenId;
  name: string;
  classification: 'Meteoro' | 'Chefe';
  waveAppearance: string;
  hp: string;
  damage: string;
  gameplayDescription: string;
  loreDescription: string;
  accentColor: string;
}

const RARITY_LABELS: Record<CardRarity, string> = {
  comum: 'Comum · Carta Azul',
  rara: 'Rara · Carta Laranja',
  epica: 'Épica · Carta Roxa',
  especial: 'Especial · Carta Amarela',
};

const CARD_META: Record<string, Omit<CardBestiaryMeta, 'rarityLabel'>> = {
  gatilho_relampago: {
    baseChance: 'Alta (Pool Comum · 77% base)',
    stackingRule: 'Acumula +10% por carta. Também possui melhoria permanente na Loja.',
    loreAndTactics:
      'Bobinas de disparo rápido adaptadas de antigos telescópios orbitais. Excelente para derreter hordas iniciais de Condritos e manter pressão contínua em chefes.',
  },
  botas_propulsoras: {
    baseChance: 'Alta (Pool Comum · 77% base)',
    stackingRule: 'Acumula +20% de velocidade lateral. Também disponível na Loja.',
    loreAndTactics:
      'Propulsores iônicos compactos acoplados às botas de Antonio. Permitem cruzar a base em segundos para interceptar meteoros que caem nos cantos extremos.',
  },
  feixe_acelerado: {
    baseChance: 'Alta (Pool Comum · 77% base)',
    stackingRule: 'Acumula +30% na velocidade de todos os projéteis aliados.',
    loreAndTactics:
      'Concentradores magnéticos no cano da arma que encurtam o tempo entre o disparo e o impacto, facilitando acertar Carbonáceos velozes e Palasitos distantes.',
  },
  nucleo_sobrecarregado: {
    baseChance: 'Alta (Pool Comum · 77% base)',
    stackingRule: 'Soma +2 de dano base por carta. Escala também o dano dos drones, estilhaços e incineração.',
    loreAndTactics:
      'Célula de plasma superaquecida. Como vários efeitos especiais usam o dano base como referência, esta carta multiplica o poder de quase todo o arsenal.',
  },
  blindagem_estelar: {
    baseChance: 'Alta (Pool Comum · 77% base)',
    stackingRule: 'Multiplica a vida máxima atual em +20% e cura o valor ganho na hora.',
    loreAndTactics:
      'Placas de liga meteórica reciclada que reforçam tanto o traje de Antonio quanto a barreira energética da base planetária.',
  },
  molas_gravitacionais: {
    baseChance: 'Alta (Pool Comum · 77% base)',
    stackingRule: 'Acumula +20% de altura de salto por carta.',
    loreAndTactics:
      'Amortecedores de gravidade zero que aumentam o impulso vertical, essenciais para saltar por cima das ondas roxas do Tunguska e dos dinossauros do Chicxulub.',
  },
  coletor_cosmico: {
    baseChance: 'Alta (Pool Comum · 77% base)',
    stackingRule: 'Acumula +15% de XP ganho sobre todos os orbes coletados.',
    loreAndTactics:
      'Imã subatômico sintonizado com poeira estelar. Pegar cedo na partida acelera drasticamente a frequência com que novas cartas aparecem.',
  },
  radar_raridades: {
    baseChance: 'Alta (Pool Comum · 77% base)',
    stackingRule: 'Adiciona +8% de chance de cartas Raras (máximo de +50% de bônus).',
    loreAndTactics:
      'Decodificador de frequências ocultas do banco orbital. Aumenta bastante a aparição de cartas Laranjas a partir da metade da partida.',
  },
  kit_reparo_solar: {
    baseChance: 'Alta (Pool Comum · 77% base)',
    stackingRule: 'Efeito instantâneo que restaura 50% da vida máxima atual.',
    loreAndTactics:
      'Cápsula de emergência alimentada por luz estelar comprimida. Ideal para se recuperar logo após ondas pesadas de Acondritos ou um chefe difícil.',
  },
  laser_perfurante: {
    baseChance: 'Média (Pool Rara · 18% base)',
    stackingRule: 'Cada carta permite que o laser atravesse +1 inimigo adicional.',
    loreAndTactics:
      'Lente de cristal hiperdenso que impede o feixe de se dissipar no primeiro impacto, transformando colunas de meteoros em alvos fáceis.',
  },
  mira_cirurgica: {
    baseChance: 'Média (Pool Rara · 18% base)',
    stackingRule: 'Soma +10% de chance crítica (até 100%). Críticos causam +50% de dano base.',
    loreAndTactics:
      'Sensores ópticos integrados ao visor de Antonio que miram diretamente nas fissuras estruturais de cada asteroide.',
  },
  fusao_letal: {
    baseChance: 'Média (Pool Rara · 18% base)',
    stackingRule: 'Aumenta o multiplicador de dano crítico em +15% por acúmulo.',
    loreAndTactics:
      'Sobrecarga térmica sincronizada com acertos críticos. Brilha especialmente quando combinada com Mira Cirúrgica em lutas longas contra chefes.',
  },
  estilhaco_estelar: {
    baseChance: 'Média (Pool Rara · 18% base)',
    stackingRule: 'Adiciona +4 projéteis azuis de alcance infinito por explosão de meteoro.',
    loreAndTactics:
      'Converte a energia restante do meteoro destruído em um leque de fragmentos azuis teleguiados pelo campo, limpando inimigos próximos automaticamente.',
  },
  propulsor_aereo: {
    baseChance: 'Média (Pool Rara · 18% base)',
    stackingRule: 'Concede +1 pulo extra no ar por carta acumulada.',
    loreAndTactics:
      'Micro-jatos direcionais de plasma azul que permitem mudar de altitude no meio do salto para desviar de cristais de olivina e investidas no solo.',
  },
  sintonia_epica: {
    baseChance: 'Média (Pool Rara · 18% base)',
    stackingRule: 'Adiciona +6% de chance de cartas Épicas (máximo de +40% de bônus).',
    loreAndTactics:
      'Sintonizador quântico que abre canal direto com protótipos experimentais roxos ao subir de nível.',
  },
  chama_solar: {
    baseChance: 'Baixa (Pool Épica · 5% base)',
    stackingRule: 'Cada acúmulo aplica +50% do dano normal por segundo em queimadura contínua.',
    loreAndTactics:
      'Reveste os lasers com fogo estelar persistente. Mesmo depois que o inimigo sai da linha de tiro, a incineração continua corroendo sua vida até virar cinzas.',
  },
  visao_expandida: {
    baseChance: 'Baixa (Pool Épica · 5% base)',
    stackingRule: 'Adiciona +1 opção extra de carta em todas as subidas de nível futuras.',
    loreAndTactics:
      'Expande a largura de banda do terminal tático de Antonio, reduzindo a aleatoriedade e garantindo combinações muito mais fortes.',
  },
  robozinho_guardiao: {
    baseChance: 'Baixa (Pool Épica · 5% base)',
    stackingRule: 'Invoca +1 drone autônomo permanente (cada tiro causa 50% do dano base do jogador).',
    loreAndTactics:
      'Pequenos autômatos orbitais fiéis que acompanham Antonio, miram automaticamente no alvo mais próximo e ajudam a segurar múltiplos ângulos.',
  },
  estrela_restauracao: {
    baseChance: 'Estrela Cadente (2 opções aleatórias)',
    stackingRule: 'Concedida ao acertar uma Estrela Cadente. Restaura 20% da vida máxima.',
    loreAndTactics:
      'Poeira luminosa de cometa convertida em energia reparadora instantânea para estabilizar a base no meio da onda.',
  },
  estrela_vitalidade: {
    baseChance: 'Estrela Cadente (2 opções aleatórias)',
    stackingRule: 'Concedida ao acertar uma Estrela Cadente. Soma +10% à vida máxima atual.',
    loreAndTactics:
      'Fragmento de estrela dourada que fortalece a carapaça energética da base para resistir aos impactos dos chefes.',
  },
  estrela_raridade: {
    baseChance: 'Estrela Cadente (2 opções aleatórias)',
    stackingRule: 'Concedida ao acertar uma Estrela Cadente. Soma +6% de chance de cartas Raras.',
    loreAndTactics:
      'Um presságio cósmico favorável que sintoniza o arsenal de Antonio com cartas laranjas nos próximos níveis.',
  },
  estrela_epica: {
    baseChance: 'Estrela Cadente (2 opções aleatórias)',
    stackingRule: 'Concedida ao acertar uma Estrela Cadente. Soma +4% de chance de cartas Épicas.',
    loreAndTactics:
      'Centelha de supernova raríssima que aumenta as chances de encontrar protótipos roxos ao subir de nível.',
  },
};

export const CARD_BESTIARY_ENTRIES: CardBestiaryEntry[] = UPGRADE_CARDS.map((card) => ({
  card,
  meta: {
    rarityLabel: RARITY_LABELS[card.rarity],
    ...(CARD_META[card.id] ?? {
      baseChance: 'Variável',
      stackingRule: 'Acumulável durante a partida.',
      loreAndTactics: card.description,
    }),
  },
}));

export const METEOR_BESTIARY_ENTRIES: MeteorBestiaryEntry[] = [
  {
    id: 'condrito',
    name: 'Condrito',
    classification: 'Meteoro',
    waveAppearance: 'Onda 1+',
    hp: '5',
    damage: '20 (Contato / Base)',
    gameplayDescription:
      'Inimigo comum da linha de frente. Cai em velocidade moderada corrigindo levemente a rota na direção de Antonio, sendo ideal para acumular XP inicial.',
    loreDescription:
      'Nascidos nos anéis de poeira primordial ao redor de estrelas recém-formadas, os Condritos são blocos de rocha antiga que ganharam consciência rabugenta após absorverem estática cósmica. Eles não têm pressa, mas adoram mirar exatamente onde ninguém está olhando.',
    accentColor: '#d97706',
  },
  {
    id: 'carbonaceo',
    name: 'Carbonáceo',
    classification: 'Meteoro',
    waveAppearance: 'Onda 5+',
    hp: '3',
    damage: '15 (Contato / Base)',
    gameplayDescription:
      'Meteoro pequeno, ágil e de queda acelerada. Possui pouca vida, mas exige reflexos rápidos para ser abatido antes de alcançar a barreira da base.',
    loreDescription:
      'Forjados em nuvens densas de fuligem interestelar e gelo comprimido, esses fragmentos negros funcionam como pequenas cápsulas hiperativas. O atrito com a atmosfera superaquece seus gases internos, lançando-os em queda livre com os olhos arregalados de pura adrenalina.',
    accentColor: '#94a3b8',
  },
  {
    id: 'siderito',
    name: 'Siderito',
    classification: 'Meteoro',
    waveAppearance: 'Onda 11+',
    hp: '12',
    damage: '35 (Contato / Base)',
    gameplayDescription:
      'Colosso blindado e mais lento. Aguenta muito mais disparos que os meteoros comuns e pune severamente se encostar em Antonio ou na base.',
    loreDescription:
      'Restos do núcleo metálico de um planeta partido ao meio há eras. Rebitado naturalmente por ligas de ferro e níquel magnetizado no vácuo, o Siderito desce impassível e de dentes cerrados, confiante de que poucas armas conseguem riscar sua carapaça.',
    accentColor: '#cbd5e1',
  },
  {
    id: 'acondrito',
    name: 'Acondrito',
    classification: 'Meteoro',
    waveAppearance: 'Onda 15+',
    hp: '14',
    damage: '30 (Explosão/Contato) · 50 (Base)',
    gameplayDescription:
      'Meteoro instável que persegue Antonio ativamente durante a queda. Ao ser destruído ou atingir alguém, detona em uma explosão de área perigosa.',
    loreDescription:
      'Fragmentos expelidos de erupções espaciais violentas que nunca chegaram a esfriar. Suas rachaduras pulsam com magma aprisionado sob alta pressão; basta um único feixe laser ou um susto para que todo o núcleo colapse numa onda de choque escaldante.',
    accentColor: '#f97316',
  },
  {
    id: 'pallasito',
    name: 'Palasito',
    classification: 'Meteoro',
    waveAppearance: 'Onda 21+',
    hp: '7',
    damage: '5 (Cristal) · 20 (Contato) · 30 (Base)',
    gameplayDescription:
      'Atirador tático que mantém distância lateral enquanto flutua devagar para baixo, disparando cristais verdes de olivina diretamente contra Antonio.',
    loreDescription:
      'Formados na fronteira mágica entre o manto rochoso e o metal líquido de mundos extintos, os Palasitos abrigam veios vivos de olivina esmeralda. Ao entrar em órbita, eles canalizam luz estelar nesses cristais para disparar lascas afiadas com precisão fria.',
    accentColor: '#34d399',
  },
  {
    id: 'cometa',
    name: 'Cometa',
    classification: 'Meteoro',
    waveAppearance: 'Onda 25+',
    hp: '10',
    damage: '5 (Projétil + Lentidão 3s) · 30 (Contato / Base)',
    gameplayDescription:
      'Atirador glacial que mantém distância lateral e dispara grandes projéteis de gelo. Qualquer acerto — físico ou por projétil — deixa Antonio com lentidão por 3 segundos.',
    loreDescription:
      'Núcleos solitários de gelo estelar que se perderam nas bordas congeladas do sistema solar. Chorosos por natureza por nunca pertencerem a nenhum planeta, os Cometas deslizam pelo céu derramando estilhaços gélidos capazes de congelar as botas propulsoras de quem cruzarem.',
    accentColor: '#38bdf8',
  },
  {
    id: 'mesossiderito',
    name: 'Mesossiderito',
    classification: 'Meteoro',
    waveAppearance: 'Onda 31+',
    hp: '20 (Divide em 2x 10)',
    damage: '30 (Metades causam 15)',
    gameplayDescription:
      'Meteoro híbrido resistente. Quando destruído, se parte em dois meteoros menores e mais rápidos, cada um com metade da vida e do dano originais.',
    loreDescription:
      'Nascido da colisão impossível entre um fragmento de basalto vulcânico e uma placa de liga metálica espacial, o Mesossiderito carrega duas personalidades presas no mesmo corpo: o lado rochoso detesta cair na atmosfera, enquanto o lado metálico se diverte em cada queda — até se separarem em dupla.',
    accentColor: '#94a3b8',
  },
  {
    id: 'hoba',
    name: 'Hoba, A Muralha Plana',
    classification: 'Chefe',
    waveAppearance: 'Ondas 10, 20, 30... (Ciclo aleatório)',
    hp: '140 na Onda 10 (dobra a cada 10 ondas)',
    damage: '15 (Ondas de Choque) · 25 (Esmagamento)',
    gameplayDescription:
      'Flutua diretamente acima de Antonio acompanhando seus passos antes de despencar em queda livre sobre o solo. Ao colidir com a base, dispara ondas sísmicas para os dois lados e sobe novamente.',
    loreDescription:
      'Uma laje colosal de ferro e níquel espacial que jamais se deu ao trabalho de girar ou assumir forma de asteroide. Com expressão eternamente entediada, Hoba prefere resolver qualquer conflito de uma só maneira: caindo com todo seu peso absurdo sobre quem estiver embaixo.',
    accentColor: '#38bdf8',
  },
  {
    id: 'tunguska',
    name: 'Tunguska, O Impacto Fantasma',
    classification: 'Chefe',
    waveAppearance: 'Ondas 10, 20, 30... (Ciclo aleatório)',
    hp: '140 na Onda 10 (dobra a cada 10 ondas)',
    damage: '12 (Orbes) · 15 (Ondas) · 25 (Contato)',
    gameplayDescription:
      'Move-se em trajetórias em formato de 8 no céu e se teleporta com fade-in/fade-out entre regiões. Dispara rajadas de orbes roxos e envia ondas rochosas espectrais rente ao chão para forçar saltos.',
    loreDescription:
      'Dizem que o verdadeiro meteoro de Tunguska jamais tocou o solo: ele rasgou o véu entre dimensões antes do impacto e virou um eco fantasmagórico vagando entre estrelas. Alimentado por éter roxo e memórias de explosões antigas, aparece nos céus como uma assombração gravitacional.',
    accentColor: '#c084fc',
  },
  {
    id: 'chicxulub',
    name: 'Chicxulub, O Exterminador',
    classification: 'Chefe',
    waveAppearance: 'Ondas 10, 20, 30... (Ciclo aleatório)',
    hp: '140 na Onda 10 (dobra a cada 10 ondas)',
    damage: '14 (T-Rex) · 15 (Raptor) · 18 (Tricerátops) · 25 (Contato)',
    gameplayDescription:
      'Patrulha de um lado ao outro no topo da arena lançando almas flamejantes de Tiranossauros. Também invoca espíritos de Raptores que saltam pelo chão e Tricerátopos fantasmas em disparada reta.',
    loreDescription:
      'Um pedaço colossal da rocha que encerrou a Era Mesozoica, reerguido no espaço profundo com um ecossistema inteiro petrificado em sua crosta. Vulcões ativos, palmeiras ancestrais e espíritos inquietos de dinossauros marcham sobre suas costas enquanto o colosso busca repetir a extinção.',
    accentColor: '#f59e0b',
  },
];
