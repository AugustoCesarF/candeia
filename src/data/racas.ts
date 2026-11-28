// ============================================================
// Dados das 14 raças (Races Reborn) — Candeia RP
// Para adicionar uma raça, adicione um objeto ao array.
// ============================================================

export type RaceRole = 'Combate' | 'Exploração' | 'Mineração/Construção' | 'Furtivo' | 'Sobrevivência';

export interface Race {
  number: number;
  name: string;
  slug: string;
  color: string;
  tagline: string;
  raceClass: string;
  size: string;
  hearts: number;
  movement: string;
  description: string;
  pros: string[];
  cons: string[];
  roles: RaceRole[];
  tips?: string[];
}

export const races: Race[] = [
  {
    number: 1, name: "Humano", slug: "humano", color: "#e8c15a",
    tagline: "Um começo equilibrado", raceClass: "Sobrevivência clássica",
    size: "1,0x", hearts: 10, movement: "Normal",
    description: "A experiência clássica do Minecraft, sem bônus nem desvantagens especiais.",
    pros: ["Atributos equilibrados", "Sem fraquezas especiais"],
    cons: ["Sem habilidade racial", "Sem traços aprimorados"],
    roles: ["Sobrevivência"],
  },
  {
    number: 2, name: "Vampiro", slug: "vampiro", color: "#e8638a",
    tagline: "Abrace a noite", raceClass: "Caçador noturno",
    size: "1,0x", hearts: 10, movement: "Normal",
    description: "Cace à noite e se recupere em combate. Planeje suas viagens em torno da luz do sol e da fome.",
    pros: ["Roubo de vida e velocidade à noite", "Forma de morcego [R] (custa fome)"],
    cons: ["A luz do sol queima", "Não pode lutar nem minerar como morcego"],
    roles: ["Combate"],
  },
  {
    number: 3, name: "Gigante", slug: "gigante", color: "#72d4b4",
    tagline: "Domine os demais", raceClass: "Lutador corpo a corpo pesado",
    size: "2,5x", hearts: 15, movement: "−25%",
    description: "Controle as lutas com alcance e socos poderosos, mas construa um mundo grande o bastante para você.",
    pros: ["+3 de alcance de bloco e +2 de alcance corpo a corpo", "Socos 4x mais fortes com repulsão"],
    cons: ["Movimento e ataques mais lentos", "Precisa de passagens maiores"],
    roles: ["Combate"],
  },
  {
    number: 4, name: "Elfo", slug: "elfo", color: "#85dc72",
    tagline: "Ágil e preciso", raceClass: "Lutador à distância móvel",
    size: "1,0x", hearts: 8, movement: "+20%",
    description: "Escolha sua posição de tiro: ficar parado prepara um disparo de arco mais forte.",
    pros: ["Projéteis rápidos e precisos", "Mira firme; 10% de bônus de saque"],
    cons: ["Menos vida", "Apenas 8 corações"],
    roles: ["Combate"],
  },
  {
    number: 5, name: "Anão", slug: "anao", color: "#dba66a",
    tagline: "Nascido sob a montanha", raceClass: "Minerador e construtor",
    size: "0,8x", hearts: 10, movement: "−15%",
    description: "Um minerador robusto que troca velocidade de viagem por escavação eficiente e proteção.",
    pros: ["+40% de mineração e +4 de armadura", "33% de minérios extras"],
    cons: ["Movimento mais lento", "15% mais lento a pé"],
    roles: ["Mineração/Construção"],
  },
  {
    number: 6, name: "Povo do Mar", slug: "povo-do-mar", color: "#5fcde6",
    tagline: "Em casa nas profundezas", raceClass: "Explorador do oceano",
    size: "1,0x", hearts: 10, movement: "Água +60%",
    description: "Faça do oceano o seu lar. Leve água ao atravessar terra firme.",
    pros: ["90s de ar em terra; Pulmões d'água", "Mineração normal debaixo d'água"],
    cons: ["Sufoca em terra firme", "20% mais lento em terra"],
    roles: ["Exploração"],
  },
  {
    number: 7, name: "Demônio", slug: "demonio", color: "#f07a58",
    tagline: "Forjado em chamas", raceClass: "Sobrevivente do Nether",
    size: "1,0x", hearts: 10, movement: "Normal",
    description: "Armazene calor para ataques mais fortes e flamejantes. Água e chuva queimam e esfriam você.",
    pros: ["À prova de fogo e dano do Nether", "Armazena calor para golpes flamejantes"],
    cons: ["A água queima", "Água e chuva drenam o calor"],
    roles: ["Combate", "Sobrevivência"],
  },
  {
    number: 8, name: "Anjo", slug: "anjo", color: "#f0e08a",
    tagline: "Uma bênção dos céus", raceClass: "Caçador de mortos-vivos",
    size: "1,0x", hearts: 8, movement: "Normal",
    description: "Plane acima do perigo e enfraqueça os mortos-vivos por perto com sua presença.",
    pros: ["+50% de dano contra mortos-vivos e planar", "Aura enfraquece mortos-vivos"],
    cons: ["Menos vida", "Agache para parar de planar"],
    roles: ["Combate", "Exploração"],
  },
  {
    number: 9, name: "Aracnídeo", slug: "aracnideo", color: "#b995e0",
    tagline: "Sinta cada passo", raceClass: "Escalador e batedor",
    size: "1,0x", hearts: 8, movement: "Sol −20%",
    description: "Escale paredes e sinta ameaças em movimento. A sombra é sua amiga.",
    pros: ["Escala paredes e ignora teias", "Imune a veneno e sente inimigos"],
    cons: ["A luz do sol te deixa lento", "Fique parado para sentir inimigos"],
    roles: ["Exploração", "Furtivo"],
  },
  {
    number: 10, name: "Slime", slug: "slime", color: "#7fe35c",
    tagline: "Dobre, recupere, sobreviva", raceClass: "Sobrevivente ágil",
    size: "0,5x", hearts: 6, movement: "Normal",
    description: "Um corpo pequeno e saltitante que se recupera rápido entre os golpes.",
    pros: ["Cura 1 coração a cada 2s", "Corpo pequeno e quedas com quique"],
    cons: ["Fogo causa dano dobrado", "A cura pausa ao ser ferido"],
    roles: ["Sobrevivência"],
  },
  {
    number: 11, name: "Filho do Gelo", slug: "filho-do-gelo", color: "#8fd8f2",
    tagline: "O frio é o seu lar", raceClass: "Lutador de clima frio",
    size: "1,0x", hearts: 10, movement: "Neve +20%",
    description: "Prospere no frio, congele inimigos e atravesse a água sobre gelo temporário.",
    pros: ["Imune a congelamento e trilhas de gelo", "Agache para congelar a água"],
    cons: ["O calor enfraquece a comida", "Comida restaura só metade no calor"],
    roles: ["Combate", "Exploração"],
  },
  {
    number: 12, name: "Golem", slug: "golem", color: "#cfcfb8",
    tagline: "Feito para resistir", raceClass: "Sobrevivente blindado",
    size: "1,15x", hearts: 15, movement: "−20%",
    description: "Troque comida por materiais de reparo. Armadura resistente não substitui um estoque de metal.",
    pros: ["+6 de armadura e corpo robusto", "Use metais para reparar"],
    cons: ["Sem cura natural", "Afunda e sofre o dobro de dano por afogamento"],
    roles: ["Sobrevivência", "Combate"],
  },
  {
    number: 13, name: "Dríade", slug: "driade", color: "#6fcf6f",
    tagline: "Enraizada na natureza", raceClass: "Colonizadora da floresta",
    size: "1,0x", hearts: 10, movement: "Plantas: até +30%",
    description: "Cultive plantações próximas e se enraíze em solo natural para se recuperar.",
    pros: ["Plantas variadas aumentam os atributos", "Plantações próximas crescem mais rápido"],
    cons: ["Fogo causa +50% de dano", "Mover-se quebra o enraizamento"],
    roles: ["Sobrevivência", "Mineração/Construção"],
  },
  {
    number: 14, name: "Espectro", slug: "espectro", color: "#a3a4e8",
    tagline: "Um sussurro no escuro", raceClass: "Infiltrador frágil",
    size: "1,0x", hearts: 6, movement: "Baixa gravidade",
    description: "Use a escuridão e fases curtas para passar por obstáculos. Evite lutas diretas.",
    pros: ["Silencioso e difícil de detectar", "Dash de fase de 5 blocos [R]"],
    cons: ["Metade da proteção da armadura", "Recarregue o espírito no escuro"],
    roles: ["Furtivo"],
  },
];

export const allRoles: RaceRole[] = [
  'Combate', 'Exploração', 'Mineração/Construção', 'Furtivo', 'Sobrevivência'
];
