import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { describe, it, type TestContext } from 'node:test';
import { createApp } from './app.ts';
import { loadConfig } from './config.ts';
import type { GenerateQuestions } from './gemini.ts';

const question = { question: 'P?', options: ['a', 'b', 'c', 'd'], correctIndex: 0, explanation: 'E' };

async function start(t: TestContext, generate: GenerateQuestions, env: NodeJS.ProcessEnv = {}) {
  const config = loadConfig({ GEMINI_API_KEY: 'chave-de-teste', ...env });
  const server = createApp({ config, generate }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;

  return {
    base,
    post: (body: string) =>
      fetch(`${base}/quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      }),
  };
}

const valid = JSON.stringify({ topic: '  Fotossíntese ', difficulty: 'medio' });

describe('API', () => {
  it('informa se a chave está configurada sem revelá-la', async (t) => {
    const { base } = await start(t, async () => []);
    const body = await (await fetch(`${base}/health`)).text();
    assert.deepEqual(JSON.parse(body), { status: 'ok', aiConfigured: true });
  });

  it('gera um quiz com o tema sem espaços sobrando', async (t) => {
    const { post } = await start(t, async () => [question]);
    const response = await post(valid);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      topic: 'Fotossíntese',
      difficulty: 'medio',
      questions: [question],
    });
  });

  it('recusa entradas inválidas sem chamar a IA', async (t) => {
    let calls = 0;
    const { post } = await start(t, async () => (calls++, []));
    for (const body of [
      '{}',
      '{"topic":"a","difficulty":"facil"}',
      '{"topic":"história","difficulty":"impossivel"}',
      '{quebrado',
      JSON.stringify({ topic: 'x'.repeat(5000), difficulty: 'facil' }),
    ]) {
      const response = await post(body);
      assert.ok(response.status === 400 || response.status === 413, `${response.status}`);
      assert.equal(((await response.json()) as any).error.code, 'INVALID_REQUEST');
    }
    assert.equal(calls, 0);
  });

  it('limita pedidos repetidos', async (t) => {
    const { post } = await start(t, async () => [question], { RATE_LIMIT_PER_MINUTE: '2' });
    await post(valid);
    await post(valid);
    const response = await post(valid);
    assert.equal(response.status, 429);
    assert.equal(((await response.json()) as any).error.code, 'RATE_LIMITED');
  });

  it('não vaza detalhes de erros inesperados', async (t) => {
    t.mock.method(console, 'error', () => {});
    const { post } = await start(t, async () => {
      throw new Error('segredo interno');
    });
    const response = await post(valid);
    assert.equal(response.status, 500);
    assert.doesNotMatch(await response.text(), /segredo/);
  });

  it('responde 404 em JSON para rotas desconhecidas', async (t) => {
    const { base } = await start(t, async () => []);
    const response = await fetch(`${base}/nada`);
    assert.equal(response.status, 404);
    assert.equal(((await response.json()) as any).error.code, 'NOT_FOUND');
  });
});
