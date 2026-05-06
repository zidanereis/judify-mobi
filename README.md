# Judify Mobile (Frontend)

Aplicativo frontend em Expo/React Native para o sistema Judify.

## 1. Pré-requisitos

- Node.js 18+ (recomendado 20+)
- npm
- Backend Judify rodando e acessível na rede

Opcional:
- Expo Go no celular (Android/iOS)
- Emulador Android/iOS

## 2. Clonar e instalar

```bash
npm install
```

## 3. Configurar variáveis de ambiente

Crie/edite o arquivo `.env` na raiz do projeto com:

```env
EXPO_PUBLIC_API_URL=http://SEU_IP:PORTA/api/v1
```

Exemplos:
- Backend em `3333`: `http://192.168.1.10:3333/api/v1`
- Backend em `8000`: `http://192.168.1.10:8000/api/v1`

Importante:
- A porta precisa ser a mesma do backend.
- Em celular/emulador, não use `localhost`; use o IP da máquina que roda o backend.

## 4. Rodar o app

### Desenvolvimento padrão

```bash
npx expo start
```

### Rodar no navegador (web)

```bash
npx expo start --web
```

### Rodar no Android

```bash
npx expo start --android
```

### Rodar no iOS

```bash
npx expo start --ios
```

Se alterar `.env`, reinicie com cache limpo:

```bash
npx expo start -c
```

## 5. Fluxo de autenticação

- Login em `POST /auth/login`
- Tokens salvos localmente
  - Web: `localStorage`
  - Mobile: `expo-secure-store`
- Refresh automático em `401` via `POST /auth/refresh-token`
- Logout via `POST /auth/logout`

## 6. Funcionalidades de tarefas

- Listar tarefas: `GET /tarefas/minhas-tarefas`
- Ver detalhe: `GET /tarefas/{id}`
- Criar tarefa: `POST /tarefas`
- Excluir tarefa: `DELETE /tarefas/{id}`

Na aba de tarefas:
- Botão `+` cria nova tarefa
- Botão `Excluir` remove tarefa existente

## 7. Endpoints esperados do backend

### Login (`POST /auth/login`)
Resposta esperada contendo:
- `access_token` (ou `accessToken`)
- `refresh_token` (ou `refreshToken`)

### Usuário logado (`GET /users/me`)
Retorna os dados do usuário autenticado.

## 8. Troubleshooting

### Erro `Unauthorized` em tarefas

- Verifique se a rota `/tarefas/minhas-tarefas` aceita o mesmo token Bearer do login.
- Confirme permissões/roles do usuário no backend.
- Verifique no DevTools (Network) se o header `Authorization: Bearer ...` está sendo enviado.

### Login não conecta no celular

- Confirme IP/porta no `.env`
- Backend deve escutar em `0.0.0.0`
- Verifique CORS/liberação de rede local

### Mudou `.env` e não refletiu

```bash
npx expo start -c
```

## 9. Estrutura principal

- `src/app/(auth)/login.tsx`: tela de login
- `src/context/auth.tsx`: contexto de autenticação
- `src/lib/api.ts`: cliente HTTP com refresh automático
- `src/lib/auth-storage.ts`: storage de token (web/mobile)
- `src/app/(app)/(tabs)/tarefas.tsx`: listagem/criação/exclusão de tarefas

## 10. Scripts disponíveis

```bash
npm run start
npm run web
npm run android
npm run ios
```
