import type { Difficulty, Question } from '../shared/quiz.ts';
import type { Config } from './config.ts';
import { ApiError } from './errors.ts';
import { buildPrompt, parseQuestions, responseSchema, systemInstruction } from './quiz.ts';

export type GenerateQuestions = (topic: string, difficulty: Difficulty) => Promise<Question[]>;

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

export function createGeminiGenerator(
  config: Pick<Config, 'apiKey' | 'models' | 'timeoutMs'>,
  fetchFn: typeof fetch = fetch,
): GenerateQuestions {
  async function askModel(model: string, topic: string, difficulty: Difficulty) {
    const response = await fetchFn(`${BASE_URL}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      // A chave vai no cabeçalho para não aparecer em logs de URL.
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: buildPrompt(topic, difficulty) }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema,
          thinkingConfig: { thinkingLevel: 'low' },
        },
      }),
      signal: AbortSignal.timeout(config.timeoutMs),
    });

    if (!response.ok) {
      throw toApiError(response.status, await response.text());
    }

    const body = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    };
    const answer = body.candidates?.[0]?.content?.parts
      ?.filter((part) => !part.thought)
      .map((part) => part.text ?? '')
      .join('');

    return parseQuestions(answer ?? '');
  }

  return async (topic, difficulty) => {
    if (!config.apiKey) {
      throw new ApiError(503, 'AI_NOT_CONFIGURED', 'A chave da IA não foi configurada no servidor.');
    }

    let lastError: unknown;
    for (const model of config.models) {
      try {
        return await askModel(model, topic, difficulty);
      } catch (error) {
        // Chave recusada falha em qualquer modelo: não adianta tentar o próximo.
        if (error instanceof ApiError && error.code === 'AI_AUTH') {
          throw error;
        }
        lastError = error;
        console.warn(`[gemini] ${model} falhou: ${describe(error)}`);
      }
    }

    if (lastError instanceof ApiError) {
      throw lastError;
    }
    if (lastError instanceof Error && lastError.name === 'TimeoutError') {
      throw new ApiError(504, 'AI_TIMEOUT', 'A IA demorou demais para responder. Tente novamente.');
    }
    throw new ApiError(
      502,
      'AI_INVALID_RESPONSE',
      'A IA não conseguiu montar o quiz. Tente novamente ou mude o tema.',
    );
  };
}

function toApiError(status: number, body: string): ApiError {
  if (status === 401 || status === 403 || /API[ _]key/i.test(body)) {
    return new ApiError(503, 'AI_AUTH', 'A chave da IA foi recusada. Verifique o servidor.');
  }
  if (status === 429) {
    return new ApiError(
      429,
      'AI_QUOTA',
      'O limite gratuito da IA foi atingido. Aguarde um pouco e tente novamente.',
    );
  }
  return new ApiError(502, 'AI_UNAVAILABLE', 'A IA está indisponível no momento. Tente novamente.');
}

function describe(error: unknown): string {
  if (error instanceof ApiError) return error.code;
  if (error instanceof Error) return `${error.name}: ${error.message.slice(0, 200)}`;
  return String(error);
}
