# RastrIA Mobile

App do RastrIA em React Native + TypeScript (Expo SDK 58, Expo Router).

**Estado atual: somente a parte visual.** Os dados são de demonstração (`src/data/mock.ts`) e ficam em memória: fechar o app reinicia tudo. Login, GPS, mapa e Resumo IA ainda são simulados.

## Rodando

```bash
npm install
npm start          # abre no Expo Go ou no emulador
npm run typecheck
npm run lint
```

## Estrutura

```
src/
  app/          rotas (Expo Router): login, (tabs), checkout, checkin, trajeto/[id]
  components/   componentes visuais compartilhados
  theme/        cores do wireframe e tema claro/escuro
  state/        estado do app e regras de check-out/check-in
  data/         tipos e dados de demonstração
  lib/          formatação e utilitários
```

O nome exibido no app fica em `src/lib/brand.ts`; o do launcher, em `app.json`.
