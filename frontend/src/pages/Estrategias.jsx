import React, { useState } from 'react';
import { aiAPI } from '../services/api';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Slider } from '../components/ui/slider';
import { useToast } from '../hooks/use-toast';
import { TrendingUp, DollarSign, AlertTriangle, Target, Calculator, Lightbulb, Loader2 } from 'lucide-react';

const Estrategias = () => {
  const [simulacao, setSimulacao] = useState({
    valor_investir: 10000,
    tempo_anos: 5,
    tipo_estrategia: 'dividendos'
  });
  const [resultadoSimulacao, setResultadoSimulacao] = useState(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const estrategias = {
    dividendos: {
      nome: "Dividendos de Ações",
      descricao: "Investir em empresas pagadoras de dividendos",
      rentabilidadeEsperada: 6.5,
      risco: "médio",
      valorMinimo: 1000,
      categoria: "investimentos"
    },
    fiis: {
      nome: "Fundos Imobiliários",
      descricao: "Receber aluguéis através de FIIs",
      rentabilidadeEsperada: 8.2,
      risco: "médio",
      valorMinimo: 100,
      categoria: "investimentos"
    },
    curso_online: {
      nome: "Curso Online",
      descricao: "Criar e vender cursos digitais",
      rentabilidadeEsperada: 15.0,
      risco: "alto",
      valorMinimo: 5000,
      categoria: "negocio_digital"
    },
    blog: {
      nome: "Blog Monetizado",
      descricao: "Blog com publicidade e afiliados",
      rentabilidadeEsperada: 12.0,
      risco: "alto",
      valorMinimo: 2000,
      categoria: "negocio_digital"
    }
  };

  const simularEstrategia = async (estrategia) => {
    try {
      setLoading(true);
      
      const response = await aiAPI.simulateStrategy({
        valor_investir: simulacao.valor_investir,
        tempo_anos: simulacao.tempo_anos,
        tipo_estrategia: estrategia
      });
      
      setResultadoSimulacao(response.data);
    } catch (error) {
      console.error('Erro ao simular estratégia:', error);
      toast({
        title: "Erro",
        description: "Não foi possível simular a estratégia",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getRiscoColor = (risco) => {
    switch (risco) {
      case 'baixo': return 'border-green-300 text-green-700 bg-green-50';
      case 'médio': return 'border-yellow-300 text-yellow-700 bg-yellow-50';
      case 'alto': return 'border-red-300 text-red-700 bg-red-50';
      default: return 'border-gray-300 text-gray-700 bg-gray-50';
    }
  };

  const getCategoriaIcon = (categoria) => {
    switch (categoria) {
      case 'investimentos': return TrendingUp;
      case 'negocio_digital': return Lightbulb;
      default: return DollarSign;
    }
  };

  const estrategiasFiltradas = Object.entries(estrategias).filter(([key, e]) => e.valorMinimo <= simulacao.valor_investir);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
          Estratégias de Renda Passiva
        </h1>
        <p className="text-gray-600">Descubra as melhores formas de multiplicar seu dinheiro</p>
      </div>

      {/* Simulator */}
      <Card className="p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <Calculator className="h-6 w-6 text-emerald-600" />
          <h3 className="text-xl font-bold text-gray-900">Simulador de Estratégias</h3>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="valor">Valor para Investir</Label>
              <div className="mt-2">
                <Input
                  id="valor"
                  type="number"
                  value={simulacao.valor_investir}
                  onChange={(e) => setSimulacao({...simulacao, valor_investir: parseFloat(e.target.value) || 0})}
                  className="mb-2"
                />
                <Slider
                  value={[simulacao.valor_investir]}
                  onValueChange={(value) => setSimulacao({...simulacao, valor_investir: value[0]})}
                  max={100000}
                  min={1000}
                  step={1000}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>R$ 1.000</span>
                  <span>R$ 100.000</span>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="tempo">Tempo de Investimento (anos)</Label>
              <div className="mt-2">
                <Slider
                  value={[simulacao.tempo_anos]}
                  onValueChange={(value) => setSimulacao({...simulacao, tempo_anos: value[0]})}
                  max={20}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>1 ano</span>
                  <span>{simulacao.tempo_anos} anos</span>
                  <span>20 anos</span>
                </div>
              </div>
            </div>
          </div>

          {/* Available Strategies */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Estratégias Disponíveis</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {estrategiasFiltradas.map(([key, estrategia]) => {
                const Icon = getCategoriaIcon(estrategia.categoria);
                return (
                  <div 
                    key={key} 
                    className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                    onClick={() => simularEstrategia(key)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-emerald-600" />
                        <span className="font-medium text-sm">{estrategia.nome}</span>
                      </div>
                      <Badge variant="outline" className={getRiscoColor(estrategia.risco)}>
                        {estrategia.risco}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600 mb-2">{estrategia.descricao}</p>
                    <div className="flex justify-between text-xs">
                      <span className="text-emerald-600 font-medium">{estrategia.rentabilidadeEsperada}% a.a.</span>
                      <span className="text-gray-500">Mín: R$ {estrategia.valorMinimo.toLocaleString('pt-BR')}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Results */}
          <div>
            {loading ? (
              <div className="bg-gray-50 p-4 rounded-xl text-center">
                <Loader2 className="h-8 w-8 text-emerald-600 mx-auto mb-2 animate-spin" />
                <p className="text-sm text-gray-600">Simulando estratégia...</p>
              </div>
            ) : resultadoSimulacao ? (
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-4 rounded-xl">
                <h4 className="font-semibold text-emerald-800 mb-3">Resultado da Simulação</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Estratégia:</span>
                    <span className="font-medium">{resultadoSimulacao.estrategia}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Valor Inicial:</span>
                    <span className="font-medium">R$ {resultadoSimulacao.valor_inicial?.toLocaleString('pt-BR')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Valor Final:</span>
                    <span className="font-bold text-emerald-600">R$ {resultadoSimulacao.valor_final?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Lucro Total:</span>
                    <span className="font-bold text-emerald-600">R$ {resultadoSimulacao.lucro?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Renda Mensal:</span>
                    <span className="font-bold text-emerald-600">R$ {resultadoSimulacao.renda_mensal_estimada?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="pt-2 border-t border-emerald-200">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                      <span className="text-xs text-gray-600">Risco: {resultadoSimulacao.risco}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 p-4 rounded-xl text-center">
                <Target className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Selecione uma estratégia para ver a simulação</p>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Strategy Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Object.entries(estrategias).map(([key, estrategia]) => {
          const Icon = getCategoriaIcon(estrategia.categoria);
          const podeInvestir = estrategia.valorMinimo <= simulacao.valor_investir;
          
          return (
            <Card key={key} className={`p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 ${!podeInvestir ? 'opacity-60' : ''}`}>
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 rounded-xl">
                      <Icon className="h-6 w-6 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{estrategia.nome}</h3>
                      <p className="text-sm text-gray-600 capitalize">{estrategia.categoria.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={getRiscoColor(estrategia.risco)}>
                    {estrategia.risco}
                  </Badge>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm">{estrategia.descricao}</p>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-emerald-50 p-3 rounded-xl">
                    <p className="text-xs text-emerald-600 font-medium">Rentabilidade Esperada</p>
                    <p className="text-xl font-bold text-emerald-700">{estrategia.rentabilidadeEsperada}%</p>
                    <p className="text-xs text-emerald-600">ao ano</p>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-xl">
                    <p className="text-xs text-blue-600 font-medium">Investimento Mínimo</p>
                    <p className="text-lg font-bold text-blue-700">R$ {estrategia.valorMinimo.toLocaleString('pt-BR')}</p>
                    <p className="text-xs text-blue-600">{podeInvestir ? 'Você pode investir' : 'Valor insuficiente'}</p>
                  </div>
                </div>

                {/* Action */}
                <div className="pt-4 border-t border-gray-100">
                  <Button 
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-50"
                    onClick={() => simularEstrategia(key)}
                    disabled={!podeInvestir || loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Simulando...
                      </>
                    ) : podeInvestir ? (
                      'Simular Estratégia'
                    ) : (
                      'Valor Insuficiente'
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default Estrategias;