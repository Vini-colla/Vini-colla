import React, { useState, useEffect } from 'react';
import { aiAPI, profileAPI } from '../services/api';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Lightbulb, Brain, MessageCircle, TrendingUp, DollarSign, Target, Send, Sparkles, Loader2, AlertCircle, User, Star } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

const Dicas = () => {
  const [pergunta, setPergunta] = useState('');
  const [categoria, setCategoria] = useState('geral');
  const [respostaIA, setRespostaIA] = useState(null);
  const [dicasPersonalizadas, setDicasPersonalizadas] = useState([]);
  const [perguntasRapidas, setPerguntasRapidas] = useState([]);
  const [profile, setProfile] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingDicas, setLoadingDicas] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoadingDicas(true);
      
      // Carregar dados em paralelo
      const [perguntasResponse, dicasResponse, profileResponse, recommendationsResponse] = await Promise.allSettled([
        aiAPI.getQuickTips(),
        aiAPI.getPersonalizedTips(),
        profileAPI.get(),
        profileAPI.getRecommendations()
      ]);
      
      if (perguntasResponse.status === 'fulfilled') {
        setPerguntasRapidas(perguntasResponse.value.data || []);
      }
      
      if (dicasResponse.status === 'fulfilled') {
        setDicasPersonalizadas(dicasResponse.value.data || []);
      }
      
      if (profileResponse.status === 'fulfilled') {
        setProfile(profileResponse.value.data);
      }
      
      if (recommendationsResponse.status === 'fulfilled') {
        setRecommendations(recommendationsResponse.value.data);
      }
      
    } catch (error) {
      console.error('Erro ao carregar dados iniciais:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as dicas",
        variant: "destructive"
      });
    } finally {
      setLoadingDicas(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pergunta.trim()) return;
    
    try {
      setLoading(true);
      setRespostaIA(null);
      
      const response = await aiAPI.askQuestion({
        pergunta: pergunta.trim(),
        categoria
      });
      
      setRespostaIA(response.data);
    } catch (error) {
      console.error('Erro ao processar pergunta:', error);
      toast({
        title: "Erro",
        description: "Não foi possível processar sua pergunta. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const usarPerguntaRapida = async (perguntaRapida) => {
    setPergunta(perguntaRapida.titulo);
    setCategoria(perguntaRapida.categoria || 'geral');
    
    try {
      setLoading(true);
      setRespostaIA(null);
      
      const response = await aiAPI.askQuestion({
        pergunta: perguntaRapida.titulo,
        categoria: perguntaRapida.categoria || 'geral'
      });
      
      setRespostaIA(response.data);
    } catch (error) {
      console.error('Erro ao processar pergunta rápida:', error);
      toast({
        title: "Erro",
        description: "Não foi possível processar a pergunta. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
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

  const ProfileSummary = ({ profile }) => {
    if (!profile) return null;

    return (
      <Card className="p-6 bg-gradient-to-r from-emerald-50 to-teal-50 border-0 shadow-xl mb-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl">
            <User className="h-8 w-8 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Perfil Personalizado</h3>
            <p className="text-gray-600">
              {profile.nome} • {profile.profissao} • {profile.tipo_investidor} • {profile.nivel_conhecimento}
            </p>
            <div className="flex gap-2 mt-2">
              {profile.habilidades?.slice(0, 3).map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
          {profile ? `Dicas para ${profile.nome.split(' ')[0]}` : 'Dicas Inteligentes'}
        </h1>
        <p className="text-gray-600">
          {profile ? 'Consultoria financeira personalizada baseada no seu perfil' : 'Consultoria financeira personalizada com IA'}
        </p>
      </div>

      {/* Profile Summary */}
      <ProfileSummary profile={profile} />

      {/* Smart Recommendations from Profile */}
      {recommendations?.recommendations && recommendations.recommendations.length > 0 && (
        <Card className="p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl">
              <Star className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Recomendações Inteligentes para Seu Perfil</h3>
              <p className="text-sm text-gray-600">Baseadas em: {recommendations.risk_profile} • {recommendations.knowledge_level}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.recommendations.slice(0, 6).map((rec, index) => (
              <div key={index} className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-l-4 border-purple-400">
                <p className="text-sm text-purple-800 font-medium">{rec}</p>
              </div>
            ))}
          </div>
          {recommendations.monthly_capacity > 0 && (
            <div className="mt-4 p-4 bg-emerald-50 rounded-xl">
              <p className="text-sm text-emerald-800">
                <strong>💰 Capacidade de Investimento:</strong> R$ {recommendations.monthly_capacity.toLocaleString('pt-BR')} por mês
              </p>
            </div>
          )}
        </Card>
      )}

      {/* AI Assistant */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl">
            <Brain className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Assistente Financeiro IA</h3>
            <p className="text-sm text-gray-600">
              {profile ? `Treinado com seu perfil: ${profile.tipo_investidor}, ${profile.nivel_conhecimento}` : 'Faça perguntas sobre suas finanças e receba recomendações personalizadas'}
            </p>
          </div>
        </div>

        {/* Quick Questions */}
        {!loadingDicas && perguntasRapidas.length > 0 && (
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
                  disabled={loading}
                >
                  {perguntaRapida.titulo}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Question Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2">
              <Textarea
                placeholder={profile ? `Faça uma pergunta sobre finanças, ${profile.nome.split(' ')[0]}...` : "Faça sua pergunta sobre finanças..."}
                value={pergunta}
                onChange={(e) => setPergunta(e.target.value)}
                className="min-h-[100px] bg-white/70"
                disabled={loading}
              />
            </div>
            <div>
              <Select value={categoria} onValueChange={setCategoria} disabled={loading}>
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
                    <Loader2 className="w-4 h-4 animate-spin" />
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
            
            {respostaIA.acoes && respostaIA.acoes.length > 0 && (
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
        <h3 className="text-2xl font-bold text-gray-900 mb-6">
          {profile ? 'Dicas Personalizadas para Você' : 'Dicas Personalizadas'}
        </h3>
        
        {loadingDicas ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
              <span className="text-lg text-gray-600">Gerando dicas personalizadas...</span>
            </div>
          </div>
        ) : dicasPersonalizadas.length === 0 ? (
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-semibold text-gray-600 mb-2">Nenhuma dica disponível</h4>
            <p className="text-gray-500 mb-4">
              {profile ? 'Não foi possível gerar dicas para seu perfil no momento.' : 'Complete seu perfil para receber dicas personalizadas!'}
            </p>
            <Button 
              onClick={loadInitialData}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
            >
              {profile ? 'Tentar Novamente' : 'Completar Perfil'}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {dicasPersonalizadas.map((dica, index) => {
              const Icon = getCategoriaIcon(dica.categoria);
              
              return (
                <Card key={index} className="p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-100 rounded-xl">
                          <Icon className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900">{dica.titulo}</h4>
                          <p className="text-sm text-gray-600 capitalize">{dica.categoria?.replace('_', ' ')}</p>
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
                        onClick={() => {
                          setPergunta(`Me dê mais detalhes sobre: ${dica.titulo}`);
                          setCategoria(dica.categoria || 'geral');
                        }}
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
        )}
      </div>
    </div>
  );
};

export default Dicas;