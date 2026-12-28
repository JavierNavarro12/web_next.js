import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import AddAIToolModal from '../AddAIToolModal';

// Sin mock del SDK: comprueba que el formulario llama a nuestra ruta y no a api.emailjs.com
jest.mock('../../../config/emailjs', () => ({
  EMAILJS_CONFIG: { USER_ID: 'u', SERVICE_ID: 's', TEMPLATE_ID: 't', FEEDBACK_TEMPLATE_ID: 'f' },
}));

it('envía por la ruta propia y avisa cuando se alcanza el límite diario', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  const fetchMock = jest.fn(async () => ({ ok: false, status: 429, text: async () => '' }));
  global.fetch = fetchMock as unknown as typeof fetch;

  render(<AddAIToolModal isOpen onClose={() => {}} />);
  fireEvent.change(screen.getByLabelText('Nombre de la IA'), { target: { value: 'X' } });
  fireEvent.change(screen.getByLabelText('URL de la IA'), { target: { value: 'https://x.com' } });
  fireEvent.click(screen.getByRole('button', { name: 'Enviar Sugerencia' }));

  expect(await screen.findByText(/límite de envíos de hoy/)).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledWith('/api/v1.0/email/send', expect.anything());
});
