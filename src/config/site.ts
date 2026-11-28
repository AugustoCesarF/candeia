// ============================================================
// Configuração central do site Candeia RP
// Edite este arquivo para personalizar o site.
// ============================================================

export const siteConfig = {
  /** Nome exibido nos títulos grandes do site */
  siteName: "Candeia RP",
  /** Nome curto para títulos de aba e branding */
  shortName: "Candeia",
  /** Frase principal (tagline) */
  tagline: "Um mundo onde nem tudo que existe deveria existir.",
  /** Subtítulo usado no hero */
  subtitle: "O mundo que sussurra",
  /** Rótulo de temporada. Se vazio, o banner de temporada é ocultado. Ex.: "Temporada 1 · 2026" */
  seasonLabel: "",
  /** Link do banner de temporada (se seasonLabel não estiver vazio) */
  seasonLink: "",
  /** IP do servidor Minecraft. Se vazio, o botão "Entrar no servidor" é ocultado. */
  serverIp: "",
  /** URL do Discord. Se vazio, o ícone/botão do Discord é ocultado. */
  discordUrl: "",
  /** URL do Instagram. Se vazio, o ícone/botão do Instagram é ocultado. */
  instagramUrl: "",
  /** URL do YouTube. Se vazio, o ícone/botão do YouTube é ocultado. */
  youtubeUrl: "",
  /** Caminho para o áudio ambiente (relativo à pasta public) */
  ambientAudio: "/audio/ambiente.mp3",
  /** URL de download do modpack oficial */
  modpackUrl: "/download/MODPACK_CURSE_otimizado.zip",
  /** Tamanho formatado do modpack */
  modpackSize: "4.2 MB",
  /** Feature flag: mural de mensagens (salvo em localStorage) */
  enableMessageBoard: true,
} as const;

export type SiteConfig = typeof siteConfig;
