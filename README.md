<div align="center">

# 🧠 myQuest

**Gerador de quizzes de estudo com IA: escolha um assunto e a dificuldade e receba questões de múltipla escolha com explicação de cada resposta.**

![Angular](https://img.shields.io/badge/Angular_22-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript_6-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_24-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)

</div>

---

## 🎯 Propósito

Fazer exercícios de fixação é uma das formas mais eficientes de estudar, mas nem sempre existe uma lista de questões sobre o assunto exato que você está revisando. O **myQuest** resolve isso: o estudante digita qualquer tema ("Fotossíntese", "Revolução Francesa", "Big O"), escolhe a dificuldade e recebe na hora um quiz de múltipla escolha. Depois de responder, vê qual era a alternativa certa e **por quê**.

Tudo usando o plano gratuito da API do Google Gemini, sem custo para quem quiser rodar o próprio.

## ✨ Funcionalidades

- Quiz sobre **qualquer assunto**, em três níveis: fácil, médio e difícil.
- Questões com **4 alternativas** e **explicação** da resposta correta.
- Correção imediata, placar de acertos e resultado ao final, com opção de refazer ou gerar um novo quiz.
- Barra de progresso com atalhos para cada questão (fixa no celular, lateral no desktop).
- Mensagens de erro claras quando a cota da IA acaba ou o serviço está indisponível.

## 💡 Destaques técnicos

- **Saída estruturada da IA**: a requisição ao Gemini usa `responseMimeType: application/json` com um **schema de resposta**, e o resultado é validado no servidor antes de chegar ao usuário. Nada de "parsear texto livre".
- **Fallback entre modelos**: se um modelo falhar ou estourar a cota, a API tenta automaticamente o próximo da lista `GEMINI_MODELS`.
- **Chave da API só no servidor**, enviada em cabeçalho (`x-goog-api-key`) para não aparecer em logs de URL; o `.env` nunca vai para o Git.
- **Back-end seguro e previsível**: Express 5 com `helmet`, **rate limiting**, validação de entrada com **Zod**, timeout por requisição e formato padronizado de erro (`{ error: { code, message } }`).
- **Tipos compartilhados** entre front e back (`shared/`), então o contrato da API é verificado pelo TypeScript dos dois lados.
- **TypeScript rodando direto no Node 24**, sem etapa de build para o servidor.
- **Injeção de dependências para testar**: o gerador de questões recebe o `fetch` como parâmetro e o app recebe o gerador, o que permite testar a API sem chamar a IA de verdade.
- **Testes** da API (`node:test`) e do front-end (Vitest), além de checagem de tipos.
- **Angular moderno**: componentes standalone, novo control flow (`@if`, `@for`) e uma store baseada em **signals** para o estado do quiz.
- **Acessibilidade**: progresso anunciado com `aria-live`, navegação rotulada e resultado com `role="status"`.

## 🛠️ Stack

| Camada | Tecnologias |
|---|---|
| Front-end | Angular 22, Tailwind CSS 4 |
| Back-end | Node.js 24, Express 5, Zod, helmet, express-rate-limit |
| IA | Google Gemini API (plano gratuito) |
| Linguagem | TypeScript em todo o projeto |
| Testes | `node:test`, Vitest, jsdom |
| Infra | Docker, Docker Compose |

## 🚀 Como executar

### 1. Chave da API

1. Acesse <https://aistudio.google.com/apikey> e crie uma chave.
2. Copie `.env.example` para `.env` e preencha `GEMINI_API_KEY`.

### 2. Com Docker

```bash
docker compose up --build -d
```

Abra <http://localhost:4000>. Para parar: `docker compose down`. Depois de alterar o `.env`, rode `docker compose up -d` de novo.

### Sem Docker (Node 24, veja `.nvmrc`)

```bash
npm ci
npm run dev        # API em :4000 e Angular em http://localhost:4200
npm test           # testes da API e do front-end
npm run typecheck
npm run build && npm start   # versão de produção
```

## 🔌 API

`POST /api/quiz`

```json
{ "topic": "Fotossíntese", "difficulty": "facil" }
```

`difficulty` aceita `facil`, `medio` ou `dificil`. A resposta traz `topic`, `difficulty` e `questions`, cada uma com `question`, `options` (4), `correctIndex` e `explanation`.

`GET /api/health` informa se o servidor está no ar e se há chave configurada.

## 📁 Estrutura

| Pasta     | Conteúdo                                      |
| --------- | --------------------------------------------- |
| `src/`    | Front-end Angular + Tailwind                  |
| `server/` | API Express em TypeScript, executada pelo Node |
| `shared/` | Tipos usados pelos dois lados                 |

## ⚠️ Limites

O plano gratuito do Gemini tem cota por minuto e por dia; confira a sua no AI Studio. As perguntas são geradas por IA e podem conter erros: confira o que for importante.

## 👤 Autor

Desenvolvido por **Álison De Rozado Batista**.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/alisonrbatista/)
[![Portfólio](https://img.shields.io/badge/Portf%C3%B3lio-111111?style=flat-square&logo=vercel&logoColor=white)](https://new-portifolio-iota.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/alisonnRB)
