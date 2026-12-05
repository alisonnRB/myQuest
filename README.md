# myQuest

Gera quizzes de múltipla escolha sobre qualquer assunto, para estudar, usando o plano gratuito
da API do Google Gemini.

## Chave da API

1. Acesse <https://aistudio.google.com/apikey> e crie uma chave.
2. Copie `.env.example` para `.env` e preencha `GEMINI_API_KEY`.

A chave fica somente no servidor. O `.env` é ignorado pelo git: nunca faça commit dele.

## Rodar com Docker

```bash
docker compose up --build -d
```

Abra <http://localhost:4000>. Para parar: `docker compose down`.

Depois de alterar o `.env`, rode `docker compose up -d` de novo.

## Desenvolvimento

Requer Node 24 (veja `.nvmrc`).

```bash
npm ci
npm run dev        # API em :4000 e Angular em http://localhost:4200
npm test           # testes da API e do frontend
npm run typecheck
npm run build && npm start   # versão de produção sem Docker
```

## Estrutura

| Pasta     | Conteúdo                                   |
| --------- | ------------------------------------------ |
| `src/`    | Frontend Angular + Tailwind                |
| `server/` | API Express (TypeScript executado pelo Node) |
| `shared/` | Tipos usados pelos dois lados              |

## API

`POST /api/quiz`

```json
{ "topic": "Fotossíntese", "difficulty": "facil" }
```

`difficulty` aceita `facil`, `medio` ou `dificil`. A resposta traz `topic`, `difficulty` e
`questions`, cada uma com `question`, `options` (4), `correctIndex` e `explanation`.

Erros seguem o formato `{ "error": { "code": "...", "message": "..." } }`.

`GET /api/health` informa se o servidor está no ar e se há chave configurada.

## Limites

O plano gratuito do Gemini tem cota por minuto e por dia; confira a sua no AI Studio. Se um modelo
falhar, a API tenta o próximo da lista `GEMINI_MODELS`. As perguntas são geradas por IA e podem
conter erros: confira o que for importante.
