/**
 * @jest-environment node
 */
import type { NextRequest } from 'next/server';

type Doc = { count: number; expireAt: Date };
const mockStore = new Map<string, Doc>();

jest.mock('firebase-admin/app', () => ({
  initializeApp: jest.fn(() => ({})),
  getApps: jest.fn(() => [{}]),
  cert: jest.fn(),
}));

jest.mock('firebase-admin/firestore', () => ({
  FieldValue: { increment: (n: number) => n },
  getFirestore: () => {
    const db = {
      collection: () => ({
        doc: (id: string) => ({
          id,
          firestore: db,
          update: async ({ count }: { count: number }) => {
            mockStore.get(id)!.count += count;
          },
        }),
      }),
      runTransaction: (fn: (tx: unknown) => unknown) =>
        fn({
          get: async (ref: { id: string }) => ({ data: () => mockStore.get(ref.id) }),
          set: (ref: { id: string }, doc: Doc) => mockStore.set(ref.id, doc),
        }),
    };
    return db;
  },
}));

jest.mock('../../../../../../config/emailjs', () => ({
  EMAILJS_CONFIG: {
    USER_ID: 'publica',
    SERVICE_ID: 'servicio',
    TEMPLATE_ID: 'sugerencia',
    FEEDBACK_TEMPLATE_ID: 'feedback',
  },
}));

import { POST } from '../route';

const send = (ip: string, body: unknown = { template_id: 'sugerencia', template_params: {} }) =>
  POST({
    json: async () => body,
    headers: new Headers({ 'x-forwarded-for': ip }),
  } as unknown as NextRequest);

describe('POST /api/v1.0/email/send', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    process.env.EMAILJS_PRIVATE_KEY = 'privada';
    mockStore.clear();
    fetchMock.mockReset().mockImplementation(async () => new Response('OK'));
    global.fetch = fetchMock;
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => jest.useRealTimers());

  it('una ráfaga de 49 sugerencias distintas desde una IP solo envía 3', async () => {
    const statuses = [];
    for (let i = 0; i < 49; i++) {
      const res = await send('1.1.1.1', {
        template_id: 'sugerencia',
        template_params: { tool_url: `https://ia${i}.com` },
      });
      statuses.push(res.status);
    }
    expect(statuses.slice(0, 3)).toEqual([200, 200, 200]);
    expect(statuses.slice(3).every((s) => s === 429)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('el límite es por IP y se renueva al día siguiente', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-28T10:00:00Z') });
    for (let i = 0; i < 3; i++) await send('1.1.1.1');
    expect((await send('1.1.1.1')).status).toBe(429);
    expect((await send('2.2.2.2')).status).toBe(200);
    jest.setSystemTime(new Date('2026-12-29T10:00:00Z'));
    expect((await send('1.1.1.1')).status).toBe(200);
  });

  it('firma con la clave privada e ignora el servicio que mande el cliente', async () => {
    await send('1.1.1.1', {
      service_id: 'otro',
      template_id: 'feedback',
      template_params: { message: 'hola' },
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.emailjs.com/api/v1.0/email/send');
    expect(JSON.parse(init.body)).toEqual({
      service_id: 'servicio',
      template_id: 'feedback',
      user_id: 'publica',
      accessToken: 'privada',
      template_params: { message: 'hola' },
    });
  });

  it('si EmailJS falla, no gasta un envío del usuario', async () => {
    fetchMock.mockImplementation(async () => new Response('fallo', { status: 500 }));
    for (let i = 0; i < 5; i++) expect((await send('1.1.1.1')).status).toBe(500);
    fetchMock.mockImplementation(async () => new Response('OK'));
    expect((await send('1.1.1.1')).status).toBe(200);
  });

  it('si además falla la devolución, se registra también el error de EmailJS', async () => {
    fetchMock.mockImplementation(async () => {
      mockStore.clear(); // hace que update() falle
      return new Response('sin permiso', { status: 403 });
    });
    expect((await send('1.1.1.1')).status).toBe(500);
    const logged = (console.error as jest.Mock).mock.calls.flat().map(String).join(' ');
    expect(logged).toContain('EmailJS 403: sin permiso');
  });

  it.each([null, {}, { template_id: 'otra', template_params: {} }, { template_id: 'sugerencia' }])(
    'rechaza peticiones inválidas sin enviar: %j',
    async (body) => {
      expect((await send('1.1.1.1', body)).status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('no guarda la IP en claro', async () => {
    await send('1.1.1.1');
    expect(JSON.stringify([...mockStore])).not.toContain('1.1.1.1');
  });

  it('sin clave privada no envía', async () => {
    delete process.env.EMAILJS_PRIVATE_KEY;
    expect((await send('1.1.1.1')).status).toBe(500);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
