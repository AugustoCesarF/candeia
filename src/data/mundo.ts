// ============================================================
// Sistema de Memórias, Três Caminhos e A Verdade — Candeia SMP
// ============================================================

export interface MemoryPath {
  id: string;
  title: string;
  subtitle: string;
  paragraphs: string[];
  riskLevel: string;
}

export const memorySystemIntro = [
  "Todas as raças foram submetidas ao Grande Selamento.",
  "Consequentemente, todos os jogadores começam com suas memórias fragmentadas.",
  "Entretanto, existe uma exceção importante: cada raça possui um líder. Os líderes sobreviveram ao apagamento de maneira diferente dos demais integrantes de seus povos. Suas memórias estão mais completas, mas isso não significa que conheçam toda a verdade sobre Candeia.",
];

export const memoryPaths: MemoryPath[] = [
  {
    id: 'ritual-restauracao',
    title: 'Primeiro Caminho — O Ritual da Restauração',
    subtitle: 'Restauração através dos Anjos',
    paragraphs: [
      "Os anjos possuem conhecimentos antigos relacionados à restauração das lembranças.",
      "Um jogador poderá encontrar um anjo e solicitar a realização do Ritual da Restauração.",
      "O ritual permite recuperar fragmentos de seu passado.",
    ],
    riskLevel: 'Rito Sagrado',
  },
  {
    id: 'rompimento-veu',
    title: 'Segundo Caminho — O Rompimento do Véu',
    subtitle: 'O encontro com A Verdade',
    paragraphs: [
      "Um jogador poderá tentar romper o Véu que envolve este mundo.",
      "Esse é o caminho mais perigoso.",
      "Existe uma grande possibilidade de encontrar a entidade conhecida como A VERDADE, considerada o Deus daquele mundo.",
      "Encontrá-la não significa compreender seus propósitos ou sobreviver às consequências do encontro.",
    ],
    riskLevel: 'Perigo Extremo',
  },
  {
    id: 'linhagem',
    title: 'Terceiro Caminho — A Linhagem',
    subtitle: 'A busca pelo líder racial',
    paragraphs: [
      "Cada raça possui fragmentos de sua história.",
      "O jogador deverá investigar sua própria origem, descobrir costumes, tradições e registros antigos.",
      "A investigação poderá conduzi-lo ao líder de sua raça.",
      "Os líderes possuem lembranças mais completas e poderão auxiliar os integrantes de sua linhagem na reconstrução de suas memórias.",
    ],
    riskLevel: 'Investigação de Origem',
  },
];

export const truthSectionData = {
  title: 'A Verdade',
  subtitle: 'O Deus deste Mundo',
  intro: [
    "Considerada o Deus deste mundo, A Verdade permanece além da compreensão mortal.",
    "Sua verdadeira natureza, aparência, intenções e origem ainda são desconhecidas.",
  ],
  clues: [
    "A Verdade está ligada à estrutura da realidade.",
    "O rompimento do Véu pode conduzir até ela.",
    "Seu encontro é um acontecimento extremamente perigoso.",
    "Ela possui uma relação desconhecida com as memórias e o selamento.",
    "Não se sabe se sua existência representa salvação, punição ou algo completamente diferente.",
  ],
};
