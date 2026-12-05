import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

// Em hospedagem gratuita a API "dorme" sem uso e leva alguns segundos para voltar.
// Um pedido leve ao abrir a página já a acorda enquanto a pessoa escolhe o assunto.
fetch('/api/health', { cache: 'no-store' }).catch(() => {});

bootstrapApplication(App, appConfig).catch((error) => console.error(error));
