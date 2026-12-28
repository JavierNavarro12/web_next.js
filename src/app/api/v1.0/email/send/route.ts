import { NextRequest, NextResponse } from 'next/server';
import { EMAILJS_CONFIG } from '../../../../../config/emailjs';
import { reserveSend } from '../../../../../utils/formRateLimit';
import { logger } from '../../../../../utils/logger';

// Misma ruta que la API de EmailJS: el SDK del navegador llama aquí (origin '') en vez de a
// api.emailjs.com. Así cada envío pasa por el límite por IP y se firma con la clave privada.
const EMAILJS_URL = 'https://api.emailjs.com/api/v1.0/email/send';

export async function POST(request: NextRequest) {
  try {
    const accessToken = process.env.EMAILJS_PRIVATE_KEY;
    if (!accessToken) throw new Error('Falta EMAILJS_PRIVATE_KEY');

    const body = await request.json().catch(() => null);
    const templateId = body?.template_id;
    const params = body?.template_params;
    if (
      !templateId ||
      ![EMAILJS_CONFIG.TEMPLATE_ID, EMAILJS_CONFIG.FEEDBACK_TEMPLATE_ID].includes(templateId) ||
      !params ||
      typeof params !== 'object'
    ) {
      return NextResponse.json({ error: 'Petición inválida' }, { status: 400 });
    }

    // En Vercel, x-forwarded-for lo pone la plataforma: el cliente no puede falsearlo
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'desconocida';
    const release = await reserveSend(ip, accessToken);
    if (!release) {
      return NextResponse.json({ error: 'Límite diario alcanzado' }, { status: 429 });
    }

    try {
      const res = await fetch(EMAILJS_URL, {
        method: 'POST',
        signal: AbortSignal.timeout(8000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_CONFIG.SERVICE_ID,
          template_id: templateId,
          user_id: EMAILJS_CONFIG.USER_ID,
          accessToken,
          template_params: params,
        }),
      });
      if (!res.ok) throw new Error(`EmailJS ${res.status}: ${await res.text()}`);
    } catch (e) {
      // Si el correo no sale, no se le descuenta al usuario
      await release().catch((err) => logger.error('No se pudo devolver el envío', err));
      throw e;
    }
    return NextResponse.json({ success: true });
  } catch (e) {
    logger.error('Error al enviar formulario', e);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
