// ============================================================
// Aquilo que foi Esquecido — Mistérios e Descobertas
// ============================================================

export interface MysteryItem {
  id: string;
  number: string;
  title: string;
  whisper: string;
}

export const mysteriesTitle = "Aquilo que foi Esquecido";
export const mysteriesSubtitle = "Perguntas que ecoam através das rachaduras do Véu. As respostas não foram deixadas em livros — precisarão ser descobertas dentro de Candeia.";

export const initialMysteries: MysteryItem[] = [
  {
    id: 'origem-candeia',
    number: 'MISTÉRIO I',
    title: 'A verdadeira origem de Candeia',
    whisper: 'Por que apenas esta cidade permaneceu de pé no Planalto de Cobre após o apagamento das eras?',
  },
  {
    id: 'guerra-coroas',
    number: 'MISTÉRIO II',
    title: 'A Guerra das Coroas',
    whisper: 'O que realmente desencadeou o conflito entre a Hoste Celeste e a Corte Abissal — e qual foi o seu desfecho?',
  },
  {
    id: 'grande-selamento',
    number: 'MISTÉRIO III',
    title: 'O Grande Selamento',
    whisper: 'Quem esteve presente no Pacto do Último Véu e qual foi o verdadeiro preço pago por cada raça?',
  },
  {
    id: 'dez-mandamentos',
    number: 'MISTÉRIO IV',
    title: 'Os Dez Mandamentos',
    whisper: 'Onde descansam os dez selos abissais e quais leis sobrenaturais ainda aguardam para despertar?',
  },
  {
    id: 'primeira-chama',
    number: 'MISTÉRIO V',
    title: 'A Primeira Chama',
    whisper: 'Se a chama não consome combustível comum e se alimenta de lembranças, o que acontece quando ela se enfraquece?',
  },
  {
    id: 'poco-de-fogo',
    number: 'MISTÉRIO VI',
    title: 'O Poço de Fogo',
    whisper: 'O que arde nas profundezas abaixo da cidade iluminada de Candeia?',
  },
  {
    id: 'antigos-lideres',
    number: 'MISTÉRIO VII',
    title: 'A identidade dos antigos líderes',
    whisper: 'Como os representantes de cada raça preservaram suas memórias enquanto seus povos tudo esqueceram?',
  },
  {
    id: 'enfraquecimento-veu',
    number: 'MISTÉRIO VIII',
    title: 'O enfraquecimento do Véu',
    whisper: 'O que está rompendo as fronteiras entre os domínios e trazendo recém-chegados sem memória?',
  },
  {
    id: 'natureza-verdade',
    number: 'MISTÉRIO IX',
    title: 'A verdadeira natureza de A Verdade',
    whisper: 'Por trás do Portão: salvação, punição ou algo que mente humana nenhuma suportaria compreender?',
  },
];
