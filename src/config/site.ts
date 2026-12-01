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
  /** URL de download do modpack completo para CurseForge / Prism Launcher */
  modpackCurseUrl: "https://mega.nz/file/b3RjwYLS#X9bFc3foJLiVQCN787-AyRAfSwMVbQlrpMOFi-pLcLo",
  /** URL de download apenas da pasta mods para instalação manual */
  modpackModsUrl: "https://mega.nz/file/e3xmCJSb#pUlgnBG4ivKIkrF54LK0Vl56LbatleVF72V93M9mdLU",
  /** URL principal de download do modpack oficial */
  modpackUrl: "https://mega.nz/file/b3RjwYLS#X9bFc3foJLiVQCN787-AyRAfSwMVbQlrpMOFi-pLcLo",
  /** Rótulo de versão exibido na página de download */
  modpackVersion: "Novo Modpack Oficial",
  /** Feature flag: mural de mensagens (salvo em localStorage) */
  enableMessageBoard: true,
} as const;

export type SiteConfig = typeof siteConfig;
