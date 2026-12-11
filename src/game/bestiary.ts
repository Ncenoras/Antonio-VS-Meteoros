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
  especial: 'Lendária · Carta Amarela',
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
  feixe_expandido: {
    baseChance: 'Alta (Pool Comum · 77% base)',
    stackingRule: 'Acumula +20% no tamanho visual e na área de impacto dos disparos aliados.',
    loreAndTactics:
      'Lente colimadora de abertura larga que engrossa lasers, tiros de drones e estilhaços, facilitando acertar Carbonáceos velozes e alvos no limite da tela.',
  },
  laser_perfurante: {
    baseChance: 'Média (Pool Rara · 18% base)',
    stackingRule: 'Cada carta permite que o laser atravesse +1 inimigo adicional.',
    loreAndTactics:
      'Lente de cristal hiperdenso que impede o feixe de se dissipar no primeiro impacto, transformando colunas de meteoros em alvos fáceis.',
  },
  mira_cirurgica: {
    baseChance: 'Média (Pool Rara · 18% base)',
    stackingRule: 'Soma +5% de chance crítica (até 100%). Críticos causam +50% de dano base.',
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
      'Converte a energia restante do meteoro destruído em um leque de fragmentos azuis que varrem o campo ao redor automaticamente.',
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
  traje_compacto: {
    baseChance: 'Média (Pool Rara · 18% base)',
    stackingRule: 'Reduz o tamanho de Antonio e sua caixa de colisão em 10% multiplicativos (até 45% do tamanho original), mantendo velocidade e salto intactos.',
    loreAndTactics:
      'Compressão gravitacional aplicada apenas ao traje espacial. Diminui o perfil exposto de Antonio para passar com folga entre projéteis, correntes e raios dos chefes.',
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
  colheita_critica: {
    baseChance: 'Baixa (Pool Épica · 5% base)',
    stackingRule: 'Concede +25% de XP extra por carta sempre que um inimigo ou chefe for destruído com dano crítico.',
    loreAndTactics:
      'Condensador de plasma que cristaliza o excesso de impacto crítico em experiência direta, acelerando drasticamente os níveis em builds de acerto crítico.',
  },
  descarga_em_cadeia: {
    baseChance: 'Baixa (Pool Épica · 5% base)',
    stackingRule:
      'Adiciona +10% de chance de laser sobrecarregado (até 100%) e +1 salto de raio adicional (50% do dano base por salto). Em um Trio, o bônus dobra para +20% de chance e +2 raios.',
    loreAndTactics:
      'Capacitor de arco voltaico acoplado ao canhão de Antonio. Lasers sobrecarregados descarregam raios em cadeia de um meteoro para o próximo em grupos densos; com a ficha Arco Paralisante, cada inimigo atingido pelo raio ainda fica paralisado por 0,5 segundo.',
  },
  estrela_restauracao: {
    baseChance: 'Estrela Cadente Vermelha (Vida) ou Amarela',
    stackingRule: 'Concedida ao acertar uma Estrela Cadente Vermelha ou Amarela. Restaura 20% da vida máxima.',
    loreAndTactics:
      'Poeira luminosa de cometa convertida em energia reparadora instantânea para estabilizar a base no meio da onda.',
  },
  estrela_vitalidade: {
    baseChance: 'Estrela Cadente Vermelha (Vida) ou Amarela',
    stackingRule: 'Concedida ao acertar uma Estrela Cadente Vermelha ou Amarela. Soma +10% à vida máxima atual.',
    loreAndTactics:
      'Fragmento de estrela escarlate que fortalece a carapaça energética da base para resistir aos impactos dos chefes.',
  },
  estrela_raridade: {
    baseChance: 'Estrela Cadente Azul (Sorte) ou Amarela',
    stackingRule: 'Concedida ao acertar uma Estrela Cadente Azul ou Amarela. Soma +6% de chance de cartas Raras.',
    loreAndTactics:
      'Um presságio cósmico favorável que sintoniza o arsenal de Antonio com cartas laranjas nos próximos níveis.',
  },
  estrela_epica: {
    baseChance: 'Estrela Cadente Azul (Sorte) ou Amarela',
    stackingRule: 'Concedida ao acertar uma Estrela Cadente Azul ou Amarela. Soma +4% de chance de cartas Épicas.',
    loreAndTactics:
      'Centelha de supernova raríssima que aumenta as chances de encontrar protótipos roxos ao subir de nível.',
  },
  estrela_fortuna: {
    baseChance: 'Estrela Cadente Verde (Passivos) ou Amarela',
    stackingRule: 'Concedida ao acertar uma Estrela Cadente Verde ou Amarela. Soma +10% às moedas ganhas ao final da partida.',
    loreAndTactics:
      'Núcleo luminoso de estrela cadente que catalisa recompensas espaciais extras quando Antonio retorna da missão.',
  },
  estrela_sabedoria: {
    baseChance: 'Estrela Cadente Verde (Passivos) ou Amarela',
    stackingRule: 'Concedida ao acertar uma Estrela Cadente Verde ou Amarela. Soma +10% aos ganhos de XP.',
    loreAndTactics:
      'Poeira estelar carregada de conhecimento antigo que acelera a evolução e o desbloqueio de cartas em cada partida.',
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
    waveAppearance: 'Onda 6+',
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
    waveAppearance: 'Onda 16+',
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
    waveAppearance: 'Onda 26+',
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
      'Meteoro híbrido resistente. Quando destruído, se divide em um meteoro de basalto triste e um meteoro de ferro feliz, mais rápidos, imunes por 0,5 segundo após surgirem e com metade da vida e do dano originais.',
    loreDescription:
      'Nascido da colisão impossível entre um fragmento de basalto vulcânico e uma placa de liga metálica espacial, o Mesossiderito carrega duas personalidades presas no mesmo corpo: o lado rochoso detesta cair na atmosfera, enquanto o lado metálico se diverte em cada queda — até se separarem em dupla.',
    accentColor: '#94a3b8',
  },
  {
    id: 'enstatito',
    name: 'Enstatito',
    classification: 'Meteoro',
    waveAppearance: 'Onda 36+',
    hp: '18',
    damage: '25 (Contato / Base)',
    gameplayDescription:
      'Entra visível na tela e ativa sua camuflagem óptica 1 segundo depois, distorcendo levemente o fundo atrás de si como vidro. Cada disparo recebido faz a camuflagem falhar por 0,2 segundos.',
    loreDescription:
      'Cristalizados sob calor extremo próximo a estrelas jovens, os Enstatitos possuem uma casca mineral translúcida de silicato que dobra a luz ao redor de seus corpos. Predadores pacientes de olhar reptiliano, eles aproveitam a própria refração cósmica para cruzar o céu quase invisíveis até o impacto.',
    accentColor: '#a3e635',
  },
  {
    id: 'eucrito',
    name: 'Eucrito',
    classification: 'Meteoro',
    waveAppearance: 'Onda 41+',
    hp: '22',
    damage: '10 (Bola de Magma + Incineração 2/s por 5s) · 30 (Contato / Base)',
    gameplayDescription:
      'Atirador vulcânico resistente que dispara bolas de magma contra Antonio. Tanto o contato quanto suas bolas de magma deixam Antonio com incineração (2 de dano por segundo durante 5 segundos), e ele é totalmente imune ao efeito de incineração causado pelo jogador.',
    loreDescription:
      'Fragmentos da crosta basáltica de antigos protoplanetas que nunca cessaram suas erupções. Cobertos por rocha escura fendida com rios de lava incandescente, os Eucritos carregam um calor tão extremo que qualquer chama lançada contra eles apenas se mistura à sua própria fornalha interna.',
    accentColor: '#fb923c',
  },
  {
    id: 'diogenito',
    name: 'Diogenito',
    classification: 'Meteoro',
    waveAppearance: 'Onda 51+',
    hp: '100',
    damage: '15 (Tiro Refletido) · 50 (Contato / Base)',
    gameplayDescription:
      'Colosso lento de rocha escura ultradensa com 100 de vida. Todo projétil aliado que o acerta causa dano normalmente, mas é refletido com brilho avermelhado diretamente contra Antonio causando 15 de dano, além de causar 50 de dano no contato ou impacto na base.',
    loreDescription:
      'Arrancados das profundezas abissais do manto de grandes asteroides diferenciados, os Diogenitos são monólitos de rocha negra cristalizada sob pressões esmagadoras. Sua superfície mineral escura funciona como um espelho gravitacional imperfeito, ricocheteando disparos de energia de volta em raios escarlates contra quem ousar atacá-los parado.',
    accentColor: '#ef4444',
  },
  {
    id: 'bolido',
    name: 'Bólido',
    classification: 'Meteoro',
    waveAppearance: 'Onda 61+',
    hp: '14',
    damage: '20 (Disparos de Luz) · 25 (Contato / Base)',
    gameplayDescription:
      'Meteoro super brilhante e extremamente veloz que detona espontaneamente no ar entre 25% e 75% da altura da tela, liberando uma rajada circular de disparos luminosos que causam 20 de dano ao atingir Antonio.',
    loreDescription:
      'Fragmentos estelares comprimidos por pressões impossíveis que incendeiam o céu como pequenos sóis em queda livre. Quando o atrito atmosférico atinge o ponto crítico em pleno voo, todo o núcleo se desintegra em feixes ofuscantes de luz para todos os lados.',
    accentColor: '#fde047',
  },
  {
    id: 'hoba',
    name: 'Hoba, A Muralha Plana',
    classification: 'Chefe',
    waveAppearance: 'Ondas 10, 20, 30... (Ciclo aleatório)',
    hp: '300 na Onda 10 (+50% a cada 10 ondas)',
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
    hp: '300 na Onda 10 (+50% a cada 10 ondas)',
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
    hp: '300 na Onda 10 (+50% a cada 10 ondas)',
    damage: '14 (T-Rex) · 15 (Pterossauro) · 18 (Tricerátops) · 25 (Contato)',
    gameplayDescription:
      'Patrulha de um lado ao outro no topo da arena lançando almas flamejantes de Tiranossauros. Também invoca Pterossauros fantasmas que voam baixo no céu — passe por baixo deles — e Tricerátopos em disparada reta pelo chão.',
    loreDescription:
      'Um pedaço colossal da rocha que encerrou a Era Mesozoica, reerguido no espaço profundo com um ecossistema inteiro petrificado em sua crosta. Vulcões ativos, palmeiras ancestrais e espíritos inquietos de dinossauros cruzam seu domínio enquanto o colosso busca repetir a extinção.',
    accentColor: '#f59e0b',
  },
  {
    id: 'chelyabinsk',
    name: 'Chelyabinsk, O Flashbang Natural',
    classification: 'Chefe',
    waveAppearance: 'Ondas 10, 20, 30... (Ciclo aleatório)',
    hp: '300 na Onda 10 (+50% a cada 10 ondas)',
    damage: '12 (Raios Guiados) · 13 (Clarão) · 25 (Contato)',
    gameplayDescription:
      'Gira continuamente pelo céu disparando rajadas de raios luminosos que saem em linha reta e logo passam a se curvar na direção de Antonio. Periodicamente concentra brilho intenso e explode como uma flashbang, deixando a tela inteira branca até retornar ao normal aos poucos.',
    loreDescription:
      'Um fragmento estelar hipercompactado que atravessou uma nebulosa superaquecida em velocidade absurda. Sem qualquer expressão além das frestas cegantes de luz branca que escapam pelos olhos e boca, Chelyabinsk irradia tanta energia que até os sensores orbitais perdem a imagem quando ele detona.',
    accentColor: '#fef08a',
  },
  {
    id: 'ensisheim',
    name: 'Ensisheim, O Prisioneiro',
    classification: 'Chefe',
    waveAppearance: 'Ondas 10, 20, 30... (Ciclo aleatório)',
    hp: '300 na Onda 10 (+50% a cada 10 ondas)',
    damage: '16 (Chicotada / Onda) · 25 (Impacto Ancorado)',
    gameplayDescription:
      'Meteoro acinzentado preso por grossas correntes que cobrem até sua boca, deixando apenas seus olhos amarelos visíveis. Alterna entre chicotadas rápidas de corrente contra Antonio e um golpe em que crava as correntes no chão e puxa o próprio corpo com tudo para esmagar o solo.',
    loreDescription:
      'Segundo lendas espaciais, antigas sentinelas cósmicas envolveram este bloco de ferro cinzento com correntes gravitacionais para conter sua fúria destrutiva. Séculos à deriva apenas transformaram sua prisão em armamento pesado: guiado só pelo brilho implacável dos olhos amarelos, Ensisheim transforma cada elo em chicote e âncora.',
    accentColor: '#facc15',
  },
  {
    id: 'willamette',
    name: 'Willamette, O Colosso de Ferro',
    classification: 'Chefe',
    waveAppearance: 'Ondas 10, 20, 30... (Ciclo aleatório)',
    hp: '300 na Onda 10 (+50% a cada 10 ondas)',
    damage: '14 (Nuvem Tóxica / Sucata) · 25 (Contato)',
    gameplayDescription:
      'Fornalha espacial exausta composta por placas de aço limpas e enferrujadas, com quatro chaminés traseiras que expelem fumaça contínua. Alterna entre soltar nuvens de fumaça para o topo da tela que despencam em locais variados com aviso prévio no chão, e disparar grandes parafusos, pregos e porcas que quicam 2 vezes no solo antes de cair para fora da tela.',
    loreDescription:
      'Construído ao redor de um colossal núcleo ferro-níquel corroído por eras de poeira oxidada, Willamette lembra uma antiga fábrica siderúrgica movida a carvão e cansaço. Suas olheiras enferrujadas refletem séculos operando sem descanso entre fornalhas estelares, despejando fuligem tóxica e toneladas de sucata pesada sobre qualquer planeta no caminho.',
    accentColor: '#ea580c',
  },
  {
    id: 'barringer',
    name: 'Barringer, O Titã Desértico',
    classification: 'Chefe',
    waveAppearance: 'Ondas 10, 20, 30... (Ciclo aleatório)',
    hp: '300 na Onda 10 (+50% a cada 10 ondas)',
    damage: '14 (Cacto) · 11 (Espinhos) · 25 (Investida Diagonal)',
    gameplayDescription:
      'Corpo arredondado de rocha arenosa dourada cercado por montanhas áridas e cactos. Dispara cactos logo abaixo de si que explodem em espinhos ao atingir o solo, executa mergulhos e subidas diagonais sem gerar ondas de choque e invoca uma Tempestade de Areia que inverte a direção de Antonio até a próxima tempestade ou sua derrota.',
    loreDescription:
      'Forjado pela colisão que rasgou uma cratera milenar no coração de um deserto escaldante, Barringer ergueu-se levando dunas, cânions alaranjados e cactos espinhosos incrustados em sua crosta arredondada. Quando desperta sua tempestade de areia, os ventos giram a bússola espacial ao contrário e confundem até os pilotos mais experientes.',
    accentColor: '#eab308',
  },
  {
    id: 'allende',
    name: 'Allende, O Enxame Fragmentado',
    classification: 'Chefe',
    waveAppearance: 'Ondas 10, 20, 30... (Ciclo aleatório)',
    hp: '300 na Onda 10 (+50% a cada 10 ondas)',
    damage: '14 (Meteoritos Bumerangue) · 22 (Queda) · 18 (No Chão)',
    gameplayDescription:
      'Grande meteoro escuro formado por cinco pedaços unidos, repletos de olhos e bocas espalhados pela crosta. Dispara pequenos meteoritos de longo alcance para todas as direções que retornam em efeito bumerangue para o chefe, e se separa em 5 fragmentos no céu que despencam um a um na direção de Antonio — pisar nos pedaços caídos no chão também causa dano até todos emergirem e se unirem novamente.',
    loreDescription:
      'Inspirado no lendário meteorito carbonáceo repleto de inclusões antigas como o próprio sistema solar, Allende nunca foi um corpo único — mas uma colônia consciente de estilhaços sombrios mantida coesa por gravidade abissal. Mesmo quando dividido em fragmentos pelo céu, seus múltiplos olhos e mandíbulas continuam caçando em perfeita sintonia.',
    accentColor: '#818cf8',
  },
];

export type CodexEventId =
  | 'gravidade_alterada'
  | 'tempestade_solar'
  | 'chuva_de_meteoros'
  | 'tempestade_de_areia'
  | 'estrela_vermelha'
  | 'estrela_azul'
  | 'estrela_verde'
  | 'estrela_amarela';

export interface EventBestiaryEntry {
  id: CodexEventId;
  name: string;
  classification: 'Evento de Onda' | 'Estrela Cadente';
  frequency: string;
  durationOrFormat: string;
  effectSummary: string;
  gameplayDescription: string;
  loreDescription: string;
  accentColor: string;
  timelineHint: string;
}

export const EVENT_BESTIARY_ENTRIES: EventBestiaryEntry[] = [
  {
    id: 'gravidade_alterada',
    name: 'Gravidade Alterada',
    classification: 'Evento de Onda',
    frequency: 'A cada 12–17 ondas (nunca em chefes)',
    durationOrFormat: '1 Onda inteira (3 variações)',
    effectSummary: 'Pulos leves (0,52x), pesados (1,78x) ou oscilantes',
    gameplayDescription:
      'Altera o campo gravitacional de toda a onda em uma de 3 variações: Gravidade Baixa (pulos muito mais altos e flutuantes, céu azulado), Gravidade Alta (pulos pesados e curtos, céu avermelhado) ou Gravidade Oscilante (alterna continuamente entre leve e pesada no decorrer da onda, mudando a cor do céu em tempo real).',
    loreDescription:
      'Anomalias magnéticas vindas de anãs brancas próximas distorcem temporariamente a massa ao redor da base orbital, exigindo adaptação imediata no ritmo dos saltos de Antonio.',
    accentColor: '#a855f7',
    timelineHint: 'Ícone com brilhinhos brancos na linha do tempo das ondas',
  },
  {
    id: 'tempestade_solar',
    name: 'Tempestade Solar',
    classification: 'Evento de Onda',
    frequency: 'A cada 12–17 ondas (nunca em chefes)',
    durationOrFormat: '1 Onda inteira',
    effectSummary: '2x XP em todos os meteoros abatidos',
    gameplayDescription:
      'Uma aurora solar dourada toma conta da atmosfera durante toda a onda, dobrando a experiência concedida por todos os meteoros destruídos. Combina perfeitamente com cartas de XP e abates críticos para subir vários níveis rapidamente.',
    loreDescription:
      'Erupções solares de alta energia ionizam a poeira espacial deixada pelos meteoros destruídos, transformando cada fragmento em plasma altamente concentrado para o traje de Antonio.',
    accentColor: '#f97316',
    timelineHint: 'Ícone com brilhinhos brancos na linha do tempo das ondas',
  },
  {
    id: 'chuva_de_meteoros',
    name: 'Chuva de Meteoros',
    classification: 'Evento de Onda',
    frequency: 'A cada 12–17 ondas (nunca em chefes)',
    durationOrFormat: '1 Onda inteira · Rajadas contínuas',
    effectSummary: '12 de dano ao atingir Antonio (aviso no chão)',
    gameplayDescription:
      'Durante toda a onda, rajadas de pequenos meteoros expressivos (felizes, tristes, bravos ou assustados) despencam verticalmente do céu. Uma coluna de alerta e um marcador circular no chão indicam exatamente onde cada meteoro vai cair — desviar evita o dano e não prejudica a base.',
    loreDescription:
      'Restos de um enxame de meteoroides menores que cruzam a órbita planetária em alta velocidade, brilhando em chamas alaranjadas ao atravessar a atmosfera superior.',
    accentColor: '#facc15',
    timelineHint: 'Ícone com brilhinhos brancos na linha do tempo das ondas',
  },
  {
    id: 'tempestade_de_areia',
    name: 'Tempestade de Areia',
    classification: 'Evento de Onda',
    frequency: 'A cada 12–17 ondas (nunca em chefes)',
    durationOrFormat: '1 Onda inteira',
    effectSummary: 'Inverte os controles de movimento de Antonio',
    gameplayDescription:
      'Uma tempestade de areia dourada varre toda a arena durante a onda inteira, invertendo a direção de movimento de Antonio e o guia abaixo dele exatamente como o ataque de Barringer, até a conclusão da onda.',
    loreDescription:
      'Ventos cósmicos carregados de poeira silicatada de crateras distantes distorcem os propulsores direcionais de Antonio por toda uma onda orbital, exigindo reflexos invertidos para desviar dos impactos.',
    accentColor: '#eab308',
    timelineHint: 'Ícone com brilhinhos brancos na linha do tempo das ondas',
  },
  {
    id: 'estrela_vermelha',
    name: 'Estrela Cadente Vermelha',
    classification: 'Estrela Cadente',
    frequency: '~1 a cada 3 ondas (ou Ficha Colheita Crítica)',
    durationOrFormat: '2 escolhas lendárias fixas',
    effectSummary: 'Upgrades de Vida (Luz Restauradora e Vigor Estelar)',
    gameplayDescription:
      'Cruza o céu em diagonal com rastro escarlate. Quando acertada por um disparo aliado, abre a seleção de cartas lendárias focadas em sobrevivência: Luz Restauradora (recupera 20% da vida máxima) e Vigor Estelar (+10% de vida máxima permanente).',
    loreDescription:
      'Um núcleo estelar pulsante de hidrogênio rubi cuja energia térmica pode ser canalizada diretamente para reparar e reforçar a blindagem do traje e da base.',
    accentColor: '#ef4444',
    timelineHint: 'Ícone de estrela na linha do tempo das ondas',
  },
  {
    id: 'estrela_azul',
    name: 'Estrela Cadente Azul',
    classification: 'Estrela Cadente',
    frequency: '~1 a cada 3 ondas (ou Ficha Colheita Crítica)',
    durationOrFormat: '2 escolhas lendárias fixas',
    effectSummary: 'Upgrades de Sorte (Presságio Dourado e Brilho Supernova)',
    gameplayDescription:
      'Atravessa o céu em alta velocidade com aura azul-celeste. Ao ser interceptada, oferece duas cartas lendárias voltadas à sorte: Presságio Dourado (+6% de chance de cartas Raras) e Brilho Supernova (+4% de chance de cartas Épicas).',
    loreDescription:
      'Fragmento de estrela gigante azul que emite ondas subespaciais capazes de sintonizar o terminal de melhorias de Antonio com equipamentos mais raros e poderosos.',
    accentColor: '#38bdf8',
    timelineHint: 'Ícone de estrela na linha do tempo das ondas',
  },
  {
    id: 'estrela_verde',
    name: 'Estrela Cadente Verde',
    classification: 'Estrela Cadente',
    frequency: '~1 a cada 3 ondas (ou Ficha Colheita Crítica)',
    durationOrFormat: '2 escolhas lendárias fixas',
    effectSummary: 'Upgrades Passivos (Fortuna Estelar e Sabedoria Cósmica)',
    gameplayDescription:
      'Deixa um rastro esmeralda brilhante pelo espaço. Quando atingida, concede a escolha entre dois upgrades lendários passivos: Fortuna Estelar (+10% de moedas recebidas no fim da partida) e Sabedoria Cósmica (+10% de ganhos de XP).',
    loreDescription:
      'Cometa raro rico em minerais luminescentes verdes e poeira primordial, extremamente valioso tanto para acelerar a experiência em combate quanto para financiar melhorias na Loja.',
    accentColor: '#22c55e',
    timelineHint: 'Ícone de estrela na linha do tempo das ondas',
  },
  {
    id: 'estrela_amarela',
    name: 'Estrela Cadente Amarela',
    classification: 'Estrela Cadente',
    frequency: '~1 a cada 3 ondas (ou Ficha Colheita Crítica)',
    durationOrFormat: '2 escolhas aleatórias entre todas as 6 lendárias',
    effectSummary: 'Mistura aleatória de Vida, Sorte ou Passivos',
    gameplayDescription:
      'A clássica estrela cadente dourada. Ao ser acertada pelos disparos de Antonio ou dos drones, sorteia 2 opções aleatórias entre todas as 6 cartas lendárias do jogo (Luz Restauradora, Vigor Estelar, Presságio Dourado, Brilho Supernova, Fortuna Estelar e Sabedoria Cósmica).',
    loreDescription:
      'Núcleo dourado de pureza estelar capaz de assumir qualquer propriedade energética, oferecendo recompensas imprevisíveis para virar o rumo da defesa planetária.',
    accentColor: '#facc15',
    timelineHint: 'Ícone de estrela na linha do tempo das ondas',
  },
];
