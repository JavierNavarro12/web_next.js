import crypto from 'crypto';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { getAdminApp } from './firebaseAdmin';

export const MAX_SENDS_PER_DAY = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

// Un documento por IP y día (UTC). La IP no se guarda: solo su HMAC, que cambia cada día.
function limitRef(ip: string, secret: string) {
  const day = new Date().toISOString().slice(0, 10);
  const id = crypto.createHmac('sha256', secret).update(`${day}|${ip}`).digest('hex');
  return getFirestore(getAdminApp()).collection('form_rate_limits').doc(id);
}

/** Reserva un envío. Devuelve null si la IP ya ha gastado los de hoy, o una función para devolverlo. */
export async function reserveSend(
  ip: string,
  secret: string,
): Promise<(() => Promise<unknown>) | null> {
  const ref = limitRef(ip, secret);
  const allowed = await ref.firestore.runTransaction(async (tx) => {
    const count = (await tx.get(ref)).data()?.count ?? 0;
    if (count >= MAX_SENDS_PER_DAY) return false;
    // expireAt permite borrar los contadores viejos con una política TTL de Firestore
    tx.set(ref, { count: count + 1, expireAt: new Date(Date.now() + 2 * DAY_MS) });
    return true;
  });
  return allowed ? () => ref.update({ count: FieldValue.increment(-1) }) : null;
}
