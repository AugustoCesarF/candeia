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
  serverIp: "candeiasmp.enxada.io",
  /** Versão do Minecraft e Mod Loader do servidor */
  minecraftVersion: "1.21.1",
  neoforgeVersion: "21.1.265",
  /** URL do Discord. Se vazio, o ícone/botão do Discord é ocultado. */
  discordUrl: "",
  /** URL do Instagram. Se vazio, o ícone/botão do Instagram é ocultado. */
  instagramUrl: "",
  /** URL do YouTube. Se vazio, o ícone/botão do YouTube é ocultado. */
  youtubeUrl: "",
  /** Caminho para o áudio ambiente (relativo à pasta public) */
  ambientAudio: "/audio/ambiente.mp3",
  /** URL de download do modpack completo para CurseForge / Prism Launcher */
  modpackCurseUrl: "https://mega.nz/file/T3IigQ6J#vLGCSWIOb8D3nDXi7YZawMZI1yUGR8m7lXmqu_-uydE",
  /** URL de download apenas da pasta mods para instalação manual */
  modpackModsUrl: "https://mega.nz/file/Cn5nHZCL#1OPJNxbGGjzctnHqL4Nc5-GqlVCYBpit64hTdpO4fes",
  /** URL principal de download do modpack oficial */
  modpackUrl: "https://mega.nz/file/T3IigQ6J#vLGCSWIOb8D3nDXi7YZawMZI1yUGR8m7lXmqu_-uydE",
  /** Rótulo de versão exibido na página de download */
  modpackVersion: "Minecraft 1.21.1 · NeoForge 21.1.265",
  /** Feature flag: mural de mensagens (salvo em localStorage) */
  enableMessageBoard: true,
} as const;

export type SiteConfig = typeof siteConfig;
