import express, { type ErrorRequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Quiz } from '../shared/quiz.ts';
import type { Config } from './config.ts';
import { ApiError } from './errors.ts';
import type { GenerateQuestions } from './gemini.ts';
import { quizRequestSchema } from './quiz.ts';

interface AppDeps {
  config: Config;
  generate: GenerateQuestions;
  /** Pasta com o build do Angular. Se não existir, só a API é servida. */
  staticDir?: string;
}

export function createApp({ config, generate, staticDir }: AppDeps) {
  const app = express();
  if (config.trustProxy > 0) app.set('trust proxy', config.trustProxy);

  app.use(
    helmet({
      // O app roda em HTTP local; estas duas opções quebrariam o acesso sem TLS.
      contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
      strictTransportSecurity: false,
    }),
  );

  const api = express.Router();

  api.get('/health', (_req, res) => {
    res.json({ status: 'ok', aiConfigured: Boolean(config.apiKey) });
  });

  api.post(
    '/quiz',
    rateLimit({
      windowMs: 60_000,
      limit: config.rateLimitPerMinute,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      handler: (_req, _res, next) =>
        next(new ApiError(429, 'RATE_LIMITED', 'Muitos pedidos seguidos. Aguarde um minuto.')),
    }),
    express.json({ limit: '2kb' }),
    async (req, res) => {
      const parsed = quizRequestSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        throw new ApiError(400, 'INVALID_REQUEST', parsed.error.issues[0]!.message);
      }

      const { topic, difficulty } = parsed.data;
      const quiz: Quiz = { topic, difficulty, questions: await generate(topic, difficulty) };
      res.json(quiz);
    },
  );

  api.use(() => {
    throw new ApiError(404, 'NOT_FOUND', 'Rota não encontrada.');
  });

  app.use('/api', api);

  if (staticDir && existsSync(join(staticDir, 'index.html'))) {
    // Arquivos com hash no nome podem ficar em cache; o index.html não.
    app.use(
      express.static(staticDir, {
        index: false,
        setHeaders: (res, path) => {
          if (/-[A-Z0-9]{8}\.\w+$/.test(path)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      }),
    );
    app.get('/{*path}', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile('index.html', { root: staticDir });
    });
  }

  const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
    let apiError: ApiError;
    if (error instanceof ApiError) {
      apiError = error;
    } else if (error?.status >= 400 && error?.status < 500) {
      // Erros do express.json: corpo grande demais ou JSON malformado.
      apiError = new ApiError(error.status, 'INVALID_REQUEST', 'Requisição inválida.');
    } else {
      console.error(error);
      apiError = new ApiError(500, 'INTERNAL', 'Erro interno no servidor.');
    }
    res.status(apiError.status).json({ error: { code: apiError.code, message: apiError.message } });
  };
  app.use(handleError);

  return app;
}
