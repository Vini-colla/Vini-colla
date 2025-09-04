import React, { useState, useEffect } from 'react';
import { dashboardAPI, profileAPI } from '../services/api';
import { Card } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Target, 
  AlertCircle,
  PieChart,
  BarChart3,
  Calendar,
  Loader2,
  User,
  Lightbulb,
  TrendingDown as TrendingDownIcon,
  CheckCircle,
  ArrowRight,
  Home,
  Briefcase
} from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [opportunities, setOpportunities] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load all data in parallel
      const [dashboardResponse, profileResponse, recommendationsResponse, opportunitiesResponse] = await Promise.allSettled([
        dashboardAPI.getDashboard(),
        profileAPI.get(),
        profileAPI.getRecommendations(),
        profileAPI.getIncomeOpportunities()
      ]);

      if (dashboardResponse.status === 'fulfilled') {
        setDashboardData(dashboardResponse.value.data);
      }

      if (profileResponse.status === 'fulfilled') {
        setProfile(profileResponse.value.data);
      }

      if (recommendationsResponse.status === 'fulfilled') {
        setRecommendations(recommendationsResponse.value.data);
      }

      if (opportunitiesResponse.status === 'fulfilled') {
        setOpportunities(opportunitiesResponse.value.data);
      }

    } catch (err) {
      console.error('Erro ao carregar dados do dashboard:', err);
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

  const StatCard = ({ title, value, icon: Icon, trend, color = "emerald", subtitle, onClick }) => (
    <Card className={`p-6 bg-white/60 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 ${onClick ? 'cursor-pointer' : ''}`} onClick={onClick}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${trend > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {trend > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDownIcon className="h-4 w-4" />}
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

  const ProfileInsight = ({ profile }) => {
    if (!profile) return null;

    const saldoMensal = profile.renda_atual - profile.gastos_fixos_mensais;
    const reservaIdeal = profile.gastos_fixos_mensais * 6;
    const temReservaAdequada = profile.reserva_emergencia >= reservaIdeal;

    return (
      <Card className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-0 shadow-xl">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl">
            <User className="h-8 w-8 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Olá, {profile.nome.split(' ')[0]}! 👋</h3>
            <p className="text-gray-600">{profile.profissao} • {profile.idade} anos • Perfil {profile.tipo_investidor}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/70 p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-5 w-5 text-emerald-600" />
              <span className="font-medium text-gray-900">Saldo Mensal</span>
            </div>
            <p className={`text-xl font-bold ${saldoMensal > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              R$ {saldoMensal.toLocaleString('pt-BR')}
            </p>
            <p className="text-xs text-gray-600">
              {saldoMensal > 0 ? 'Disponível para investir' : 'Atenção: gastos > receita'}
            </p>
          </div>

          <div className="bg-white/70 p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-gray-900">Reserva de Emergência</span>
            </div>
            <p className={`text-xl font-bold ${temReservaAdequada ? 'text-emerald-600' : 'text-orange-500'}`}>
              {((profile.reserva_emergencia / reservaIdeal) * 100).toFixed(0)}%
            </p>
            <p className="text-xs text-gray-600">
              R$ {profile.reserva_emergencia.toLocaleString('pt-BR')} de R$ {reservaIdeal.toLocaleString('pt-BR')}
            </p>
          </div>

          <div className="bg-white/70 p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Home className="h-5 w-5 text-purple-600" />
              <span className="font-medium text-gray-900">Sonho Principal</span>
            </div>
            <p className="text-lg font-bold text-purple-600">
              {profile.sonhos[0] || 'Não definido'}
            </p>
            <p className="text-xs text-gray-600">
              {profile.valor_sonho_principal ? `R$ ${profile.valor_sonho_principal.toLocaleString('pt-BR')}` : 'Defina um valor'}
            </p>
          </div>
        </div>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
          <span className="text-lg text-gray-600">Carregando seu dashboard personalizado...</span>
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
          <Button 
            onClick={loadAllData}
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            Tentar novamente
          </Button>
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

  // Calculate trends (mock for now - in production would come from historical data)
  const trendPatrimonio = 8.5;
  const trendReceita = 2.3;
  const trendSaldo = saldo_mensal > 0 ? 5.2 : -2.1;
  const trendMeta = 1.8;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
          {profile ? `Dashboard de ${profile.nome.split(' ')[0]}` : 'Dashboard Financeiro'}
        </h1>
        <p className="text-gray-600">
          {profile ? `Visão personalizada da sua jornada financeira` : 'Visão geral do seu progresso financeiro'}
        </p>
      </div>

      {/* Profile Insight */}
      {profile && <ProfileInsight profile={profile} />}

      {/* No Profile Warning */}
      {!profile && (
        <Card className="p-6 bg-gradient-to-r from-orange-50 to-red-50 border-0 shadow-xl">
          <div className="flex items-center gap-4">
            <AlertCircle className="h-8 w-8 text-orange-600" />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900">Complete seu perfil para recomendações personalizadas</h3>
              <p className="text-gray-600 mt-1">Suas recomendações de investimento e renda extra serão muito mais precisas!</p>
            </div>
            <Link to="/perfil">
              <Button className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
                Completar Perfil
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Patrimônio Total"
          value={`R$ ${patrimonio_total.toLocaleString('pt-BR')}`}
          icon={DollarSign}
          trend={trendPatrimonio}
          color="emerald"
          onClick={() => window.location.href = '/investimentos'}
        />
        <StatCard
          title="Receita Mensal"
          value={`R$ ${receita_mensal.toLocaleString('pt-BR')}`}
          icon={TrendingUp}
          trend={trendReceita}
          color="blue"
          onClick={() => window.location.href = '/planilha'}
        />
        <StatCard
          title="Saldo Mensal"
          value={`R$ ${saldo_mensal.toLocaleString('pt-BR')}`}
          icon={BarChart3}
          trend={trendSaldo}
          color="teal"
          subtitle={saldo_mensal > 0 ? 'Disponível para investir' : 'Revisar gastos'}
        />
        <StatCard
          title="Meta Independência"
          value={`${progresso_independencia.toFixed(1)}%`}
          icon={Target}
          trend={trendMeta}
          color="purple"
          onClick={() => window.location.href = '/metas'}
        />
      </div>

      {/* Progress and Recommendations */}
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
            {profile && (
              <div className="bg-emerald-50 p-3 rounded-xl mt-4">
                <p className="text-sm text-emerald-800">
                  <strong>💡 Dica personalizada:</strong> Com seu perfil {profile.tipo_investidor}, 
                  {profile.tipo_investidor === 'conservador' && ' foque em renda fixa e FIIs para construir patrimônio de forma segura.'}
                  {profile.tipo_investidor === 'moderado' && ' equilibre entre renda fixa (60%) e variável (40%) para crescimento consistente.'}
                  {profile.tipo_investidor === 'arrojado' && ' pode investir mais em renda variável para acelerar o crescimento.'}
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Smart Recommendations */}
        <Card className="p-6 bg-white/60 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <Lightbulb className="h-6 w-6 text-orange-600" />
            <h3 className="text-xl font-bold text-gray-900">
              {profile ? 'Recomendações Personalizadas' : 'Recomendações Gerais'}
            </h3>
          </div>
          <div className="space-y-3">
            {recommendations?.recommendations?.slice(0, 4).map((rec, index) => (
              <div key={index} className="p-3 bg-orange-50 rounded-xl border-l-4 border-orange-400">
                <p className="text-sm text-orange-800">{rec}</p>
              </div>
            )) || [
              <div key="1" className="p-3 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600">Complete seu perfil para recomendações personalizadas</p>
              </div>
            ]}
          </div>
          {profile && (
            <Link to="/dicas">
              <Button variant="outline" className="w-full mt-4 border-orange-300 text-orange-700 hover:bg-orange-50">
                Ver Mais Recomendações
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          )}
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
                <Link to="/investimentos">
                  <Button className="mt-3 bg-gradient-to-r from-emerald-500 to-teal-500">
                    Cadastrar Primeiro Investimento
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </Card>

        {/* Income Opportunities */}
        <Card className="p-6 bg-white/60 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <Briefcase className="h-6 w-6 text-green-600" />
            <h3 className="text-xl font-bold text-gray-900">
              {profile ? 'Oportunidades para Você' : 'Oportunidades de Renda Extra'}
            </h3>
          </div>
          <div className="space-y-3">
            {opportunities?.opportunities?.slice(0, 4).map((opp, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                <span className="text-sm font-medium text-green-800">{opp}</span>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
            )) || [
              <div key="1" className="p-3 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600">Complete seu perfil para ver oportunidades personalizadas</p>
              </div>
            ]}
          </div>
          <Link to="/renda-extra">
            <Button variant="outline" className="w-full mt-4 border-green-300 text-green-700 hover:bg-green-50">
              Explorar Oportunidades
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </Card>
      </div>

      {/* Goals Overview */}
      {metas.total_metas > 0 && (
        <Card className="p-6 bg-white/60 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-6 w-6 text-teal-600" />
              <h3 className="text-xl font-bold text-gray-900">Suas Metas Financeiras</h3>
            </div>
            <Link to="/metas">
              <Button variant="outline" size="sm">
                Ver Todas
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-5 w-5 text-emerald-600" />
                <span className="font-medium text-gray-900">Total de Metas</span>
              </div>
              <p className="text-2xl font-bold text-emerald-600">{metas.total_metas}</p>
            </div>
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="font-medium text-gray-900">Concluídas</span>
              </div>
              <p className="text-2xl font-bold text-green-600">{metas.metas_concluidas || 0}</p>
            </div>
            <div className="bg-gradient-to-r from-blue-50 to-teal-50 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-gray-900">Progresso Geral</span>
              </div>
              <p className="text-2xl font-bold text-blue-600">{metas.progresso_geral || 0}%</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;