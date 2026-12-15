/// <reference types="jest" />

import { markSuggested, normalizeSuggestionUrl, wasRecentlySuggested } from '../suggestionDedup';

const DAY = 24 * 60 * 60 * 1000;

describe('suggestionDedup', () => {
  beforeEach(() => localStorage.clear());

  it('trata como la misma URL las variantes de protocolo, www, mayúsculas y barra final', () => {
    const variants = [
      'https://happywanai.art/',
      'http://happywanai.art',
      'https://www.HappyWanAI.art/',
      '  https://happywanai.art//  ',
    ];
    const normalized = new Set(variants.map(normalizeSuggestionUrl));
    expect(normalized.size).toBe(1);
  });

  it('distingue rutas distintas del mismo dominio', () => {
    expect(normalizeSuggestionUrl('https://a.com/x')).not.toBe(
      normalizeSuggestionUrl('https://a.com/y'),
    );
  });

  it('bloquea la misma URL durante 24 h y la libera después', () => {
    const t0 = 1_000_000;
    expect(wasRecentlySuggested('https://poseloop.app/', t0)).toBe(false);
    markSuggested('https://poseloop.app/', t0);
    expect(wasRecentlySuggested('https://www.poseloop.app', t0 + 5 * 60 * 1000)).toBe(true);
    expect(wasRecentlySuggested('https://poseloop.app/', t0 + DAY - 1)).toBe(true);
    expect(wasRecentlySuggested('https://poseloop.app/', t0 + DAY)).toBe(false);
  });

  it('no bloquea otras URLs', () => {
    markSuggested('https://poseloop.app/', 0);
    expect(wasRecentlySuggested('https://voiceisolator.ai/', 1)).toBe(false);
  });

  it('purga las entradas caducadas al guardar', () => {
    markSuggested('https://old.com', 0);
    markSuggested('https://new.com', DAY + 1);
    const stored = JSON.parse(localStorage.getItem('aifinder:suggested-tools')!);
    expect(Object.keys(stored)).toEqual(['new.com']);
  });

  it('distingue herramientas que solo cambian en la query o en las mayúsculas de la ruta', () => {
    markSuggested('https://play.google.com/store/apps/details?id=com.toolA', 0);
    expect(wasRecentlySuggested('https://play.google.com/store/apps/details?id=com.toolB', 1)).toBe(
      false,
    );
    markSuggested('https://huggingface.co/spaces/Org/ToolA', 0);
    expect(wasRecentlySuggested('https://huggingface.co/spaces/org/toola', 1)).toBe(false);
  });

  it('normaliza igual las URLs que no se pueden parsear', () => {
    expect(normalizeSuggestionUrl('www.happywanai.art/')).toBe(
      normalizeSuggestionUrl('https://happywanai.art/'),
    );
  });

  it.each(['{no es json', 'null', '5', '"texto"', '[1,2]', '{"a.com":"x"}'])(
    'no rompe con datos corruptos en localStorage: %s',
    (stored) => {
      localStorage.setItem('aifinder:suggested-tools', stored);
      expect(wasRecentlySuggested('https://a.com')).toBe(false);
      markSuggested('https://a.com');
      expect(wasRecentlySuggested('https://a.com')).toBe(true);
    },
  );
});
