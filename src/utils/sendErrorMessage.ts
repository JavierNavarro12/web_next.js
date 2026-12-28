/** Mensaje para el usuario cuando falla un envío: distingue el límite diario (429) del resto. */
export function sendErrorMessage(error: unknown, fallback: string): string {
  return (error as { status?: number } | null)?.status === 429
    ? 'Has llegado al límite de envíos de hoy. Inténtalo de nuevo mañana.'
    : fallback;
}
