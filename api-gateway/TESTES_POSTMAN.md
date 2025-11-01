# 📋 Testes Postman - API Gateway

## 🔐 Configuração Inicial

**Base URL:** `http://localhost:3000`

### Variáveis de Ambiente

```
base_url: http://localhost:3000
token: (será preenchido após login)
```

---

## 🧪 Testes Completos - API Gateway

### 1️⃣ **LOGIN**

**POST** `/auth/login`

**Body:**

```json
{
  "email": "gerente@empresa.com",
  "senha": "senha123"
}
```

**Resultado Esperado:** ✅

- Status: `200 OK`
- Retorna token JWT
- Salvar token na variável `{{token}}`

---

## 👥 USUÁRIOS

### 2️⃣ **Criar Usuário**

**POST** `/usuarios`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Body:**

```json
{
  "nome": "João Silva",
  "email": "joao@empresa.com",
  "senha": "senha123",
  "cargo": "funcionario",
  "unidade_id": 1
}
```

### 3️⃣ **Listar Usuários**

**GET** `/usuarios`

**Headers:**

```
Authorization: Bearer {{token}}
```

### 4️⃣ **Buscar Usuário por ID**

**GET** `/usuarios/1`

**Headers:**

```
Authorization: Bearer {{token}}
```

### 5️⃣ **Atualizar Usuário**

**PUT** `/usuarios/1`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Body:**

```json
{
  "nome": "João Silva Atualizado"
}
```

### 6️⃣ **Deletar Usuário**

**DELETE** `/usuarios/1`

**Headers:**

```
Authorization: Bearer {{token}}
```

---

## 🏢 UNIDADES

### 7️⃣ **Criar Unidade**

**POST** `/unidades`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Body:**

```json
{
  "nome": "Unidade Centro",
  "endereco": "Rua Principal, 123",
  "telefone": "(11) 99999-9999"
}
```

### 8️⃣ **Listar Unidades**

**GET** `/unidades`

**Headers:**

```
Authorization: Bearer {{token}}
```

### 9️⃣ **Buscar Unidade por ID**

**GET** `/unidades/1`

**Headers:**

```
Authorization: Bearer {{token}}
```

### 🔟 **Atualizar Unidade**

**PUT** `/unidades/1`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Body:**

```json
{
  "telefone": "(11) 88888-8888"
}
```

---

## 🏷️ CATEGORIAS

### 1️⃣1️⃣ **Criar Categoria**

**POST** `/categorias`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Body:**

```json
{
  "nome": "Eletrônicos",
  "descricao": "Produtos eletrônicos em geral"
}
```

### 1️⃣2️⃣ **Listar Categorias**

**GET** `/categorias`

**Headers:**

```
Authorization: Bearer {{token}}
```

---

## 📦 PRODUTOS

### 1️⃣3️⃣ **Criar Produto**

**POST** `/produtos`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Body:**

```json
{
  "nome": "Notebook Dell",
  "descricao": "Notebook Dell Inspiron 15",
  "preco_venda": 3500.0,
  "preco_custo": 2800.0,
  "quantidade_estoque": 10,
  "estoque_minimo": 2,
  "codigo_barras": "7891234567890",
  "categoria_id": 1,
  "unidade_id": 1
}
```

### 1️⃣4️⃣ **Listar Produtos**

**GET** `/produtos`

**Headers:**

```
Authorization: Bearer {{token}}
```

### 1️⃣5️⃣ **Buscar Produto por ID**

**GET** `/produtos/1`

**Headers:**

```
Authorization: Bearer {{token}}
```

### 1️⃣6️⃣ **Atualizar Produto**

**PUT** `/produtos/1`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Body:**

```json
{
  "preco_venda": 3200.0
}
```

### 1️⃣7️⃣ **Aprovar Produto (Gerente)**

**PUT** `/produtos/1/aprovar`

**Headers:**

```
Authorization: Bearer {{token}}
```

### 1️⃣8️⃣ **Filtrar Produtos**

**GET** `/produtos?status=ATIVO&categoria_id=1`

**Headers:**

```
Authorization: Bearer {{token}}
```

---

## 📊 MOVIMENTAÇÕES

### 1️⃣9️⃣ **Criar Movimentação - ENTRADA**

**POST** `/movimentacoes`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Body:**

```json
{
  "tipo": "ENTRADA",
  "quantidade": 50,
  "produto_id": 1,
  "observacao": "Entrada de estoque",
  "documento": "NF-12345"
}
```

### 2️⃣0️⃣ **Criar Movimentação - SAÍDA**

**POST** `/movimentacoes`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Body:**

```json
{
  "tipo": "SAIDA",
  "quantidade": 10,
  "produto_id": 1,
  "observacao": "Venda para cliente"
}
```

### 2️⃣1️⃣ **Criar Movimentação - TRANSFERÊNCIA**

**POST** `/movimentacoes`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Body:**

```json
{
  "tipo": "TRANSFERENCIA",
  "quantidade": 20,
  "produto_id": 1,
  "unidade_origem_id": 1,
  "unidade_destino_id": 2,
  "observacao": "Transferência entre unidades"
}
```

### 2️⃣2️⃣ **Listar Movimentações**

**GET** `/movimentacoes`

**Headers:**

```
Authorization: Bearer {{token}}
```

### 2️⃣3️⃣ **Buscar Movimentação por ID**

**GET** `/movimentacoes/1`

**Headers:**

```
Authorization: Bearer {{token}}
```

### 2️⃣4️⃣ **Filtrar Movimentações**

