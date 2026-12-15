// Evita que el mismo navegador reenvíe la misma URL al formulario de sugerencias.
// No frena a un bot (se salta llamando a EmailJS directamente), solo al usuario que insiste.

const STORAGE_KEY = 'aifinder:suggested-tools';
const BLOCK_MS = 24 * 60 * 60 * 1000;

export function normalizeSuggestionUrl(url: string): string {
  try {
    const u = new URL(url.trim());
    // El host ya viene en minúsculas; ruta y query distinguen herramientas (play.google.com/...?id=)
    return u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '') + u.search;
  } catch {
    return url
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .replace(/\/+$/, '');
  }
}

function readSent(): Record<string, number> {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {};
    return Object.fromEntries(
      Object.entries(stored).filter(([, sentAt]) => typeof sentAt === 'number'),
    ) as Record<string, number>;
  } catch {
    return {};
  }
}

export function wasRecentlySuggested(url: string, now = Date.now()): boolean {
  const sentAt = readSent()[normalizeSuggestionUrl(url)];
  return sentAt !== undefined && now - sentAt < BLOCK_MS;
}

export function markSuggested(url: string, now = Date.now()): void {
  const sent = Object.fromEntries(
    Object.entries(readSent()).filter(([, sentAt]) => now - sentAt < BLOCK_MS),
  );
  sent[normalizeSuggestionUrl(url)] = now;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sent));
  } catch {
    // Sin localStorage (modo privado, bloqueado): no hay bloqueo, el envío sigue funcionando
  }
}
