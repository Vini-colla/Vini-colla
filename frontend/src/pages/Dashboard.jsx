import React from 'react';
import { mockData } from '../mock';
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
  Calendar
} from 'lucide-react';

const Dashboard = () => {
  const { userProfile, dadosGraficos, metas, investimentos, dicas } = mockData;

  // Cálculos
  const patrimonio = investimentos.reduce((acc, inv) => acc + inv.valor, 0);
  const receitaTotal = 10040; // mock data
  const gastoTotal = 5380; // mock data
  const saldo = receitaTotal - gastoTotal;
  const progressoMeta = (patrimonio / userProfile.objetivoIndependencia) * 100;

  const StatCard = ({ title, value, icon: Icon, trend, color = "emerald" }) => (
    <Card className="p-6 bg-white/60 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${trend > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {trend > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              <span>{Math.abs(trend)}% este mês</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-2xl bg-gradient-to-r from-${color}-100 to-${color}-200`}>
          <Icon className={`h-8 w-8 text-${color}-600`} />
        </div>
      </div>
    </Card>
  );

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
          value={`R$ ${patrimonio.toLocaleString('pt-BR')}`}
          icon={DollarSign}
          trend={8.5}
          color="emerald"
        />
        <StatCard
          title="Receita Mensal"
          value={`R$ ${receitaTotal.toLocaleString('pt-BR')}`}
          icon={TrendingUp}
          trend={2.3}
          color="blue"
        />
        <StatCard
          title="Saldo Mensal"
          value={`R$ ${saldo.toLocaleString('pt-BR')}`}
          icon={BarChart3}
          trend={saldo > 0 ? 5.2 : -2.1}
          color="teal"
        />
        <StatCard
          title="Meta Independência"
          value={`${progressoMeta.toFixed(1)}%`}
          icon={Target}
          trend={1.8}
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
              <span className="text-gray-600">Objetivo: R$ {userProfile.objetivoIndependencia.toLocaleString('pt-BR')}</span>
              <span className="font-bold text-emerald-600">{progressoMeta.toFixed(1)}%</span>
            </div>
            <Progress value={progressoMeta} className="h-3" />
            <p className="text-sm text-gray-600">
              Faltam aproximadamente <span className="font-bold text-emerald-600">13 anos</span> para atingir sua meta
            </p>
          </div>
        </Card>

        {/* Top Goals */}
        <Card className="p-6 bg-white/60 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="h-6 w-6 text-teal-600" />
            <h3 className="text-xl font-bold text-gray-900">Metas Prioritárias</h3>
          </div>
          <div className="space-y-3">
            {metas.slice(0, 2).map((meta) => {
              const progresso = (meta.valorAtual / meta.valorMeta) * 100;
              return (
                <div key={meta.id} className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-900">{meta.nome}</span>
                    <Badge variant="outline" className="text-xs">
                      {progresso.toFixed(0)}%
                    </Badge>
                  </div>
                  <Progress value={progresso} className="h-2" />
                  <p className="text-xs text-gray-600 mt-1">
                    R$ {meta.valorAtual.toLocaleString('pt-BR')} de R$ {meta.valorMeta.toLocaleString('pt-BR')}
                  </p>
                </div>
              );
            })}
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
            {dadosGraficos.distribuicaoInvestimentos.map((item, index) => (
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
            ))}
          </div>
        </Card>

        {/* AI Tips */}
        <Card className="p-6 bg-white/60 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="h-6 w-6 text-orange-600" />
            <h3 className="text-xl font-bold text-gray-900">Dicas Inteligentes</h3>
          </div>
          <div className="space-y-3">
            {dicas.slice(0, 3).map((dica) => (
              <div key={dica.id} className="p-3 bg-orange-50 rounded-xl border-l-4 border-orange-400">
                <h4 className="font-medium text-gray-900 text-sm">{dica.titulo}</h4>
                <p className="text-xs text-gray-600 mt-1">{dica.conteudo}</p>
                <Badge 
                  variant="outline" 
                  className={`mt-2 text-xs ${
                    dica.prioridade === 'alta' ? 'border-red-300 text-red-700' : 
                    'border-yellow-300 text-yellow-700'
                  }`}
                >
                  {dica.prioridade}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;