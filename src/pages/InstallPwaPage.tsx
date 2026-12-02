import { motion } from 'framer-motion';
import { Smartphone, Download, Share, PlusSquare, CheckCircle2, Wifi } from 'lucide-react';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { Breadcrumb } from '../components/ui/Breadcrumb';

export function InstallPwaPage() {
  const { canInstallNative, isInstalled, isIos, promptInstall } = usePwaInstall();

  return (
    <motion.div
      initial={{ opacity: 0, filter: 'blur(8px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)', transition: { duration: 0.5 } }}
      className="min-h-screen pt-28 pb-20 px-4"
    >
      <div className="max-w-4xl mx-auto">
        <Breadcrumb items={[
          { label: 'Início', path: '/' },
          { label: 'Instalar App (PWA)' },
        ]} />

        <div className="text-center mb-12">
          <div className="w-20 h-20 mx-auto mb-5 rounded-2xl overflow-hidden border border-[#c8a45d]/50 shadow-2xl bg-black">
            <img src={`${import.meta.env.BASE_URL}icons/icon-192.png`} alt="Ícone Candeia SMP" className="w-full h-full object-cover" />
          </div>
          <span className="text-xs uppercase tracking-[0.35em] text-[#f2a54a] font-semibold block mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
            Aplicativo Mobile PWA
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold stone-text mb-4" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            CANDEIA no Celular
          </h1>
          <p className="text-base sm:text-lg text-[#c2b8d6] max-w-2xl mx-auto" style={{ fontFamily: 'Spectral, serif' }}>
            Adicione o portal oficial do Candeia SMP à tela inicial do seu Android ou iPhone para navegar em janela própria, com a mesma conta, perfil, comunidade e jornal do site.
          </p>
        </div>

        {isInstalled && (
          <div className="mb-8 p-5 rounded-xl bg-[#85dc72]/15 border border-[#85dc72]/50 flex items-center justify-center gap-3 text-sm text-[#85dc72]">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>O aplicativo <strong>CANDEIA</strong> já está rodando em modo instalado neste dispositivo!</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {/* ANDROID */}
          <div className="p-8 bg-[#130e22] border border-[#f2a54a]/40 rounded-2xl shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="p-2.5 rounded-lg bg-[#f2a54a]/15 text-[#f2a54a]">
                  <Smartphone className="w-6 h-6" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-[#efe6d2]" style={{ fontFamily: 'Cinzel, serif' }}>
                    Android
                  </h2>
                  <p className="text-xs text-[#c2b8d6]/70">Chrome, Edge ou navegadores compatíveis</p>
                </div>
              </div>

              {canInstallNative ? (
                <p className="text-sm text-[#c2b8d6]/90 mb-6 leading-relaxed">
                  Seu navegador suporta instalação direta! Toque no botão abaixo para instalar o <strong>Candeia SMP</strong> como aplicativo.
                </p>
              ) : (
                <ol className="space-y-3 text-sm text-[#c2b8d6]/90 list-decimal list-inside mb-6 leading-relaxed">
                  <li>Abra este site no <strong>Google Chrome</strong> (ou Edge) no Android.</li>
                  <li>Toque no menu de <strong>três pontos (⋮)</strong> no canto superior direito.</li>
                  <li>Selecione <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.</li>
                  <li>Confirme em <strong>Instalar</strong> e abra pelo ícone criado na sua tela.</li>
                </ol>
              )}
            </div>

            {canInstallNative ? (
              <button
                onClick={() => promptInstall()}
                className="w-full py-3.5 bg-gradient-to-r from-[#f2a54a] to-[#e0602f] text-[#08060f] font-bold text-xs uppercase tracking-wider rounded-lg shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                <Download className="w-4 h-4" />
                <span>INSTALAR CANDEIA</span>
              </button>
            ) : (
              <div className="px-4 py-2.5 rounded-lg bg-[#08060f] border border-[#2b1f47] text-center text-xs text-[#c2b8d6]/70">
                Use o menu do navegador (⋮) → Instalar aplicativo
              </div>
            )}
          </div>

          {/* IPHONE / iOS */}
          <div className={`p-8 bg-[#130e22] border rounded-2xl shadow-xl flex flex-col justify-between ${isIos ? 'border-[#8b3df0]' : 'border-[#2b1f47]'}`}>
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="p-2.5 rounded-lg bg-[#8b3df0]/20 text-[#b57bff]">
                  <PlusSquare className="w-6 h-6" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-[#efe6d2]" style={{ fontFamily: 'Cinzel, serif' }}>
                    ADICIONAR CANDEIA À TELA INICIAL (iPhone / iOS)
                  </h2>
                  <p className="text-xs text-[#c2b8d6]/70">Adição manual obrigatória pelo Safari</p>
                </div>
              </div>

              <ol className="space-y-3 text-sm text-[#c2b8d6]/90 list-decimal list-inside leading-relaxed mb-6">
                <li>Abra o site oficial de Candeia no navegador <strong>Safari</strong>.</li>
                <li className="flex items-start gap-2">
                  <span>2. Toque no ícone de <strong>Compartilhar</strong></span>
                  <Share className="w-4 h-4 text-[#b57bff] shrink-0 mt-0.5" />
                  <span>na barra inferior.</span>
                </li>
                <li>Role as opções e escolha <strong>"Adicionar à Tela de Início"</strong>.</li>
                <li>Deixe ativada a opção <strong>"Abrir como App"</strong>, quando disponível.</li>
                <li>Toque em <strong>Adicionar</strong> no canto superior direito.</li>
              </ol>
            </div>

            <div className="px-4 py-2.5 rounded-lg bg-[#08060f] border border-[#2b1f47] text-xs text-[#c2b8d6]/70">
              O iOS não permite instalação automática via botão: após adicionar pelo Safari, o app abrirá em tela independente sem a barra do navegador.
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#0e0a1a] border border-[#2b1f47] flex items-start gap-3 text-xs text-[#c2b8d6]/80">
          <Wifi className="w-5 h-5 text-[#f2a54a] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Conexão e Segurança:</strong> A comunidade, autenticação, fichas de personagens, jornal e painel administrativo utilizam conexão em tempo real com o servidor. Tokens de sessão e dados privados nunca ficam salvos em cache offline.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
