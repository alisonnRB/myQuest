export interface Config {
  port: number;
  apiKey: string;
  /** Modelos em ordem de preferência; o próximo é usado se o anterior falhar. */
  models: string[];
  /** Tempo máximo de cada tentativa na IA. */
  timeoutMs: number;
  /** Quizzes que cada IP pode pedir por minuto. */
  rateLimitPerMinute: number;
  /**
   * Quantos proxies confiáveis ficam na frente do servidor (ex.: Vercel + Render = 2).
   * Define de onde o Express tira o IP real usado no limite por minuto. 0 = nenhum.
   */
  trustProxy: number;
}

// O lite vem primeiro por ser muito mais rápido (poucos segundos contra quase um minuto).
const DEFAULT_MODELS = 'gemini-flash-lite-latest,gemini-flash-latest';

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    port: positiveInt(env['PORT'], 4000),
    apiKey: env['GEMINI_API_KEY']?.trim() ?? '',
    models: (env['GEMINI_MODELS'] || DEFAULT_MODELS)
      .split(',')
      .map((model) => model.trim())
      .filter(Boolean),
    timeoutMs: positiveInt(env['GEMINI_TIMEOUT_MS'], 60_000),
    rateLimitPerMinute: positiveInt(env['RATE_LIMIT_PER_MINUTE'], 10),
    trustProxy: positiveInt(env['TRUST_PROXY'], 0),
  };
}

function positiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}
