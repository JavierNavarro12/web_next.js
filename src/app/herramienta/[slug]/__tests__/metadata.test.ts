import { generateMetadata } from '../page';
import { discontinuedTools } from '../../../../data/discontinued';
import { slugify } from '../../../../utils/slugify';

const describeTool = async (name: string) =>
  (await generateMetadata({ params: Promise.resolve({ slug: slugify(name) }) })).description!;

it.each(Object.keys(discontinuedTools))(
  '%s está retirada: la descripción cuenta el cierre y no habla de precios',
  async (name) => {
    const description = await describeTool(name);
    expect(description).toMatch(/\. Qué pasó y qué alternativas hay\.$/);
    expect(description).not.toMatch(/es gratis|versión gratuita|es de pago|Precios verificados/);
    expect(description).not.toMatch(/\. \w+\.com/); // solo la primera frase de la nota
    expect(discontinuedTools[name].note.startsWith(description.split('. Qué pasó')[0])).toBe(true);
  },
);

it('una herramienta activa sigue respondiendo si es gratis', async () => {
  expect(await describeTool('Looka')).toContain('Precios verificados');
});