**GET** `/movimentacoes?tipo=ENTRADA&data_inicio=2025-01-01&data_fim=2025-12-31`

**Headers:**

```
Authorization: Bearer {{token}}
```

---

## 📈 RELATÓRIOS

### 2️⃣5️⃣ **Gerar Curva ABC**

**GET** `/relatorios/curva-abc?data_inicio=2025-01-01&data_fim=2025-12-31`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Resultado Esperado:**

- Produtos classificados em A, B, C
- Resumo por classificação
- Estatísticas gerais

### 2️⃣6️⃣ **Estatísticas Gerais**

**GET** `/relatorios/estatisticas`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Resultado Esperado:**

- Total de movimentações
- Total de entradas e saídas
- Movimentações por mês

### 2️⃣7️⃣ **Curva ABC por Unidade**

**GET** `/relatorios/curva-abc?data_inicio=2025-01-01&data_fim=2025-12-31&unidade_id=1`

**Headers:**

```
Authorization: Bearer {{token_gerente}}
```

---

## ❌ Testes de Erro

### 2️⃣8️⃣ **Erro: Login com Credenciais Inválidas**

**POST** `/auth/login`

**Body:**

```json
{
  "email": "invalido@email.com",
  "senha": "senhaerrada"
}
```

**Resultado Esperado:** ❌

- Status: `401 Unauthorized`

### 2️⃣9️⃣ **Erro: Acesso sem Token**

**GET** `/usuarios`

**Headers:** _(sem Authorization)_

**Resultado Esperado:** ❌

- Status: `401 Unauthorized`

### 3️⃣0️⃣ **Erro: Criar Produto sem Campos Obrigatórios**

**POST** `/produtos`

**Headers:**

```
Authorization: Bearer {{token}}
```

**Body:**

```json
{
  "nome": "Produto Incompleto"
}
```

**Resultado Esperado:** ❌

- Status: `400 Bad Request`

---

## 🎯 Cenários de Teste Completos

### **Cenário 1: Fluxo Completo do Sistema**

1. **Login** → Obter token
2. **Criar Unidade** → Unidade Centro
3. **Criar Categoria** → Eletrônicos
4. **Criar Usuário** → Funcionário da unidade
5. **Criar Produto** → Notebook (status PENDENTE)
6. **Aprovar Produto** (gerente) → Status ATIVO
7. **Criar Entrada** → 100 unidades
8. **Criar Saída** → 30 unidades
9. **Gerar Curva ABC** → Ver análise
10. **Estatísticas** → Ver resumo

### **Cenário 2: Controle de Permissões**

1. **Login como funcionário**
2. **Tentar criar unidade** ❌ (apenas gerente)
3. **Tentar aprovar produto** ❌ (apenas gerente)
4. **Criar movimentação na sua unidade** ✅
5. **Login como gerente**
6. **Todas as operações** ✅

### **Cenário 3: Integração Entre Serviços**

1. **Criar produto** (Produtos Service)
2. **Criar movimentação** (Movimentações Service)
3. **Gerar relatório** (Relatórios Service)
4. **Verificar dados consistentes** em todos os serviços

---

## 📊 Collection Postman Exportada

```json
{
  "info": {
    "name": "API Gateway - Sistema Estoque Raiz",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"gerente@empresa.com\",\n  \"senha\": \"senha123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{base_url}}/auth/login",
              "host": ["{{base_url}}"],
              "path": ["auth", "login"]
            }
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3000"
    }
  ]
}
```

---

## ✅ Checklist de Testes

### **Autenticação**

- [ ] Login com sucesso
- [ ] Login com credenciais inválidas
- [ ] Acesso sem token
- [ ] Token expirado

### **Usuários**

- [ ] Criar usuário
- [ ] Listar usuários
- [ ] Buscar por ID
- [ ] Atualizar usuário
- [ ] Deletar usuário

### **Unidades**

- [ ] Criar unidade (apenas gerente)
- [ ] Listar unidades
- [ ] Buscar por ID
- [ ] Atualizar unidade

### **Produtos e Categorias**

- [ ] Criar categoria
- [ ] Criar produto
- [ ] Aprovar produto (gerente)
- [ ] Listar produtos
- [ ] Filtrar produtos
- [ ] Atualizar produto

### **Movimentações**

- [ ] Criar ENTRADA
- [ ] Criar SAÍDA
- [ ] Criar TRANSFERÊNCIA
- [ ] Listar movimentações
- [ ] Filtrar por tipo/data

### **Relatórios**

- [ ] Gerar Curva ABC
- [ ] Estatísticas gerais
- [ ] Filtrar por unidade

---

## 🚀 Como Usar

1. **Importe a collection** no Postman
2. **Configure a variável** `base_url` = `http://localhost:3000`
3. **Faça login** e copie o token
4. **Salve o token** na variável `{{token}}`
5. **Execute os testes** na ordem sugerida

---

## 📝 Notas Importantes

1. **API Gateway** unifica todos os microserviços
2. **Porta única**: `3000` para todas as requisições
3. **Autenticação centralizada** via Auth Service
4. **Roteamento automático** para cada microserviço
5. **Tratamento de erros** padronizado
6. **CORS habilitado** para acesso externo

---

## 🌐 Arquitetura

```
Cliente (Postman/Frontend)
         ↓
   API Gateway (3000)
         ↓
   ┌─────┴─────┬─────────┬──────────┬─────────────┬─────────────┐
   ↓           ↓         ↓          ↓             ↓             ↓
Auth(3001) Usuários(3002) Unidades(3003) Produtos(3004) Movimentações(3005) Relatórios(3006)
```
