import { ClimaData } from '../types/bread';

// Busca temperatura e umidade relativa do momento atual (Open-Meteo, sem chave de API).
// Retorna null quando a API falha ou demora mais de 5s — a tela mostra o aviso de clima indisponível.
export async function fetchClimaAtual(
  lat: number = -25.87,
  lon: number = -50.38
): Promise<ClimaData | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m`,
      { signal: controller.signal }
    );
    clearTimeout(timeoutId);

    if (!response.ok) return null;

    const data = await response.json();
    const atual = data.current;
    if (atual?.temperature_2m == null || atual?.relative_humidity_2m == null) return null;

    return {
      temperatura: Math.round(atual.temperature_2m),
      umidade: Math.round(atual.relative_humidity_2m),
    };
  } catch (error) {
    console.warn('Serviço de clima indisponível:', error);
    return null;
  }
}
