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
          <p className="text-lg text-[#c2b8d6] max-w-2xl mx-auto" style={{ fontFamily: 'Spectral, serif' }}>
            Baixe o pacote otimizado com todas as raças de Races Reborn, melhorias de desempenho, chat de voz e recursos visuais configurados.
          </p>
        </div>

        {/* Main Download Card */}
        <div className="bg-[#130e22] border border-[#2b1f47] rounded-2xl p-8 sm:p-12 mb-12 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[radial-gradient(ellipse_at_top_right,_rgba(139,61,240,0.15),_transparent_70%)] pointer-events-none" />

          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider bg-[#8b3df0]/20 text-[#b57bff] border border-[#8b3df0]/40">
                  Versão 1.0.0 Otimizada
                </span>
                <span className="text-xs text-[#c2b8d6]/60">
                  Minecraft 1.20.1 · Forge
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-2 text-[#efe6d2]" style={{ fontFamily: 'Cinzel, serif' }}>
                MODPACK_CURSE_otimizado.zip
              </h2>
              <p className="text-sm text-[#c2b8d6]/80 max-w-xl" style={{ fontFamily: 'Inter, sans-serif' }}>
                Tamanho aproximado: <strong className="text-[#f2a54a]">{siteConfig.modpackSize}</strong>.
                Totalmente configurado para performance fluida, sombras e compatibilidade direta com o servidor.
              </p>
            </div>

            {/* Download CTA Button */}
            <div className="shrink-0 flex flex-col items-center gap-2">
              <a
                href={siteConfig.modpackUrl}
                download="MODPACK_CURSE_otimizado.zip"
                className="px-8 py-4 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold text-base uppercase tracking-wider rounded-lg shadow-xl shadow-[#f2a54a]/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 pixel-corners"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Baixar Modpack Agora</span>
              </a>
              <span className="text-xs text-[#c2b8d6]/50">Download direto e seguro</span>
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
          <div className="flex gap-2 border-b border-[#2b1f47] pb-4 mb-6">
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
              Instalação Manual / Outros
            </button>
          </div>

          {/* Tab Contents */}
          {activeTab === 'curseforge' && (
            <ol className="space-y-4 text-sm text-[#efe6d2]/90 list-decimal list-inside leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
              <li>Baixe o arquivo <strong>MODPACK_CURSE_otimizado.zip</strong> pelo botão acima.</li>
              <li>Abra o aplicativo oficial do <strong>CurseForge</strong> no seu computador.</li>
              <li>Na aba Minecraft, clique em <strong>"Criar Perfil Personalizado"</strong> (ou <em>Create Custom Profile</em>).</li>
              <li>Clique no link <strong>"Importar"</strong> (<em>Import</em>) e selecione o arquivo .zip baixado.</li>
              <li>O CurseForge fará o download e verificação automática de todos os mods e dependências.</li>
              <li>Ao terminar, clique em <strong>Jogar</strong> e entre com o IP do servidor Candeia!</li>
            </ol>
          )}

          {activeTab === 'prism' && (
            <ol className="space-y-4 text-sm text-[#efe6d2]/90 list-decimal list-inside leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
              <li>Baixe o arquivo <strong>MODPACK_CURSE_otimizado.zip</strong>.</li>
              <li>Abra o <strong>Prism Launcher</strong> e clique em <strong>"Adicionar Instância"</strong>.</li>
              <li>Selecione a opção <strong>"Importar arquivo zip"</strong> no menu lateral.</li>
              <li>Escolha o arquivo .zip baixado e confirme o nome da instância como <em>Candeia RP</em>.</li>
              <li>Inicie a instância normalmente!</li>
            </ol>
          )}

          {activeTab === 'manual' && (
            <ol className="space-y-4 text-sm text-[#efe6d2]/90 list-decimal list-inside leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
              <li>Instale o <strong>Minecraft 1.20.1</strong> com <strong>Forge</strong> versão recomendada.</li>
              <li>Extraia o arquivo .zip em uma pasta temporária.</li>
              <li>Copie a pasta <code>mods</code> e <code>config</code> para dentro do seu diretório <code>.minecraft</code>.</li>
              <li>Recomendamos alocar no mínimo <strong>4 GB</strong> de memória RAM para o jogo.</li>
            </ol>
          )}
        </div>

        {/* Server IP Callout */}
        {siteConfig.serverIp && (
          <div className="p-6 bg-gradient-to-r from-[#130e22] via-[#1a0e2e] to-[#130e22] border border-[#f2a54a]/30 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <span className="text-xs uppercase tracking-wider text-[#f2a54a] font-semibold">Servidor Aberto</span>
              <h3 className="text-xl font-bold stone-text">Pronto para entrar?</h3>
              <p className="text-sm text-[#c2b8d6]/70">IP: <span className="font-mono text-[#efe6d2]">{siteConfig.serverIp}</span></p>
            </div>
            <button
              onClick={copyIp}
              className="px-6 py-2.5 bg-[#f2a54a] text-[#08060f] font-bold text-xs uppercase tracking-wider rounded shadow hover:bg-[#e0602f] transition-colors"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Copiar IP
            </button>
          </div>
        )}

        <Toast message={toastMsg} visible={toastVisible} onClose={() => setToastVisible(false)} />
      </div>
    </motion.div>
  );
}
