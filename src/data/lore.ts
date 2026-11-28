// ============================================================
// Dados da Lore — O mundo que sussurra
// Para adicionar um novo capítulo, adicione um objeto ao array.
// ============================================================

export interface LoreChapter {
  id: string;
  number: number;
  title: string;
  /** Rótulo curto para a barra de progresso */
  label: string;
  paragraphs: string[];
  /** Estilo visual do capítulo (usado para backgrounds e efeitos) */
  mood: 'warm' | 'veil' | 'collapse' | 'candle';
}

export const loreTitle = "O mundo que sussurra";
export const loreEpigraph = "Nem tudo aquilo que vive pode ser visto. Nem tudo aquilo que está morto deixou de existir.";

export const loreChapters: LoreChapter[] = [
  {
    id: 'prologo',
    number: 1,
    title: 'Antes do desconhecido',
    label: 'Prólogo',
    mood: 'warm',
    paragraphs: [
      "Durante muito tempo, o mundo conheceu apenas a humanidade.",
      "As civilizações cresceram, reinos foram estabelecidos e diferentes povos construíram suas próprias culturas. Castelos, fortalezas e vilarejos dividiam espaço com grandes cidades, fábricas, máquinas e tecnologias que transformavam lentamente a sociedade.",
      "Era um mundo de contrastes. Enquanto alguns ainda viviam sob tradições antigas, outros buscavam progresso por meio da ciência, da engenharia e do conhecimento.",
      "A magia era conhecida principalmente através de antigas práticas e tradições, mas nem tudo aquilo que recebia esse nome era compreendido.",
      "Existiam histórias sobre criaturas que caminhavam entre os homens, povos que desapareceram e acontecimentos que desafiavam qualquer explicação racional.",
      "Vampiros, lobisomens, anjos, demônios, anões e outros seres apareciam em lendas, registros antigos e relatos considerados fantasiosos.",
      "Poucos acreditavam que essas histórias possuíam alguma origem verdadeira.",
      "As gerações cresceram sem conhecer esses povos. A humanidade permaneceu como a única raça presente no mundo conhecido, enquanto aquilo que existia antes foi esquecido.",
      "Mas algumas coisas não desaparecem simplesmente porque deixaram de ser lembradas.",
    ],
  },
  {
    id: 'veu',
    number: 2,
    title: 'O Véu',
    label: 'O Véu',
    mood: 'veil',
    paragraphs: [
      "Entre a realidade conhecida e aquilo que não deveria existir, há uma separação invisível.",
      "Uma barreira que mantém o mundo em sua ordem natural e impede que coisas desconhecidas interfiram na existência humana.",
      "Durante séculos, essa separação permaneceu intacta.",
      "Os acontecimentos inexplicáveis eram raros, tratados como coincidências, superstições ou histórias inventadas.",
      "Entretanto, o desconhecido nunca esteve completamente ausente.",
      "Havia algo além daquilo que os olhos podiam alcançar.",
      "E, sem que a humanidade percebesse, essa separação estava prestes a desaparecer.",
    ],
  },
  {
    id: 'colapso',
    number: 3,
    title: 'O Colapso',
    label: 'O Colapso',
    mood: 'collapse',
    paragraphs: [
      "Em um determinado momento, o impossível aconteceu.",
      "O véu foi rompido.",
      "A realidade começou a apresentar falhas. O mundo conhecido deixou de obedecer às próprias regras. Lugares, acontecimentos e lembranças foram atingidos por algo que ninguém conseguia compreender.",
      "O que aconteceu naquele momento permanece desconhecido.",
      "Não houve tempo para encontrar respostas.",
      "Tudo aquilo que a humanidade conhecia começou a desaparecer.",
      "E então, tudo mudou.",
    ],
  },
  {
    id: 'candeia',
    number: 4,
    title: 'Candeia',
    label: 'Candeia',
    mood: 'candle',
    paragraphs: [
      "Não havia cidades conhecidas, governos estabelecidos ou uma sociedade pronta para recebê-los.",
      "Apenas indivíduos tentando compreender onde estavam e como haviam chegado até ali.",
      "As lembranças eram incompletas. Muitos não conseguiam recordar detalhes de suas vidas anteriores. Outros carregavam recordações desconexas, sensações familiares e perguntas que não conseguiam responder.",
      "Com o passar do tempo, algumas pessoas começaram a perceber que nem todos eram exatamente aquilo que acreditavam ser.",
      "Histórias consideradas impossíveis pareciam ganhar um novo significado.",
      "Agora, diante de um território desconhecido, resta aos recém-chegados estabelecer suas próprias comunidades, construir suas casas, formar relações e encontrar maneiras de sobreviver.",
      "Talvez seja possível reconstruir aquilo que foi perdido.",
      "Talvez seja possível descobrir quem realmente são.",
      "Mas algumas perguntas continuam sem resposta.",
      "O que aconteceu com o mundo antigo?",
      "Por que foram trazidos até Candeia?",
      "E o que existe além daquilo que conseguiram enxergar?",
      "Por enquanto, não existem respostas.",
      "Existe apenas um novo mundo.",
      "E a oportunidade de começar novamente.",
    ],
  },
];
