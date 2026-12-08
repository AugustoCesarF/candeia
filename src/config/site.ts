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
  /** Arquivos visuais do Portão da Verdade (relativos à pasta public) */
  gateClosedImage: "/gate/portao-fechado.jpg",
  gateOpeningVideo: "/gate/abertura-portao.mp4",
  gateOpenEyeImage: "/gate/portao-olho-aberto.jpg",
  /** Vídeo e poster do Trailer Oficial (aprox. 33s, proporção 16:9) */
  trailerVideoUrl: "/video/candeia-trailer.mp4",
  trailerPosterUrl: "/brand/candeia-key-art.png",
  trailerTitle: "CANDEIA SMP — Trailer Oficial",
  trailerDurationLabel: "0:33",
  /** URL de download do modpack completo para CurseForge / Prism Launcher */
  modpackCurseUrl: "https://mega.nz/file/nmJ12QCQ#5Js2Er0Kb3K7Ygi_U-pesAtKgxBFS3KY5lvKXuFz0vU",
  /** URL de download apenas da pasta mods para instalação manual */
  modpackModsUrl: "https://mega.nz/file/WyYwSCYa#65Fal6s0gPuJoeYiju5o8nSucrZP3qemxY98PNifJwA",
  /** URL principal de download do modpack oficial */
  modpackUrl: "https://mega.nz/file/nmJ12QCQ#5Js2Er0Kb3K7Ygi_U-pesAtKgxBFS3KY5lvKXuFz0vU",
  /** Rótulo de versão exibido na página de download */
  modpackVersion: "Minecraft 1.21.1 · NeoForge 21.1.265",
  /** Feature flag: mural de mensagens (salvo em localStorage) */
  enableMessageBoard: true,
} as const;

export type SiteConfig = typeof siteConfig;
