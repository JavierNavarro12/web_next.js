export type DiscontinuedTool = {
  /** Qué pasó, en una frase, para mostrarlo en la ficha. */
  note: string;
  /** Fuente donde se puede comprobar. */
  sourceUrl: string;
};

/**
 * Herramientas del catálogo que han cerrado o están en proceso de cierre.
 *
 * No las borramos: la gente sigue buscándolas y una ficha que explica que
 * cerró y a dónde ir después es más útil que un 404. Pero se marcan con un
 * aviso y se quedan fuera de las secciones de recomendación.
 */
export const discontinuedTools: Record<string, DiscontinuedTool> = {
  'Play.ht': {
    note: 'Play.ht dejó de funcionar tras la adquisición del equipo de PlayAI por parte de Meta en julio de 2025. La API se cortó ese mismo mes y la plataforma se apagó el 31 de diciembre de 2025. Su dominio ya no resuelve.',
    sourceUrl: 'https://techcrunch.com/2025/07/22/meta-acquires-voice-startup-play-ai/',
  },
  Phind: {
    note: 'Phind cerró el 16 de enero de 2026, sin periodo de transición. Los usuarios pudieron descargar su historial hasta el 30 de enero y los suscriptores de pago recibieron un reembolso proporcional. El equipo señaló que los grandes modelos habían absorbido su caso de uso al integrar búsqueda web y programación.',
    sourceUrl: 'https://www.aipedia.wiki/tools/phind/',
  },
  Sora: {
    note: 'OpenAI anunció el cierre de Sora el 24 de marzo de 2026. La app y la web dejaron de funcionar el 26 de abril de 2026 y la API se apagó el 24 de septiembre de 2026. No es posible darse de alta ni generar vídeo con ella.',
    sourceUrl:
      'https://help.openai.com/en/articles/20001152-what-to-know-about-the-sora-discontinuation',
  },
  ChatSpot: {
    note: 'HubSpot retiró ChatSpot como producto independiente en 2024 y lo integró en su plataforma como Breeze, su asistente de IA. El dominio chatspot.ai redirige a la página de Breeze y ya no es posible usar ChatSpot por separado.',
    sourceUrl: 'https://www.hubspot.com/products/artificial-intelligence/breeze-ai-assistant',
  },
  Drift: {
    note: 'Salesloft, propietaria de Drift desde 2024, anunció en marzo de 2026 la retirada gradual del producto y deriva a sus clientes a 1mind como sucesor. drift.com ya no vende el producto de forma independiente ni publica precios.',
    sourceUrl: 'https://www.salesloft.com/company/newsroom/1-mind-partnership',
  },
  Papercup: {
    note: 'RWS adquirió la tecnología de Papercup en junio de 2025 y el producto dejó de operar de forma independiente. Su web redirige al servicio de doblaje con IA de RWS, donde continúa la tecnología.',
    sourceUrl:
      'https://www.rws.com/localization/services/translation-services/video-and-audio-translation/ai-dubbing-and-vo',
  },
  Lovo: {
    note: 'Lovo Inc. se declaró en quiebra (Chapter 7) el 27 de mayo de 2026, en plena demanda colectiva de actores de voz por clonar sus voces sin consentimiento. Su generador de voz Genny llevaba meses degradado y usuarios de pago han denunciado perder el acceso a sus cuentas. La web sigue en pie, pero no es recomendable contratar nada.',
    sourceUrl:
      'https://news.bloomberglaw.com/ip-law/voice-actors-suit-against-lovo-paused-amid-ai-firms-bankruptcy',
  },
  Evisort: {
    note: 'Workday compró Evisort (acuerdo anunciado en septiembre de 2024) y desde marzo de 2025 su tecnología se vende integrada en Workday Contract Lifecycle Management. evisort.com redirige a la web de Workday y ya no se puede contratar Evisort como producto independiente.',
    sourceUrl:
      'https://newsroom.workday.com/2025-03-27-Evisort-AI-Powered-Contract-Intelligence-Now-Available-Through-Workday',
  },
  MedPaLM: {
    note: 'Google retiró MedLM, la versión comercial de Med-PaLM en su plataforma cloud: el acceso terminó el 29 de septiembre de 2025. Med-PaLM sigue solo como proyecto de investigación, y el sucesor para desarrollar con IA médica de Google es MedGemma, una familia de modelos abiertos.',
    sourceUrl: 'https://docs.cloud.google.com/vertex-ai/generative-ai/docs/release-notes',
  },
  Hatchful: {
    note: 'Shopify ya no ofrece Hatchful como herramienta propia: su dirección redirige al generador de logos con IA de Shopify. El sucesor también es gratis, crea las propuestas a partir del nombre de la marca, admite cambios escritos en lenguaje natural y entrega el logo en PNG de alta resolución.',
    sourceUrl: 'https://www.shopify.com/es-es/herramientas/generador-de-logos',
  },
};
