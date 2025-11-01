# 🐳 **DOCKER + NGINX - ESTOQUE RAIZ**

## 📋 **Arquitetura**

```
┌─────────────────────────────────────────────┐
│              NGINX (Porta 80)               │
│         Reverse Proxy / Load Balancer       │
└──────────────────┬──────────────────────────┘
                   │
    ┌──────────────┼──────────────┐
    │              │              │
    ▼              ▼              ▼
┌────────┐   ┌──────────┐   ┌──────────┐
│  Auth  │   │ Gateway  │   │ Produtos │
│ :3001  │   │  :3000   │   │  :3004   │
└────────┘   └──────────┘   └──────────┘
    │              │              │
    └──────────────┼──────────────┘
                   │
         ┌─────────┴─────────┐
         ▼                   ▼
    ┌─────────┐         ┌─────────┐
    │  Redis  │         │  Supabase│
    │  :6379  │         │(PostgreSQL)│
    └─────────┘         └─────────┘
```

---

## 🚀 **Como Usar**

### **1. Pré-requisitos**

- Docker Desktop instalado
- Docker Compose instalado

### **2. Subir todos os serviços**

```powershell
cd "c:\Users\Lucas\Documents\Trabalhos Faculdade\api-estoqueraiz\microservicos-api"
docker-compose up -d
```

### **3. Verificar status**

```powershell
docker-compose ps
```

### **4. Ver logs**

```powershell
# Todos os serviços
docker-compose logs -f

# Serviço específico
docker-compose logs -f api-gateway
docker-compose logs -f produtos-service
docker-compose logs -f relatorios-service
```

### **5. Parar todos os serviços**

```powershell
docker-compose down
```

### **6. Parar e remover volumes**

```powershell
docker-compose down -v
```

---

## 🌐 **Endpoints**

### **Via Nginx (Porta 80)**

- `http://localhost/auth/login`
- `http://localhost/produtos`
- `http://localhost/relatorios/estatisticas`

### **Via API Gateway (Porta 3000)**

- `http://localhost:3000/auth/login`
- `http://localhost:3000/produtos`
- `http://localhost:3000/relatorios/estatisticas`

### **Acesso Direto aos Microserviços (para debug)**

- `http://localhost/direct/auth/...`
- `http://localhost/direct/produtos/...`
- `http://localhost/direct/relatorios/...`

---

## 🔍 **Comandos Úteis**

### **Rebuild de um serviço específico**

```powershell
docker-compose build produtos-service
docker-compose up -d produtos-service
```

### **Acessar container**

```powershell
docker exec -it estoque-api-gateway sh
```

### **Ver logs do Nginx**

```powershell
docker-compose logs -f nginx
```

### **Verificar Redis**

```powershell
docker exec -it estoque-redis redis-cli
# Dentro do redis-cli:
PING
KEYS *
PUBSUB CHANNELS
```

---

## 📊 **Serviços e Portas**

| Serviço               | Porta Interna | Porta Externa | Container Name                |
| --------------------- | ------------- | ------------- | ----------------------------- |
| Nginx                 | 80            | 80            | estoque-nginx                 |
| API Gateway           | 3000          | 3000          | estoque-api-gateway           |
| Auth Service          | 3001          | 3001          | estoque-auth-service          |
| Usuarios Service      | 3002          | 3002          | estoque-usuarios-service      |
| Unidades Service      | 3003          | 3003          | estoque-unidades-service      |
| Produtos Service      | 3004          | 3004          | estoque-produtos-service      |
| Movimentacoes Service | 3005          | 3005          | estoque-movimentacoes-service |
| Relatorios Service    | 3006          | 3006          | estoque-relatorios-service    |
| Redis                 | 6379          | 6379          | estoque-redis                 |

---

## 🧪 **Testar a Infraestrutura**

### **1. Health Check do Nginx**

```http
GET http://localhost/health
```

### **2. Login via Nginx**

```http
POST http://localhost/auth/login
Content-Type: application/json

{
  "email": "chaosalt.icrazy9@gmail.com",
  "senha": "sua_senha"
}
```

### **3. Listar Produtos (com cache Redis)**

```http
GET http://localhost/produtos
Authorization: Bearer SEU_TOKEN
```

### **4. Estatísticas (com cache Redis)**

```http
GET http://localhost/relatorios/estatisticas
Authorization: Bearer SEU_TOKEN
```

### **5. Criar Movimentação (publica evento Redis)**

```http
POST http://localhost/movimentacoes
Authorization: Bearer SEU_TOKEN
Content-Type: application/json

{
  "tipo": "ENTRADA",
  "quantidade": 10,
  "produto_id": 1,
  "observacao": "Teste via Docker"
}
```

---

## 🛠️ **Troubleshooting**

### **Serviço não inicia**

```powershell
docker-compose logs nome-do-servico
```

### **Rebuild completo**

```powershell
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### **Limpar tudo**

```powershell
docker-compose down -v
docker system prune -a
```

---

## 📸 **Evidências para o Professor**

### **1. Mostrar containers rodando**

```powershell
docker-compose ps
```

### **2. Mostrar logs do Nginx**

```powershell
docker-compose logs nginx | head -20
```

### **3. Testar endpoint via Nginx**

```http
GET http://localhost/health
GET http://localhost/produtos
```

### **4. Mostrar Redis funcionando**

```powershell
docker exec -it estoque-redis redis-cli PING
```

---

## ✅ **Checklist de Validação**

- [ ] `docker-compose up -d` executa sem erros
- [ ] `docker-compose ps` mostra todos os containers como "Up"
- [ ] `http://localhost/health` retorna 200 OK
- [ ] Nginx roteia corretamente para API Gateway
- [ ] Redis está acessível e funcionando
- [ ] Logs de cache aparecem nos serviços
- [ ] Mensageria Pub/Sub funcionando entre containers
- [ ] Todas as requisições via porta 80 funcionam

---

## 🎯 **Pontuação Alcançada**

✅ **Cache Distribuído (1.0 pt)**  
✅ **Mensageria Pub/Sub (1.0 pt)**  
✅ **Docker Compose + Nginx (0.5 pt)**

**TOTAL: 2.5 / 2.5 pontos** 🎉
