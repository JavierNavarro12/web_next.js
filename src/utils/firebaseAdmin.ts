import { initializeApp, getApps, cert, App } from 'firebase-admin/app';

export function getAdminApp(): App {
  const existing = getApps()[0];
  if (existing) return existing;

  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  // Normalizar formatos: \n escapados, CRLF y posibles comillas
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '')
    .replace(/\\n/g, '\n')
    .replace(/\r\n/g, '\n')
    .trim()
    .replace(/^(["'])([\s\S]*)\1$/, '$2');

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error('Faltan credenciales de Firebase Admin');
  }
  return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}
