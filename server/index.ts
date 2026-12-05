import { join } from 'node:path';
import { createApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createGeminiGenerator } from './gemini.ts';

const config = loadConfig();
const app = createApp({
  config,
  generate: createGeminiGenerator(config),
  staticDir: join(import.meta.dirname, '../dist/myquest/browser'),
});

const server = app.listen(config.port, (error) => {
  if (error) throw error;
  console.log(`myQuest em http://localhost:${config.port}`);
  if (!config.apiKey) {
    console.warn('GEMINI_API_KEY não definida: a geração de quizzes está desativada.');
  }
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    server.close(() => process.exit(0));
    server.closeIdleConnections();
  });
}
