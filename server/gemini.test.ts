import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { QUESTION_COUNT } from '../shared/quiz.ts';
import { createGeminiGenerator } from './gemini.ts';
import { parseQuestions } from './quiz.ts';

const questions = Array.from({ length: QUESTION_COUNT }, (_, i) => ({
  question: `Pergunta ${i}`,
  options: ['certa', 'b', 'c', 'd'],
  correctIndex: 0,
  explanation: 'Porque sim.',
}));

const ok = (text: string) => Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
const good = () => ok(JSON.stringify({ questions }));

function setup(responses: (() => Response)[], apiKey = 'k') {
  const urls: string[] = [];
  const fetchFn = (async (url: string) => {
    urls.push(url);
    return responses.shift()!();
  }) as unknown as typeof fetch;

  return {
    urls,
    generate: createGeminiGenerator({ apiKey, models: ['m1', 'm2'], timeoutMs: 1000 }, fetchFn),
  };
}

describe('parseQuestions', () => {
  it('mantém a resposta certa depois de embaralhar', () => {
    for (const random of [() => 0, () => 0.5, () => 0.99]) {
      for (const q of parseQuestions(JSON.stringify({ questions }), random)) {
        assert.equal(q.options[q.correctIndex], 'certa');
      }
    }
  });

  it('rejeita respostas incompletas ou com alternativas repetidas', () => {
    assert.throws(() => parseQuestions('não é json'));
    assert.throws(() => parseQuestions(JSON.stringify({ questions: questions.slice(1) })));
    const repeated = [{ ...questions[0]!, options: ['a', 'A', 'c', 'd'] }, ...questions.slice(1)];
    assert.throws(() => parseQuestions(JSON.stringify({ questions: repeated })));
  });
});

describe('createGeminiGenerator', () => {
  it('passa para o próximo modelo quando o primeiro estoura a cota', async (t) => {
    t.mock.method(console, 'warn', () => {});
    const { generate, urls } = setup([() => new Response('', { status: 429 }), good]);
    assert.equal((await generate('tema', 'facil')).length, QUESTION_COUNT);
    assert.match(urls[0]!, /m1:generateContent$/);
    assert.match(urls[1]!, /m2:generateContent$/);
  });

  it('passa para o próximo modelo quando a resposta é inválida', async (t) => {
    t.mock.method(console, 'warn', () => {});
    const { generate } = setup([() => ok('{}'), good]);
    assert.equal((await generate('tema', 'facil')).length, QUESTION_COUNT);
  });

  it('não insiste quando a chave é recusada', async () => {
    const { generate, urls } = setup([() => new Response('API key not valid', { status: 400 })]);
    await assert.rejects(generate('tema', 'facil'), { code: 'AI_AUTH', status: 503 });
    assert.equal(urls.length, 1);
  });

  it('avisa quando todos os modelos falham', async (t) => {
    t.mock.method(console, 'warn', () => {});
    const busy = () => new Response('', { status: 429 });
    await assert.rejects(setup([busy, busy]).generate('tema', 'facil'), { code: 'AI_QUOTA' });
  });

  it('não chama a IA sem chave', async () => {
    const { generate, urls } = setup([], '');
    await assert.rejects(generate('tema', 'facil'), { code: 'AI_NOT_CONFIGURED' });
    assert.equal(urls.length, 0);
  });
});
