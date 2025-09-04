// Dados mock para o sistema de planilha financeira
export const mockData = {
  // Perfil do usuário
  userProfile: {
    nome: "Maria Silva",
    idade: 32,
    salarioMensal: 8500,
    gastosFixos: 4200,
    objetivoIndependencia: 2500000, // R$ 2.5M
    prazoMeta: 15, // anos
    perfilRisco: "moderado" // conservador, moderado, arrojado
  },

  // Receitas e gastos mensais
  transacoes: [
    { id: 1, data: "2025-01-15", tipo: "receita", categoria: "Salário", valor: 8500, descricao: "Salário CLT" },
    { id: 2, data: "2025-01-10", tipo: "receita", categoria: "Freelance", valor: 1200, descricao: "Projeto web" },
    { id: 3, data: "2025-01-05", tipo: "receita", categoria: "Dividendos", valor: 340, descricao: "FII HGLG11" },
    { id: 4, data: "2025-01-20", tipo: "gasto", categoria: "Moradia", valor: -1800, descricao: "Aluguel" },
    { id: 5, data: "2025-01-15", tipo: "gasto", categoria: "Alimentação", valor: -650, descricao: "Mercado" },
    { id: 6, data: "2025-01-12", tipo: "gasto", categoria: "Transporte", valor: -450, descricao: "Combustível" },
    { id: 7, data: "2025-01-08", tipo: "gasto", categoria: "Saúde", valor: -280, descricao: "Plano de saúde" },
  ],

  // Investimentos atuais
  investimentos: [
    { id: 1, tipo: "FII", nome: "HGLG11", valor: 45000, rentabilidade: 0.82, categoria: "Renda Fixa" },
    { id: 2, tipo: "Ação", nome: "ITUB4", valor: 23000, rentabilidade: 1.2, categoria: "Renda Variável" },
    { id: 3, tipo: "CDB", nome: "CDB Nubank", valor: 67000, rentabilidade: 0.95, categoria: "Renda Fixa" },
    { id: 4, tipo: "Tesouro", nome: "IPCA+ 2029", valor: 38000, rentabilidade: 0.78, categoria: "Renda Fixa" },
    { id: 5, tipo: "Cripto", nome: "Bitcoin", valor: 15000, rentabilidade: 2.1, categoria: "Renda Variável" }
  ],

  // Metas financeiras
  metas: [
    { id: 1, nome: "Reserva de Emergência", valorMeta: 25000, valorAtual: 18500, prazo: "2025-06-30", status: "em_andamento" },
    { id: 2, nome: "Apartamento", valorMeta: 150000, valorAtual: 67000, prazo: "2027-12-31", status: "em_andamento" },
    { id: 3, nome: "Independência Financeira", valorMeta: 2500000, valorAtual: 188000, prazo: "2040-01-01", status: "em_andamento" }
  ],

  // Estratégias de renda passiva
  estrategias: [
    {
      id: 1,
      nome: "Dividendos de Ações",
      descricao: "Investir em empresas pagadoras de dividendos",
      rentabilidadeEsperada: 6.5,
      risco: "médio",
      valorMinimo: 1000,
      categoria: "investimentos"
    },
    {
      id: 2,
      nome: "Fundos Imobiliários",
      descricao: "Receber aluguéis através de FIIs",
      rentabilidadeEsperada: 8.2,
      risco: "médio",
      valorMinimo: 100,
      categoria: "investimentos"
    },
    {
      id: 3,
      nome: "Curso Online",
      descricao: "Criar e vender cursos digitais",
      rentabilidadeEsperada: 15.0,
      risco: "alto",
      valorMinimo: 5000,
      categoria: "negocio_digital"
    },
    {
      id: 4,
      nome: "Blog Monetizado",
      descricao: "Blog com publicidade e afiliados",
      rentabilidadeEsperada: 12.0,
      risco: "alto",
      valorMinimo: 2000,
      categoria: "negocio_digital"
    }
  ],

  // Dicas e recomendações
  dicas: [
    {
      id: 1,
      titulo: "Diversifique seus investimentos",
      conteudo: "Não coloque todos os ovos na mesma cesta. Distribua entre renda fixa e variável.",
      categoria: "investimentos",
      prioridade: "alta"
    },
    {
      id: 2,
      titulo: "Aumente sua reserva de emergência",
      conteudo: "Sua reserva atual cobre apenas 4 meses de gastos. O ideal são 6-12 meses.",
      categoria: "planejamento",
      prioridade: "alta"
    },
    {
      id: 3,
      titulo: "Considere criar renda extra",
      conteudo: "Com suas habilidades, um freelance pode acelerar seus objetivos.",
      categoria: "renda_extra",
      prioridade: "média"
    }
  ],

  // Dados para gráficos do dashboard
  dadosGraficos: {
    evolucaoPatrimonio: [
      { mes: "Jan 2024", valor: 120000 },
      { mes: "Fev 2024", valor: 125000 },
      { mes: "Mar 2024", valor: 132000 },
      { mes: "Abr 2024", valor: 128000 },
      { mes: "Mai 2024", valor: 145000 },
      { mes: "Jun 2024", valor: 152000 },
      { mes: "Jul 2024", valor: 160000 },
      { mes: "Ago 2024", valor: 168000 },
      { mes: "Set 2024", valor: 175000 },
      { mes: "Out 2024", valor: 180000 },
      { mes: "Nov 2024", valor: 185000 },
      { mes: "Dez 2024", valor: 188000 }
    ],
    distribuicaoInvestimentos: [
      { tipo: "Renda Fixa", valor: 150000, percentual: 79.8 },
      { tipo: "Renda Variável", valor: 38000, percentual: 20.2 }
    ],
    receitasGastos: [
      { categoria: "Receitas", valor: 10040 },
      { categoria: "Gastos Fixos", valor: -4200 },
      { categoria: "Gastos Variáveis", valor: -1180 },
      { categoria: "Investimentos", valor: -3500 }
    ]
  }
};