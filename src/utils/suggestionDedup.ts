// Evita que el mismo navegador reenvíe la misma URL al formulario de sugerencias.
// No frena a un bot (se salta llamando a EmailJS directamente), solo al usuario que insiste.

const STORAGE_KEY = 'aifinder:suggested-tools';
const BLOCK_MS = 24 * 60 * 60 * 1000;

export function normalizeSuggestionUrl(url: string): string {
  try {
    const u = new URL(url.trim());
    return (u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '')).toLowerCase();
  } catch {
    return url.trim().toLowerCase();
  }
}

function readSent(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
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
