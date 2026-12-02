// ============================================================
// Utilitários de Segurança, Sanitização e Validação
// ============================================================

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const DEFAULT_MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

/** Remove caracteres de controle e previne marcação HTML insegura em campos de texto */
export function sanitizePlainText(input: string, maxLength = 4000): string {
  const withoutControls = Array.from(input)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return (code >= 32 && code !== 127) || code === 9 || code === 10 || code === 13;
    })
    .join('');
  return withoutControls
    .replace(/<\/?script[^>]*>/gi, '')
    .trim()
    .slice(0, maxLength);
}

export function validateUsername(username: string): string | null {
  const clean = username.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,24}$/.test(clean)) {
    return 'O nome de usuário deve ter entre 3 e 24 caracteres (apenas letras minúsculas, números e _).';
  }
  return null;
}

export function validatePasswordStrength(password: string, minLen = 8): string | null {
  if (password.length < minLen) {
    return `A senha deve ter pelo menos ${minLen} caracteres.`;
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'A senha deve conter letras e números.';
  }
  return null;
}

export function safeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export async function validateImageFile(file: File, maxBytes = DEFAULT_MAX_IMAGE_BYTES): Promise<string | null> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Formato inválido. Envie apenas imagens JPG, PNG ou WebP.';
  }
  if (file.size > maxBytes) {
    const mb = Math.round(maxBytes / (1024 * 1024));
    return `A imagem ultrapassa o limite máximo de ${mb} MB.`;
  }
  // Validação básica de assinatura binária (magic bytes)
  const buf = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isWebp = buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46;
  if (!isJpeg && !isPng && !isWebp) {
    return 'Conteúdo de arquivo inválido ou corrompido para imagem.';
  }
  return null;
}

/** Proteção simples client-side contra spam/força bruta (em conjunto com o servidor) */
export function checkRateLimit(bucket: string, limit: number, windowMs: number): { allowed: boolean; waitSeconds: number } {
  const storageKey = `candeia_rl_${bucket}`;
  const now = Date.now();
  let timestamps: number[] = [];
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (raw) timestamps = JSON.parse(raw);
  } catch {}

  const valid = timestamps.filter((t) => now - t < windowMs);
  if (valid.length >= limit) {
    const oldest = valid[0];
    const waitSeconds = Math.ceil((windowMs - (now - oldest)) / 1000);
    return { allowed: false, waitSeconds: Math.max(1, waitSeconds) };
  }

  valid.push(now);
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(valid));
  } catch {}
  return { allowed: true, waitSeconds: 0 };
}
