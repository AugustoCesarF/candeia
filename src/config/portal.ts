// ============================================================
// CONTROLE CENTRAL DO PORTÃO DA VERDADE — CANDEIA SMP
// ============================================================
//
// ESTADO ATUAL: LOCKED (Portão Selado)
//
// INSTRUÇÃO PARA O ADMINISTRADOR:
// Para liberar todo o site, a abertura cinematográfica do Portão,
// o trailer oficial, a lore completa, raças, líderes, mandamentos
// e mistérios, altere manualmente o valor abaixo para `true`:
//
//   export const PORTAL_UNLOCKED = true;
//
// IMPORTANTE:
// - Nunca utilize timers, datas automáticas ou senhas no frontend.
// - Após alterar para `true`, faça o commit e push para publicar.
// ============================================================

export const PORTAL_UNLOCKED = false;

export type PortalState = 'LOCKED' | 'UNLOCKED';

export const PORTAL_STATE: PortalState = PORTAL_UNLOCKED ? 'UNLOCKED' : 'LOCKED';
