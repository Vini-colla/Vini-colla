import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { Card } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Target, 
  AlertCircle,
  PieChart,
  BarChart3,
  Calendar,
  Loader2
} from 'lucide-react';
import { useToast } from '../hooks/use-toast';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getDashboard();
      setDashboardData(response.data);
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
      setError('Erro ao carregar dados do dashboard');
      toast({
        title: "Erro",
        description: "Não foi possível carregar os dados do dashboard",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, trend, color = "emerald" }) => (
    <Card className="p-6 bg-white/60 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${trend > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {trend > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              <span>{Math.abs(trend).toFixed(1)}% este mês</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-2xl bg-gradient-to-r from-${color}-100 to-${color}-200`}>
          <Icon className={`h-8 w-8 text-${color}-600`} />
        </div>
      </div>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
          <span className="text-lg text-gray-600">Carregando dashboard...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Erro ao carregar dados</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={loadDashboardData}
            className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return <div>Nenhum dado disponível</div>;
  }

  const {
    patrimonio_total = 0,
    receita_mensal = 0,
    saldo_mensal = 0,
    progresso_independencia = 0,
    objetivo_independencia = 2500000,
    metas = {},
    investimentos = {},
    transacoes = {}
  } = dashboardData;

  // Calcular tendências (mock por enquanto)
  const trendPatrimonio = 8.5;
  const trendReceita = 2.3;
  const trendSaldo = saldo_mensal > 0 ? 5.2 : -2.1;
  const trendMeta = 1.8;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
          Dashboard Financeiro
        </h1>
        <p className="text-gray-600">Visão geral do seu progresso financeiro</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Patrimônio Total"
          value={`R$ ${patrimonio_total.toLocaleString('pt-BR')}`}
          icon={DollarSign}
          trend={trendPatrimonio}
          color="emerald"
        />
        <StatCard
          title="Receita Mensal"
          value={`R$ ${receita_mensal.toLocaleString('pt-BR')}`}
          icon={TrendingUp}
          trend={trendReceita}
          color="blue"
        />
        <StatCard
          title="Saldo Mensal"
          value={`R$ ${saldo_mensal.toLocaleString('pt-BR')}`}
          icon={BarChart3}
          trend={trendSaldo}
          color="teal"
        />
        <StatCard
          title="Meta Independência"
          value={`${progresso_independencia.toFixed(1)}%`}
          icon={Target}
          trend={trendMeta}
          color="purple"
        />
      </div>

      {/* Progress Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Independence Progress */}
        <Card className="p-6 bg-white/60 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <Target className="h-6 w-6 text-emerald-600" />
            <h3 className="text-xl font-bold text-gray-900">Progresso para Independência</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Objetivo: R$ {objetivo_independencia.toLocaleString('pt-BR')}</span>
              <span className="font-bold text-emerald-600">{progresso_independencia.toFixed(1)}%</span>
            </div>
            <Progress value={progresso_independencia} className="h-3" />
            <p className="text-sm text-gray-600">
              Patrimônio atual: <span className="font-bold text-emerald-600">R$ {patrimonio_total.toLocaleString('pt-BR')}</span>
            </p>
          </div>
        </Card>

        {/* Goals Overview */}
        <Card className="p-6 bg-white/60 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="h-6 w-6 text-teal-600" />
            <h3 className="text-xl font-bold text-gray-900">Resumo de Metas</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total de metas:</span>
              <Badge variant="outline">{metas.total_metas || 0}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Concluídas:</span>
              <Badge className="bg-green-100 text-green-700">{metas.metas_concluidas || 0}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Em andamento:</span>
              <Badge className="bg-blue-100 text-blue-700">{metas.metas_andamento || 0}</Badge>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-100">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Progresso geral:</span>
                <span className="font-bold text-teal-600">{metas.progresso_geral || 0}%</span>
              </div>
              <Progress value={metas.progresso_geral || 0} className="h-2 mt-2" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asset Allocation */}
        <Card className="p-6 bg-white/60 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <PieChart className="h-6 w-6 text-blue-600" />
            <h3 className="text-xl font-bold text-gray-900">Distribuição de Investimentos</h3>
          </div>
          <div className="space-y-4">
            {investimentos.distribuicao && investimentos.distribuicao.length > 0 ? (
              investimentos.distribuicao.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full ${index === 0 ? 'bg-emerald-500' : 'bg-teal-500'}`} />
                    <span className="text-sm font-medium">{item.tipo}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">R$ {item.valor.toLocaleString('pt-BR')}</p>
                    <p className="text-xs text-gray-600">{item.percentual}%</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <PieChart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Nenhum investimento cadastrado</p>
                <p className="text-xs">Comece criando seus primeiros investimentos!</p>
              </div>
            )}
          </div>
        </Card>

        {/* Quick Actions */}
        <Card className="p-6 bg-white/60 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="h-6 w-6 text-orange-600" />
            <h3 className="text-xl font-bold text-gray-900">Ações Rápidas</h3>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-emerald-50 rounded-xl border-l-4 border-emerald-400">
              <h4 className="font-medium text-emerald-800 text-sm">Adicionar Transação</h4>
              <p className="text-xs text-emerald-700 mt-1">Registre uma nova receita ou gasto</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl border-l-4 border-blue-400">
              <h4 className="font-medium text-blue-800 text-sm">Novo Investimento</h4>
              <p className="text-xs text-blue-700 mt-1">Cadastre um novo investimento</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-xl border-l-4 border-purple-400">
              <h4 className="font-medium text-purple-800 text-sm">Definir Meta</h4>
              <p className="text-xs text-purple-700 mt-1">Crie uma nova meta financeira</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;