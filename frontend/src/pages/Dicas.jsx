import React, { useState } from 'react';
import { mockData } from '../mock';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Lightbulb, Brain, MessageCircle, TrendingUp, DollarSign, Target, Send, Sparkles } from 'lucide-react';

const Dicas = () => {
  const [dicas] = useState(mockData.dicas);
  const [pergunta, setPergunta] = useState('');
  const [categoria, setCategoria] = useState('geral');
  const [respostaIA, setRespostaIA] = useState(null);
  const [loading, setLoading] = useState(false);

  const perguntasRapidas = [
    "Como diversificar minha carteira de investimentos?",
    "Qual é a melhor estratégia para minha idade?", 
    "Como aumentar minha reserva de emergência?",
    "Quais investimentos têm melhor custo-benefício?",
    "Como criar múltiplas fontes de renda?"
  ];

  const simularRespostaIA = (pergunta) => {
    setLoading(true);
    
    // Simulando resposta da IA baseada na pergunta
    setTimeout(() => {
      const respostas = {
        "diversificar": {
          titulo: "Estratégia de Diversificação Personalizada",
          conteudo: "Com base no seu perfil e patrimônio atual de R$ 188.000, recomendo: 1) Manter 60% em renda fixa (CDBs, Tesouro IPCA+), 2) 30% em renda variável (ações de dividendos e FIIs), 3) 10% em alternativas (REITs internacionais ou criptomoedas). Considere rebalancear trimestralmente.",
          acoes: ["Reduzir concentração em renda fixa", "Aumentar posição em FIIs", "Considerar investimentos internacionais"]
        },
        "idade": {
          titulo: "Estratégia por Faixa Etária (32 anos)",
          conteudo: "Aos 32 anos, você está na fase ideal para crescimento patrimonial. Pode assumir mais riscos: 1) 40% renda fixa, 2) 50% renda variável, 3) 10% alternativos. Foque em ações de crescimento e FIIs. Com 33 anos até a aposentadoria, tem tempo para se recuperar de volatilidades.",
          acoes: ["Aumentar alocação em ações", "Investir em educação financeira", "Criar metas de longo prazo"]
        },
        "reserva": {
          titulo: "Plano para Reserva de Emergência",
          conteudo: "Sua reserva atual cobre 4,4 meses de gastos. Para chegar aos 6 meses ideais, precisa de mais R$ 6.500. Sugestão: aportar R$ 1.083/mês por 6 meses em CDB com liquidez diária ou conta remunerada do Nubank (100% CDI).",
          acoes: ["Automatizar aportes mensais", "Escolher investimento com liquidez", "Revisar gastos essenciais"]
        },
        "default": {
          titulo: "Análise Personalizada",
          conteudo: "Com base nos seus dados financeiros, identifiquei algumas oportunidades de otimização. Seu patrimônio está bem diversificado, mas há espaço para melhorar a rentabilidade mantendo o risco controlado.",
          acoes: ["Revisar estratégia atual", "Considerar novas oportunidades", "Manter disciplina nos aportes"]
        }
      };

      let resposta = respostas.default;
      
      if (pergunta.toLowerCase().includes('diversifi')) resposta = respostas.diversificar;
      else if (pergunta.toLowerCase().includes('idade') || pergunta.toLowerCase().includes('estratégia')) resposta = respostas.idade;
      else if (pergunta.toLowerCase().includes('reserva') || pergunta.toLowerCase().includes('emergência')) resposta = respostas.reserva;
      
      setRespostaIA(resposta);
      setLoading(false);
    }, 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!pergunta.trim()) return;
    simularRespostaIA(pergunta);
  };

  const usarPerguntaRapida = (perguntaRapida) => {
    setPergunta(perguntaRapida);
    simularRespostaIA(perguntaRapida);
  };

  const getPrioridadeColor = (prioridade) => {
    switch (prioridade) {
      case 'alta': return 'border-red-300 text-red-700 bg-red-50';
      case 'média': return 'border-yellow-300 text-yellow-700 bg-yellow-50';
      case 'baixa': return 'border-green-300 text-green-700 bg-green-50';
      default: return 'border-gray-300 text-gray-700 bg-gray-50';
    }
  };

  const getCategoriaIcon = (categoria) => {
    switch (categoria) {
      case 'investimentos': return TrendingUp;
      case 'planejamento': return Target;
      case 'renda_extra': return DollarSign;
      default: return Lightbulb;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
          Dicas Inteligentes
        </h1>
        <p className="text-gray-600">Consultoria financeira personalizada com IA</p>
      </div>

      {/* AI Assistant */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl">
            <Brain className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Assistente Financeiro IA</h3>
            <p className="text-sm text-gray-600">Faça perguntas sobre suas finanças e receba recomendações personalizadas</p>
          </div>
        </div>

        {/* Quick Questions */}
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">Perguntas Rápidas:</h4>
          <div className="flex flex-wrap gap-2">
            {perguntasRapidas.map((perguntaRapida, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="text-xs border-blue-200 text-blue-700 hover:bg-blue-50"
                onClick={() => usarPerguntaRapida(perguntaRapida)}
              >
                {perguntaRapida}
              </Button>
            ))}
          </div>
        </div>

        {/* Question Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2">
              <Textarea
                placeholder="Faça sua pergunta sobre finanças..."
                value={pergunta}
                onChange={(e) => setPergunta(e.target.value)}
                className="min-h-[100px] bg-white/70"
              />
            </div>
            <div>
              <Select value={categoria} onValueChange={setCategoria}>
                <SelectTrigger className="bg-white/70">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="geral">Geral</SelectItem>
                  <SelectItem value="investimentos">Investimentos</SelectItem>
                  <SelectItem value="planejamento">Planejamento</SelectItem>
                  <SelectItem value="renda_extra">Renda Extra</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Button 
                type="submit" 
                className="w-full h-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600"
                disabled={loading || !pergunta.trim()}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Analisando...
                  </div>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Perguntar
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>

        {/* AI Response */}
        {respostaIA && (
          <div className="mt-6 p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-blue-200">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-blue-600" />
              <h4 className="font-semibold text-blue-800">{respostaIA.titulo}</h4>
            </div>
            <p className="text-gray-700 mb-4 leading-relaxed">{respostaIA.conteudo}</p>
            
            {respostaIA.acoes && (
              <div>
                <h5 className="font-medium text-gray-800 mb-2">Ações Recomendadas:</h5>
                <ul className="space-y-1">
                  {respostaIA.acoes.map((acao, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                      {acao}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Predefined Tips */}
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Dicas Personalizadas</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {dicas.map((dica) => {
            const Icon = getCategoriaIcon(dica.categoria);
            
            return (
              <Card key={dica.id} className="p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 rounded-xl">
                        <Icon className="h-5 w-5 text-emerald-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{dica.titulo}</h4>
                        <p className="text-sm text-gray-600 capitalize">{dica.categoria.replace('_', ' ')}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className={getPrioridadeColor(dica.prioridade)}>
                      {dica.prioridade}
                    </Badge>
                  </div>

                  {/* Content */}
                  <p className="text-gray-700 leading-relaxed">{dica.conteudo}</p>

                  {/* Action */}
                  <div className="pt-4 border-t border-gray-100">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Saber mais
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dicas;