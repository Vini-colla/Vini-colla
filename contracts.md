# Contratos de Integração - FinanceIA

## A) API Contracts (Backend Routes)

### 1. **Transações Financeiras**
```
POST /api/transacoes - Criar nova transação
GET /api/transacoes - Listar transações (com filtros)
PUT /api/transacoes/:id - Atualizar transação
DELETE /api/transacoes/:id - Remover transação
```

### 2. **Investimentos**
```
POST /api/investimentos - Adicionar investimento
GET /api/investimentos - Listar investimentos
PUT /api/investimentos/:id - Atualizar investimento
DELETE /api/investimentos/:id - Remover investimento
GET /api/investimentos/calculadora - Calcular projeções
```

### 3. **Metas Financeiras**
```
POST /api/metas - Criar nova meta
GET /api/metas - Listar metas
PUT /api/metas/:id - Atualizar progresso da meta
DELETE /api/metas/:id - Remover meta
```

### 4. **Estratégias de Renda Passiva**
```
GET /api/estrategias - Listar estratégias disponíveis
POST /api/estrategias/simular - Simular estratégia
```

### 5. **Dashboard & Analytics**
```
GET /api/dashboard - Dados consolidados do dashboard
GET /api/analytics/patrimonio - Evolução do patrimônio
GET /api/analytics/distribuicao - Distribuição de investimentos
```

### 6. **Dicas Inteligentes (IA)**
```
POST /api/dicas/gerar - Gerar dicas personalizadas com IA
POST /api/dicas/pergunta - Responder pergunta específica do usuário
GET /api/dicas/rapidas - Obter dicas pré-definidas
```

## B) Dados Mock → Dados Reais

### **mock.js será substituído por:**

1. **Transações**: Salvas no MongoDB com schema:
   ```js
   {
     data: Date,
     tipo: String, // 'receita' | 'gasto'
     categoria: String,
     valor: Number,
     descricao: String,
     userId: ObjectId
   }
   ```

2. **Investimentos**: Schema MongoDB:
   ```js
   {
     tipo: String, // 'FII', 'Ação', 'CDB', etc.
     nome: String,
     valor: Number,
     rentabilidade: Number,
     categoria: String, // 'Renda Fixa' | 'Renda Variável'
     userId: ObjectId
   }
   ```

3. **Metas**: Schema MongoDB:
   ```js
   {
     nome: String,
     valorMeta: Number,
     valorAtual: Number,
     prazo: Date,
     status: String, // 'em_andamento' | 'concluida'
     userId: ObjectId
   }
   ```

## C) Implementação Backend

### **1. Models (MongoDB Schemas)**
- `Transaction.js` - Para transações financeiras
- `Investment.js` - Para investimentos
- `Goal.js` - Para metas financeiras
- `User.js` - Perfil do usuário (se necessário)

### **2. Controllers**
- `TransactionController.js` - CRUD de transações
- `InvestmentController.js` - CRUD de investimentos + calculadora
- `GoalController.js` - CRUD de metas
- `DashboardController.js` - Dados consolidados
- `AIController.js` - Integração com Emergent LLM

### **3. Services**
- `AIService.js` - Comunicação com Emergent LLM Key
- `CalculatorService.js` - Cálculos financeiros
- `AnalyticsService.js` - Geração de relatórios

## D) Integração Frontend ↔ Backend

### **1. Substituições no Frontend:**

**Dashboard.jsx:**
- Remover `import { mockData }` 
- Adicionar `useEffect` para buscar dados via `GET /api/dashboard`
- Substituir dados estáticos por estado do React

**Planilha.jsx:**
- Substituir `setTransacoes([transacao, ...transacoes])` por `POST /api/transacoes`
- Carregar transações via `GET /api/transacoes`
- Implementar edição/exclusão real

**Investimentos.jsx:**
- Integrar calculadora com `GET /api/investimentos/calculadora`
- CRUD real via APIs de investimentos

**Metas.jsx:**
- Persistir metas no banco via `POST /api/metas`
- Atualizar progresso via `PUT /api/metas/:id`

**Dicas.jsx:**
- Substituir `simularRespostaIA()` por `POST /api/dicas/pergunta`
- Integração real com Emergent LLM Key

### **2. Estado Global (se necessário):**
- Usar Context API ou simples useState para compartilhar dados
- Implementar loading states e error handling

## E) IA Integration (Emergent LLM Key)

### **Funcionalidades IA:**
1. **Análise de Perfil**: Analisar padrões de gastos/investimentos
2. **Recomendações Personalizadas**: Baseadas no perfil e objetivos
3. **Respostas a Perguntas**: Chat inteligente sobre finanças
4. **Alertas Inteligentes**: Notificações sobre oportunidades

### **Prompts de IA:**
```
Sistema: Você é um consultor financeiro especialista em investimentos e planejamento financeiro no Brasil.

Dados do usuário: {userData}
Pergunta: {userQuestion}

Forneça uma resposta personalizada, prática e aplicável à realidade brasileira.
```

## F) Testing & Validation

### **Backend Testing:**
1. Testar todas as rotas CRUD
2. Validar integração com MongoDB
3. Testar respostas da IA
4. Verificar cálculos financeiros

### **Frontend Integration:**
1. Verificar carregamento de dados reais
2. Testar formulários de criação/edição
3. Validar navegação entre páginas
4. Confirmar funcionalidade da IA

## G) Environment Variables

```env
# Backend (.env)
MONGO_URL=<existing>
DB_NAME=<existing>
EMERGENT_LLM_KEY=<to be obtained>

# Frontend (.env) 
REACT_APP_BACKEND_URL=<existing>
```

---

**Implementação em fases:**
1. ✅ Frontend com mock (CONCLUÍDO)
2. 🔄 Backend APIs + MongoDB schemas
3. 🔄 Integração Emergent LLM Key  
4. 🔄 Substituir mock por dados reais
5. 🔄 Testes e refinamentos