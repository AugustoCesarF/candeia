# CANDEIA RP · Portal Oficial e Enciclopédia

> *"Um mundo onde nem tudo que existe deveria existir."*

Portal imersivo oficial do **CANDEIA RP**: uma experiência web cinematográfica para um universo de roleplay em Minecraft com raças personalizadas (*mod Races Reborn*) e lore autoral mística. O portal une duas propostas essenciais:
1. **Landing Cinematográfica:** narrativa em *scroll storytelling* com transição visual da luz quente da candeia contra a ruptura roxa do véu.
2. **Enciclopédia & Wiki Viva:** catálogo completo das 14 raças, comparador interativo lado a lado, fichas com estética de dossiê/arquivo, e hub de categorias do universo.

---

## 🛠️ Stack Tecnológica

- **Core:** [React 19](https://react.dev/), [Vite 8](https://vitejs.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Estilização:** [Tailwind CSS v4](https://tailwindcss.com/) com design system customizado via variáveis CSS e paleta temática dark fantasy
- **Storytelling & Animações:**
  - [GSAP 3](https://gsap.com/) + **ScrollTrigger** para a sequência narrativa dos 4 capítulos
  - [Lenis](https://github.com/darkroomengineering/lenis) para *smooth scrolling* inercial de alta fidelidade
  - [Framer Motion](https://www.framer.com/motion/) para transições de rotas, microinterações, filtros de catálogo e modais
- **Roteamento:** [React Router v7](https://reactrouter.com/) (configurado com `HashRouter` para compatibilidade universal em hospedagens estáticas como GitHub Pages)
- **Qualidade de Código:** [Oxlint](https://oxc.rs/docs/guide/usage/linter.html) (análise estática ultrarrápida, 0 erros e 0 warnings)

---

## 🚀 Como Rodar o Projeto Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) versão 18+ ou superior.
- Gerenciador de pacotes `npm` (ou `pnpm` / `yarn`).

### Instalação
```bash
# Clone ou acesse o diretório do projeto
cd Candeia

# Instale as dependências
npm install
```

### Comandos Disponíveis
```bash
# Iniciar servidor de desenvolvimento (HMR ativo)
npm run dev

# Executar checagem de tipos (tsc) e compilar para produção (Vite)
npm run build

# Executar o linter (Oxlint)
npm run lint

# Visualizar localmente o build gerado em /dist
npm run preview
```

---

## 📁 Estrutura de Pastas e Assets

```
candeia/
├── public/
│   ├── brand/
│   │   ├── candeia-key-art.png      # Arte principal horizontal do Hero
│   │   ├── candeia-logo-roxo.png    # Logo roxo para OG / Redes / Seção Sobre
│   │   └── candeia-welcome.png     # Arte de boas-vindas da comunidade
│   ├── download/
│   │   └── MODPACK_CURSE_otimizado.zip # Pacote oficial do modpack (4.2 MB)
│   ├── audio/
│   │   └── ambiente.mp3             # Música ambiente opcional (reprodução após clique)
│   ├── racas/
│   │   └── <slug>.png               # Imagem individual de cada raça (ex: elfo.png, ogro.png)
│   └── favicon.svg                  # Ícone de candeia/chama para a aba do navegador
├── reference/
│   └── racas-guia.html              # Guia e protótipo de referência original
├── src/
│   ├── components/
│   │   ├── atmosphere/              # Brasas em canvas (Embers) e luz do cursor (CursorLight)
│   │   ├── encyclopedia/            # Cards de categorias e painel de busca global (Ctrl+K)
│   │   ├── layout/                  # Navbar, Footer, SeasonBanner, Layout geral
│   │   ├── races/                   # Cards 3D de raças com carimbo de dossiê
│   │   └── ui/                      # Breadcrumbs, Toasts de notificação
│   ├── config/
│   │   └── site.ts                  # Configurações globais e editáveis do site
│   ├── data/
│   │   ├── enciclopedia.ts          # Categorias do universo (liberadas e seladas)
│   │   ├── lore.ts                  # Capítulos da narrativa em texto integral
│   │   ├── menu.ts                  # Itens de navegação do menu superior
│   │   └── racas.ts                 # Ficha completa das 14 raças do mod Races Reborn
│   ├── hooks/                       # useAmbientAudio, useSmoothScroll, useReducedMotion
│   ├── pages/                       # Home, Lore, Enciclopedia, Racas, RacaDetail, Download, 404
│   └── styles/
│       └── globals.css              # Variáveis CSS, tipografia Cinzel/Spectral e efeitos
└── vite.config.ts                   # Chunks otimizados e plugins Vite
```

---

## ⚙️ Como Editar Conteúdo

Todo o conteúdo dinâmico e textual do site foi desacoplado da camada de apresentação em arquivos TypeScript estritamente tipados:

### 1. Controle do Portão da Verdade (`src/config/portal.ts`)
O site inicia obrigatoriamente **selado (`LOCKED`)**:
```ts
export const PORTAL_UNLOCKED = false;
```
- **Estado `LOCKED` (`false`):** Exibe apenas **O Portão da Verdade** na página inicial (`/`) e permite acesso exclusivo a `/download`. Todas as outras rotas (lore, trailer, raças, líderes, mandamentos, mistérios) são bloqueadas diretamente no roteador.
- **Para liberar manualmente (`UNLOCKED`):** Altere `PORTAL_UNLOCKED = true` em `src/config/portal.ts`, execute `npm run build` e publique o commit. Não há desbloqueio automático por data, horário ou ações de usuários.

### 2. Configurações Globais (`src/config/site.ts`)
Edite este arquivo para alterar:
- `siteName`, `tagline`, `subtitle`.
- `seasonLabel`: se preenchido (ex: `"Temporada 1 · 2026"`), exibe automaticamente o banner fino no topo com chama animada; se vazio (`""`), oculta o banner.
- `serverIp`: se informado, ativa o botão "Entrar no servidor" com cópia de IP via clique e notificação Toast.
- `discordUrl`, `instagramUrl`, `youtubeUrl`: se vazios, os botões e links de redes sociais são omitidos de forma limpa.
- `ambientAudio`: caminho para a faixa musical; caso o arquivo não exista, o botão de áudio é ocultado sem quebrar a UI.
- `modpackCurseUrl`, `modpackModsUrl` e `modpackVersion`: links externos e rótulo exibidos na rota `/download`.

### 2. Capítulos da Lore (`src/data/lore.ts`)
Para editar os textos da história cinematográfica ou adicionar novos parágrafos:
- Altere os textos do Prólogo e dos Capítulos 2, 3 e 4.
- As mudanças são refletidas tanto no scroll interativo da página inicial quanto no modo de leitura estático em `/lore`.

### 3. Fichas de Raças (`src/data/racas.ts`)
Para atualizar ou balancear raças:
- Altere estatísticas numéricas (`tamanho`: 0.5 a 2.5, `coracoes`: 5 a 15, `velocidade`, `dano`).
- Modifique listas de `pros`, `contras`, `habilidades` e `dicas`.
- A cor primária da raça (`cor`) reflete dinamicamente nos reflexos, bordas e badges da página de detalhes.

### 4. Categorias da Enciclopédia (`src/data/enciclopedia.ts`)
- Para liberar uma categoria que hoje está como arquivo selado (ex: `faccoes` ou `locais`), mude a propriedade `status` de `"selada"` para `"liberada"`.
- Categorias seladas exibem visual de lacre místico, opacidade reduzida e tooltip indicativo.

---

## ➕ Como Adicionar uma Nova Página

1. Crie a página correspondente em `src/pages/MinhaPagina.tsx`.
2. Registre a rota em `src/App.tsx`:
   ```tsx
   <Route path="/minha-pagina" element={<MinhaPagina />} />
   ```
3. Adicione o link ao menu em `src/data/menu.ts`:
   ```ts
   { label: "Minha Página", path: "/minha-pagina" }
   ```

---

## 🚢 Publicação e Deploy

### GitHub Pages (Configuração Padrão)
O projeto utiliza `HashRouter` (`/#/racas`), garantindo que qualquer subdiretório (ex: `https://usuario.github.io/candeia/`) e links diretos funcionem sem erro 404 em servidores sem reescrita de URL.
1. Gere o build:
   ```bash
   npm run build
   ```
2. Envie o conteúdo da pasta `dist/` para a branch `gh-pages` (manualmente ou via GitHub Actions com `JamesIves/github-pages-deploy-action`).

### Vercel / Netlify / Cloudflare Pages
1. Conecte o repositório Git.
2. Defina os parâmetros de build:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Se desejar usar rotas sem hash (`/racas` em vez de `/#/racas`), basta alterar `HashRouter` para `BrowserRouter` em `src/main.tsx` e configurar o arquivo de reescrita da plataforma (`vercel.json` ou `_redirects`).

---

## 🔐 Backend Supabase, Contas, Painel Admin e PWA

### 1. Variáveis de Ambiente (`.env.example`)
- **Frontend (Vercel / `.env`):**
  - `VITE_SUPABASE_URL=https://neifpbcwhvzgfbdyrrwt.supabase.co`
  - `VITE_SUPABASE_ANON_KEY=<sua_chave_publica_anon_ou_publishable>`
- **Server-side apenas (NUNCA expor no frontend):**
  - `SUPABASE_URL=https://neifpbcwhvzgfbdyrrwt.supabase.co`
  - `SUPABASE_SERVICE_ROLE_KEY=<sua_service_role_key>`
  - `ADMIN_INITIAL_PASSWORD=<senha_forte_min_12_chars>`

### 2. Migrations SQL e Edge Function (`supabase/`)
Aplique as migrations em ordem no projeto Supabase (`neifpbcwhvzgfbdyrrwt`):
1. `supabase/migrations/202612020001_initial_schema.sql` (21 tabelas: `profiles`, `user_roles`, `roles`, `permissions`, `role_permissions`, `characters`, `character_images`, `races`, `race_leaders`, `posts`, `comments`, `reactions`, `follows`, `notifications`, `news_categories`, `news`, `reports`, `moderation_actions`, `audit_logs`, `site_settings`, `portal_events` — com `portal_unlocked = false` por padrão e Realtime habilitado).
2. `supabase/migrations/202612020002_rls_and_rpcs.sql` (RLS estrito em todas as tabelas, proteção do SUPERADMIN principal, trigger de novo cadastro forçando `MEMBER`, RPC `set_portal_state(unlock)` e buckets Storage com limites de MIME/tamanho).
3. Implante `supabase/functions/admin-actions/index.ts` para ações administrativas privilegiadas (`send_password_reset`, `delete_user`).

### 3. Criação Segura do SUPERADMIN Inicial (`candeia@admin.com`)
Execute localmente ou em pipeline seguro (após aplicar as migrations):
```bash
node scripts/seed-superadmin.mjs
```
O script cria `candeia@admin.com` com a senha de `ADMIN_INITIAL_PASSWORD`, atribui `SUPERADMIN`, exige troca de senha no primeiro acesso e registra o evento em `audit_logs`.

### 4. Acesso ao Painel e Controle do Portão
- Painel Administrativo privado: `/#/admin` (acessível apenas a contas autorizadas, inclusive enquanto o portão estiver `LOCKED`).
- Controle do Portão da Verdade: `/#/admin/portal` — botões **ABRIR PORTÃO** e **FECHAR PORTÃO** (protegidos por `manage_portal_state` no servidor via RPC + propagação em tempo real por Supabase Realtime).

### 5. Aplicativo Mobile (PWA)
- Manifesto: `public/manifest.webmanifest` (`CANDEIA` / `Candeia SMP`, `display: standalone`).
- Service Worker: `public/sw.js` (cache apenas de assets estáticos e imagens públicas; nunca faz cache de auth, API ou rotas `/admin`).
- Página de instalação e instruções Android/iOS: `/#/instalar`.

---

## ⚖️ Licença e Créditos

- Projeto sem fins lucrativos desenvolvido para a comunidade do Candeia RP.
- Minecraft é marca registrada da Mojang Studios / Microsoft Corporation.
- O sistema e balanceamento de raças são baseados no mod *Races Reborn*.
