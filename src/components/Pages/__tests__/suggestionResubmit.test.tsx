/// <reference types="jest" />
/// <reference types="@testing-library/jest-dom" />
// @ts-nocheck

import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import emailjs from '@emailjs/browser';
import AddAIToolModal from '../AddAIToolModal';
import AddAIToolPage from '../AddAIToolPage';

jest.mock('@emailjs/browser', () => ({
  __esModule: true,
  default: { init: jest.fn(), send: jest.fn(() => Promise.resolve({ status: 200 })) },
}));
jest.mock('../../Header/MobileHeader', () => () => null);
jest.mock('../../Footer/Footer', () => () => null);

const pageProps = {
  isOpen: true,
  onClose: jest.fn(),
  setSidebarOpen: jest.fn(),
  setActiveCategory: jest.fn(),
  setActiveSubcategory: jest.fn(),
};

const fill = (url: string) => {
  fireEvent.change(screen.getByLabelText('Nombre de la IA'), { target: { value: 'HappyWan' } });
  fireEvent.change(screen.getByLabelText('URL de la IA'), { target: { value: url } });
};
const form = () => screen.getByRole('button', { name: 'Enviar Sugerencia' }).closest('form')!;

describe.each([
  ['AddAIToolModal', () => <AddAIToolModal isOpen={true} onClose={jest.fn()} />],
  ['AddAIToolPage', () => <AddAIToolPage {...pageProps} />],
])('%s: reenvíos', (_name, ui) => {
  beforeEach(() => {
    jest.useFakeTimers();
    localStorage.clear();
    (emailjs.send as jest.Mock).mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('varios envíos seguidos mientras el primero está en curso mandan un solo correo', async () => {
    render(ui());
    fill('https://happywanai.art/');
    await act(async () => {
      fireEvent.submit(form());
      fireEvent.submit(form());
      fireEvent.submit(form());
    });
    expect(emailjs.send).toHaveBeenCalledTimes(1);
  });

  it('la misma URL (otra variante) no se reenvía tras un envío correcto', async () => {
    localStorage.setItem(
      'aifinder:suggested-tools',
      JSON.stringify({ 'happywanai.art': Date.now() }),
    );
    render(ui());
    fill('https://www.happywanai.art');
    await act(async () => {
      fireEvent.submit(form());
    });
    expect(emailjs.send).not.toHaveBeenCalled();
    expect(document.body).toHaveTextContent('Ya hemos recibido esta sugerencia');
  });

  it('marca la URL como enviada solo si el envío tiene éxito', async () => {
    (emailjs.send as jest.Mock).mockRejectedValueOnce(new Error('fallo'));
    render(ui());
    fill('https://poseloop.app/');
    await act(async () => {
      fireEvent.submit(form());
    });
    expect(localStorage.getItem('aifinder:suggested-tools')).toBeNull();
  });
});
