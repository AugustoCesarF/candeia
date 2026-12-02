// ============================================================
// Dados da Lore Oficial — Candeia SMP
// ============================================================

export interface LoreChapter {
  id: string;
  number: number;
  roman: string;
  title: string;
  /** Rótulo curto para navegação lateral */
  label: string;
  paragraphs: string[];
  /** Estilo visual do capítulo (usado para atmosfera e transições) */
  mood: 'silence' | 'crowns' | 'commandments' | 'sealing' | 'flame' | 'veil' | 'world';
}

export const loreTitle = "O mundo que sussurra";
export const loreEpigraph = "Nem tudo aquilo que vive pode ser visto. Nem tudo aquilo que está morto deixou de existir.";

export const loreChapters: LoreChapter[] = [
  {
    id: 'antes-do-silencio',
    number: 1,
    roman: 'I',
    title: 'Antes do Silêncio',
    label: 'Antes do Silêncio',
    mood: 'silence',
    paragraphs: [
      "Muito antes dos reinos conhecidos, o mundo era habitado por inúmeras raças.",
      "Humanos, anjos, demônios, feéricos, gigantes, anões, vampiros, licantropos e outros povos coexistiam.",
      "Cada raça possuía sua própria cultura, poderes, tradições e territórios.",
      "A convivência nem sempre foi pacífica.",
      "O poder despertou ambições, disputas e conflitos que ultrapassaram as fronteiras dos reinos.",
    ],
  },
  {
    id: 'guerra-das-coroas',
    number: 2,
    roman: 'II',
    title: 'A Guerra das Coroas',
    label: 'Guerra das Coroas',
    mood: 'crowns',
    paragraphs: [
      "Duas grandes forças se consolidaram ao longo das eras.",
      "A Hoste Celeste, formada por seres angelicais que defendiam a preservação da ordem.",
      "A Corte Abissal, formada por demônios que defendiam a autonomia de seus domínios e o poder de suas linhagens.",
      "Nenhum dos dois lados representava necessariamente o bem ou o mal.",
      "Com o tempo, a rivalidade se transformou em uma guerra que envolveu todas as raças.",
      "O conflito ficou conhecido como Guerra das Coroas.",
      "Reinos foram destruídos, civilizações desapareceram e antigas linhagens quase foram extintas.",
    ],
  },
  {
    id: 'dez-mandamentos',
    number: 3,
    roman: 'III',
    title: 'Os Dez Mandamentos',
    label: 'Dez Mandamentos',
    mood: 'commandments',
    paragraphs: [
      "Durante a ascensão da Corte Abissal, dez dos mais poderosos demônios receberam leis sobrenaturais capazes de alterar a realidade.",
      "Eles ficaram conhecidos como Os Dez Mandamentos.",
      "Cada um carregava uma lei e uma consequência.",
      "Seus poderes ultrapassavam a força física e podiam interferir na alma, na mente, na memória e na própria existência.",
      "Eles foram peças fundamentais durante a Guerra das Coroas.",
      "Suas histórias, identidades e poderes permaneceram envolvidos em mistério após o grande selamento.",
    ],
  },
  {
    id: 'grande-selamento',
    number: 4,
    roman: 'IV',
    title: 'O Grande Selamento',
    label: 'Grande Selamento',
    mood: 'sealing',
    paragraphs: [
      "A guerra enfraqueceu os limites da realidade.",
      "Diante da possibilidade de destruição completa, representantes das grandes raças estabeleceram o Pacto do Último Véu.",
      "Todas as raças seriam submetidas ao selamento.",
      "Anjos, demônios, humanos, vampiros, licantropos, anões, gigantes, feéricos e os demais povos seriam separados de suas antigas existências.",
      "Seus poderes seriam adormecidos.",
      "Suas histórias seriam apagadas.",
      "Suas lembranças seriam fragmentadas.",
      "Os Dez Mandamentos também foram submetidos ao selamento.",
      "O ritual utilizou a Primeira Chama como âncora.",
    ],
  },
  {
    id: 'primeira-chama',
    number: 5,
    roman: 'V',
    title: 'A Primeira Chama',
    label: 'Primeira Chama',
    mood: 'flame',
    paragraphs: [
      "Depois do selamento, restaram apenas vestígios da antiga civilização.",
      "No Planalto de Cobre, uma cidade permaneceu iluminada.",
      "Candeia.",
      "Construída sobre um antigo Poço de Fogo, a cidade preservava uma chama que parecia não consumir nenhum combustível conhecido.",
      "Dizia-se que aquela chama se alimentava de lembranças.",
      "A cidade tornou-se um dos últimos pontos de referência daquele continente.",
    ],
  },
  {
    id: 'rompimento-do-veu',
    number: 6,
    roman: 'VI',
    title: 'O Rompimento do Véu',
    label: 'Rompimento do Véu',
    mood: 'veil',
    paragraphs: [
      "Com o passar das eras, os selos começaram a enfraquecer.",
      "As fronteiras entre os domínios se tornaram instáveis.",
      "A realidade começou a se romper.",
      "Pessoas de diferentes origens foram conduzidas até Candeia.",
      "Algumas despertaram próximas à cidade. Outras apareceram em territórios distantes.",
      "Todos compartilhavam algo em comum:",
      "Haviam perdido partes de suas memórias.",
      "Muitos não sabiam sua origem, sua história ou sequer reconheciam completamente a própria raça.",
      "E assim começou uma nova era.",
    ],
  },
  {
    id: 'mundo-presente',
    number: 7,
    roman: 'VII',
    title: 'O Mundo Presente',
    label: 'O Mundo Presente',
    mood: 'world',
    paragraphs: [
      "Candeia é um continente aberto.",
      "Um território de reinos, vilas, castelos, florestas, montanhas, ruínas e civilizações.",
      "Os jogadores poderão construir suas próprias histórias, fundar reinos, explorar o continente, desenvolver profissões, estabelecer alianças e descobrir antigas verdades.",
      "A magia existe.",
      "As criaturas existem.",
      "Os mistérios existem.",
      "Mas nem todos sabem o que realmente aconteceu antes de chegarem.",
    ],
  },
];
