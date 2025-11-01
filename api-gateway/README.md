# 🚪 API Gateway - Sistema Estoque Raiz

API Gateway unificada que centraliza todos os microserviços do sistema.

## 🎯 Funcionalidades

- **Ponto único de entrada** para todos os serviços
- **Roteamento inteligente** para microserviços
- **Tratamento de erros** centralizado
- **CORS habilitado** para acesso externo

## 🚀 Como Executar

```bash
npm install
npm run start:dev
```

O API Gateway estará disponível em: `http://localhost:3000`

## 📡 Microserviços Integrados

1. **Auth Service** (porta 3001) - Autenticação
2. **Usuários Service** (porta 3002) - Gestão de usuários
3. **Unidades Service** (porta 3003) - Gestão de unidades
4. **Produtos Service** (porta 3004) - Produtos e categorias
5. **Movimentações Service** (porta 3005) - Movimentações de estoque
6. **Relatórios Service** (porta 3006) - Relatórios e análises

## 🔐 Autenticação

Todos os endpoints (exceto login) requerem autenticação via Bearer Token.

```
Authorization: Bearer {token}
```

## 📦 Tecnologias

- NestJS
- TypeScript
- Axios
- Express

## 🌐 Endpoints Disponíveis

### Auth

- `POST /auth/login`

### Usuários

- `POST /usuarios`
- `GET /usuarios`
- `GET /usuarios/:id`
- `PUT /usuarios/:id`
- `DELETE /usuarios/:id`

### Unidades

- `POST /unidades`
- `GET /unidades`
- `GET /unidades/:id`
- `PUT /unidades/:id`
- `DELETE /unidades/:id`

### Produtos

- `POST /produtos`
- `GET /produtos`
- `GET /produtos/:id`
- `PUT /produtos/:id`
- `DELETE /produtos/:id`
- `PUT /produtos/:id/aprovar`

### Categorias

- `POST /categorias`
- `GET /categorias`
- `GET /categorias/:id`
- `PUT /categorias/:id`
- `DELETE /categorias/:id`

### Movimentações

- `POST /movimentacoes`
- `GET /movimentacoes`
- `GET /movimentacoes/:id`

### Relatórios

- `GET /relatorios/curva-abc`
- `GET /relatorios/estatisticas`
