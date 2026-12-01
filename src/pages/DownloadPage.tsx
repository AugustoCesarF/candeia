import { useState } from 'react';
import { motion } from 'framer-motion';
import { siteConfig } from '../config/site';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { Toast } from '../components/ui/Toast';

const pageVariants = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
  exit: { opacity: 0, filter: 'blur(8px)', transition: { duration: 0.3 } },
};

export function DownloadPage() {
  const [activeTab, setActiveTab] = useState<'curseforge' | 'prism' | 'manual'>('curseforge');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const copyIp = () => {
    if (!siteConfig.serverIp) return;
    navigator.clipboard.writeText(siteConfig.serverIp).then(() => {
      setToastMsg(`IP do servidor copiado: ${siteConfig.serverIp}`);
      setToastVisible(true);
    });
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-5xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'Download Modpack' },
        ]} />

        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-[0.3em] text-[#f2a54a] font-semibold mb-2 block" style={{ fontFamily: 'Cinzel, serif' }}>
            Instalação Oficial
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl stone-text font-bold mb-4" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            Modpack Oficial de Candeia
          </h1>
          <p className="text-lg text-[#c2b8d6] max-w-2xl mx-auto mb-6" style={{ fontFamily: 'Spectral, serif' }}>
            Baixe o novo modpack com todas as raças de Races Reborn, otimizações de desempenho, chat de voz e recursos visuais configurados.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider bg-[#130e22] text-[#efe6d2] border border-[#2b1f47]">
              Minecraft: <strong className="text-[#f2a54a]">{siteConfig.minecraftVersion}</strong>
            </span>
            <span className="px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider bg-[#130e22] text-[#efe6d2] border border-[#2b1f47]">
              NeoForge: <strong className="text-[#b57bff]">{siteConfig.neoforgeVersion}</strong>
            </span>
          </div>
        </div>

        {/* Server IP Callout (Top for quick access) */}
        {siteConfig.serverIp && (
          <div className="p-6 mb-10 bg-gradient-to-r from-[#130e22] via-[#1a0e2e] to-[#130e22] border border-[#f2a54a]/40 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left shadow-xl">
            <div>
              <span className="text-xs uppercase tracking-wider text-[#f2a54a] font-semibold block mb-1">IP Oficial do Servidor</span>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <code className="text-xl sm:text-2xl font-mono font-bold text-[#efe6d2] bg-[#08060f] px-3 py-1 rounded border border-[#2b1f47]">
                  {siteConfig.serverIp}
                </code>
                <span className="text-xs text-[#c2b8d6]/70">
                  Mine {siteConfig.minecraftVersion} · NeoForge {siteConfig.neoforgeVersion}
                </span>
              </div>
            </div>
            <button
              onClick={copyIp}
              className="shrink-0 px-6 py-3 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold text-xs uppercase tracking-wider rounded-lg shadow-lg hover:scale-105 active:scale-95 transition-all"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Copiar IP para o Mine
            </button>
          </div>
        )}

        {/* Two Download Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Option 1: CurseForge / Prism */}
          <div className="bg-[#130e22] border border-[#f2a54a]/40 rounded-2xl p-8 shadow-2xl relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[radial-gradient(ellipse_at_top_right,_rgba(242,165,74,0.12),_transparent_70%)] pointer-events-none" />

            <div className="relative z-10 mb-8">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider bg-[#f2a54a]/15 text-[#f2a54a] border border-[#f2a54a]/40">
                  Recomendado
                </span>
                <span className="text-xs text-[#c2b8d6]/70">
                  CurseForge / Prism Launcher
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-[#efe6d2]" style={{ fontFamily: 'Cinzel, serif' }}>
                Modpack via CurseForge
              </h2>
              <p className="text-sm text-[#c2b8d6]/85 leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
                Arquivo configurado para importação direta no aplicativo <strong>CurseForge</strong> ou <strong>Prism Launcher</strong>. Todas as dependências e configurações são instaladas automaticamente.
              </p>
            </div>

            <div className="relative z-10 flex flex-col gap-2">
              <a
                href={siteConfig.modpackCurseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-6 py-4 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold text-sm uppercase tracking-wider rounded-lg shadow-xl shadow-[#f2a54a]/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 pixel-corners"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Baixar Modpack (Curse)</span>
              </a>
              <span className="text-xs text-center text-[#c2b8d6]/50">Hospedado no Mega.nz · Abre em nova aba</span>
            </div>
          </div>

          {/* Option 2: Mods Folder Only */}
          <div className="bg-[#130e22] border border-[#8b3df0]/40 rounded-2xl p-8 shadow-2xl relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[radial-gradient(ellipse_at_top_right,_rgba(139,61,240,0.14),_transparent_70%)] pointer-events-none" />

            <div className="relative z-10 mb-8">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider bg-[#8b3df0]/20 text-[#b57bff] border border-[#8b3df0]/40">
                  Instalação Manual
                </span>
                <span className="text-xs text-[#c2b8d6]/70">
                  Outros Launchers
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-[#efe6d2]" style={{ fontFamily: 'Cinzel, serif' }}>
                Pasta Mods Apenas
              </h2>
              <p className="text-sm text-[#c2b8d6]/85 leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
                Contém exclusivamente a pasta <code className="text-[#b57bff]">mods</code> pronta para extrair na sua <code className="text-[#b57bff]">.minecraft</code>. Ideal para quem não utiliza o CurseForge App.
              </p>
            </div>

            <div className="relative z-10 flex flex-col gap-2">
              <a
                href={siteConfig.modpackModsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-6 py-4 bg-[#8b3df0]/20 hover:bg-[#8b3df0]/30 border border-[#8b3df0] text-[#efe6d2] font-bold text-sm uppercase tracking-wider rounded-lg shadow-lg shadow-[#8b3df0]/15 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 pixel-corners"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                <svg className="w-5 h-5 shrink-0 text-[#b57bff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
                <span>Baixar Pasta Mods</span>
              </a>
              <span className="text-xs text-center text-[#c2b8d6]/50">Hospedado no Mega.nz · Abre em nova aba</span>
            </div>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <div className="p-5 bg-[#130e22] border border-[#2b1f47] rounded-xl text-center">
            <span className="text-3xl block mb-2">⚔️</span>
            <h3 className="font-semibold text-[#efe6d2] mb-1" style={{ fontFamily: 'Cinzel, serif' }}>Races Reborn</h3>
            <p className="text-xs text-[#c2b8d6]/70">Todas as 14 raças mágicas com teclas [R] ativas e atributos próprios.</p>
          </div>
          <div className="p-5 bg-[#130e22] border border-[#2b1f47] rounded-xl text-center">
            <span className="text-3xl block mb-2">⚡</span>
            <h3 className="font-semibold text-[#efe6d2] mb-1" style={{ fontFamily: 'Cinzel, serif' }}>Alta Performance</h3>
            <p className="text-xs text-[#c2b8d6]/70">Embeddium, FerriteCore e Entity Culling para garantir 60+ FPS estáveis.</p>
          </div>
          <div className="p-5 bg-[#130e22] border border-[#2b1f47] rounded-xl text-center">
            <span className="text-3xl block mb-2">🎙️</span>
            <h3 className="font-semibold text-[#efe6d2] mb-1" style={{ fontFamily: 'Cinzel, serif' }}>Voz por Proximidade</h3>
            <p className="text-xs text-[#c2b8d6]/70">Simple Voice Chat integrado para falar com quem estiver por perto no roleplay.</p>
          </div>
          <div className="p-5 bg-[#130e22] border border-[#2b1f47] rounded-xl text-center">
            <span className="text-3xl block mb-2">✨</span>
            <h3 className="font-semibold text-[#efe6d2] mb-1" style={{ fontFamily: 'Cinzel, serif' }}>Suporte a Shaders</h3>
            <p className="text-xs text-[#c2b8d6]/70">Oculus incluso para habilitar iluminação dinâmica e atmosfera mística.</p>
          </div>
        </div>

        {/* Step-by-Step Installation Tabs */}
        <div className="bg-[#130e22] border border-[#2b1f47] rounded-xl p-8 mb-12">
          <h3 className="text-2xl font-bold mb-6 stone-text" style={{ fontFamily: 'Cinzel, serif' }}>
            Como Instalar o Modpack
          </h3>

          {/* Launcher Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-[#2b1f47] pb-4 mb-6">
            <button
              onClick={() => setActiveTab('curseforge')}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                activeTab === 'curseforge'
                  ? 'bg-[#f2a54a] text-[#08060f]'
                  : 'text-[#c2b8d6] hover:bg-[#2b1f47]/40'
              }`}
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              CurseForge App (Recomendado)
            </button>
            <button
              onClick={() => setActiveTab('prism')}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                activeTab === 'prism'
                  ? 'bg-[#f2a54a] text-[#08060f]'
                  : 'text-[#c2b8d6] hover:bg-[#2b1f47]/40'
              }`}
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Prism Launcher
            </button>
            <button
              onClick={() => setActiveTab('manual')}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                activeTab === 'manual'
                  ? 'bg-[#f2a54a] text-[#08060f]'
                  : 'text-[#c2b8d6] hover:bg-[#2b1f47]/40'
              }`}
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Pasta Mods (Manual / Outros)
            </button>
          </div>

          {/* Tab Contents */}
          {activeTab === 'curseforge' && (
            <ol className="space-y-4 text-sm text-[#efe6d2]/90 list-decimal list-inside leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
              <li>Clique em <strong>"Baixar Modpack (Curse)"</strong> no cartão acima para baixar o pacote pelo Mega.nz.</li>
              <li>Abra o aplicativo oficial do <strong>CurseForge</strong> no seu computador.</li>
              <li>Na aba Minecraft, clique em <strong>"Create Custom Profile"</strong> (Criar Perfil Personalizado).</li>
              <li>Clique na opção <strong>"Import"</strong> (Importar) e selecione o arquivo <code>.zip</code> baixado.</li>
              <li>O CurseForge fará o download e verificação automática de todos os mods e dependências (<strong>Minecraft {siteConfig.minecraftVersion}</strong> com <strong>NeoForge {siteConfig.neoforgeVersion}</strong>).</li>
              <li>Ao terminar, clique em <strong>Play</strong> e entre pelo IP <code className="text-[#f2a54a]">{siteConfig.serverIp}</code>!</li>
            </ol>
          )}

          {activeTab === 'prism' && (
            <ol className="space-y-4 text-sm text-[#efe6d2]/90 list-decimal list-inside leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
              <li>Clique em <strong>"Baixar Modpack (Curse)"</strong> no cartão acima.</li>
              <li>Abra o <strong>Prism Launcher</strong> e clique em <strong>"Add Instance"</strong> (Adicionar Instância).</li>
              <li>Selecione a opção <strong>"Import"</strong> no menu lateral e escolha o arquivo <code>.zip</code> baixado.</li>
              <li>Confirme o nome da instância como <em>Candeia RP</em> e entre pelo IP <code className="text-[#f2a54a]">{siteConfig.serverIp}</code>!</li>
            </ol>
          )}

          {activeTab === 'manual' && (
            <ol className="space-y-4 text-sm text-[#efe6d2]/90 list-decimal list-inside leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
              <li>Clique em <strong>"Baixar Pasta Mods"</strong> no cartão ao lado pelo Mega.nz.</li>
              <li>Instale o <strong>Minecraft {siteConfig.minecraftVersion}</strong> com o <strong>NeoForge {siteConfig.neoforgeVersion}</strong> no seu launcher.</li>
              <li>Extraia o arquivo baixado e copie todos os mods para dentro da pasta <code>mods</code> no seu diretório <code>.minecraft</code> (remova mods antigos antes para evitar conflitos).</li>
              <li>Recomendamos alocar no mínimo <strong>4 GB</strong> de memória RAM para o jogo e conectar no IP <code className="text-[#f2a54a]">{siteConfig.serverIp}</code>.</li>
            </ol>
          )}
        </div>

        <Toast message={toastMsg} visible={toastVisible} onClose={() => setToastVisible(false)} />
      </div>
    </motion.div>
  );
}
