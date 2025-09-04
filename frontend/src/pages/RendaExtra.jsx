import React, { useState, useEffect } from 'react';
import { profileAPI } from '../services/api';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { useToast } from '../hooks/use-toast';
import { 
  Clock, 
  Calendar, 
  CalendarDays, 
  DollarSign, 
  TrendingUp, 
  Lightbulb, 
  Laptop, 
  Users, 
  Camera, 
  Book, 
  Music,
  Briefcase,
  Home,
  Car,
  ShoppingBag,
  Loader2,
  Target,
  Star,
  User,
  ArrowRight
} from 'lucide-react';

const RendaExtra = () => {
  const [metodosRenda, setMetodosRenda] = useState({
    curto: [],
    medio: [],
    longo: []
  });
  const [profile, setProfile] = useState(null);
  const [opportunities, setOpportunities] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    loadRendaExtraMethods();
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      const [profileResponse, opportunitiesResponse] = await Promise.allSettled([
        profileAPI.get(),
        profileAPI.getIncomeOpportunities()
      ]);

      if (profileResponse.status === 'fulfilled') {
        setProfile(profileResponse.value.data);
      }

      if (opportunitiesResponse.status === 'fulfilled') {
        setOpportunities(opportunitiesResponse.value.data);
      }
    } catch (error) {
      console.error('Erro ao carregar dados do perfil:', error);
    }
  };

  const loadRendaExtraMethods = async () => {
    try {
      setLoading(true);
      
      // Métodos pré-definidos organizados por prazo
      const metodos = {
        curto: [
          {
            id: 1,
            nome: "Freelancer/Consultor",
            descricao: "Ofereça seus conhecimentos profissionais como freelancer",
            investimento_min: 0,
            renda_estimada: "R$ 500 - R$ 3.000/mês",
            tempo_resultado: "1-2 semanas",
            dificuldade: "baixa",
            habilidades: ["Sua área profissional"],
            icon: Briefcase,
            passos: [
              "Crie perfil em plataformas como Upwork, 99freelas",
              "Monte portfólio com trabalhos anteriores",
              "Defina preços competitivos inicialmente",
              "Busque primeiros clientes ativamente"
            ]
          },
          {
            id: 2,
            nome: "Vendas Online",
            descricao: "Venda produtos usados ou faça dropshipping",
            investimento_min: 100,
            renda_estimada: "R$ 300 - R$ 2.000/mês",
            tempo_resultado: "1 semana",
            dificuldade: "baixa",
            habilidades: ["Vendas", "Atendimento"],
            icon: ShoppingBag,
            passos: [
              "Identifique produtos para vender",
              "Crie contas no Mercado Livre, OLX",
              "Tire fotos profissionais dos produtos",
              "Gerencie pedidos e entregas"
            ]
          },
          {
            id: 3,
            nome: "Motorista de App",
            descricao: "Dirija para Uber, 99, iFood nos horários livres",
            investimento_min: 0,
            renda_estimada: "R$ 400 - R$ 1.500/mês",
            tempo_resultado: "3-5 dias",
            dificuldade: "baixa",
            habilidades: ["Direção", "Atendimento"],
            icon: Car,
            passos: [
              "Registre-se nos apps (Uber, 99, iFood)",
              "Providencie documentos necessários",
              "Planeje horários de maior demanda",
              "Otimize rotas e combustível"
            ]
          },
          {
            id: 4,
            nome: "Aulas Particulares",
            descricao: "Ensine suas habilidades para outras pessoas",
            investimento_min: 50,
            renda_estimada: "R$ 600 - R$ 2.500/mês",
            tempo_resultado: "1-2 semanas",
            dificuldade: "média",
            habilidades: ["Conhecimento específico", "Didática"],
            icon: Book,
            passos: [
              "Identifique matérias que domina",
              "Crie anúncios em grupos locais",
              "Prepare material didático",
              "Defina preços por hora/aula"
            ]
          }
        ],
        medio: [
          {
            id: 5,
            nome: "Blog/Site Monetizado",
            descricao: "Crie conteúdo e monetize com anúncios e afiliados",
            investimento_min: 200,
            renda_estimada: "R$ 300 - R$ 5.000/mês",
            tempo_resultado: "3-6 meses",
            dificuldade: "média",
            habilidades: ["Escrita", "SEO", "Marketing"],
            icon: Laptop,
            passos: [
              "Escolha nicho e registre domínio",
              "Crie conteúdo consistentemente",
              "Aplique para Google AdSense",
              "Promova produtos como afiliado"
            ]
          },
          {
            id: 6,
            nome: "Canal no YouTube",
            descricao: "Produza vídeos sobre sua área de expertise",
            investimento_min: 500,
            renda_estimada: "R$ 200 - R$ 8.000/mês",
            tempo_resultado: "4-8 meses",
            dificuldade: "média",
            habilidades: ["Comunicação", "Edição", "Marketing"],
            icon: Camera,
            passos: [
              "Defina nicho e cronograma de uploads",
              "Invista em equipamento básico",
              "Aprenda edição de vídeo",
              "Monetize com anúncios e parcerias"
            ]
          },
          {
            id: 7,
            nome: "E-commerce Próprio",
            descricao: "Venda produtos próprios online",
            investimento_min: 1000,
            renda_estimada: "R$ 800 - R$ 10.000/mês",
            tempo_resultado: "2-4 meses",
            dificuldade: "alta",
            habilidades: ["Vendas", "Marketing", "Logística"],
            icon: Home,
            passos: [
              "Pesquise nicho e fornecedores",
              "Monte loja virtual (Shopify, WooCommerce)",
              "Desenvolva estratégia de marketing",
              "Gerencie estoque e entregas"
            ]
          },
          {
            id: 8,
            nome: "Curso Online",
            descricao: "Ensine suas habilidades através de cursos digitais",
            investimento_min: 300,
            renda_estimada: "R$ 500 - R$ 15.000/mês",
            tempo_resultado: "2-5 meses",
            dificuldade: "média",
            habilidades: ["Ensino", "Produção de conteúdo"],
            icon: Users,
            passos: [
              "Valide demanda pelo seu conhecimento",
              "Grave aulas e material de apoio",
              "Publique em plataformas como Udemy",
              "Promova através de redes sociais"
            ]
          }
        ],
        longo: [
          {
            id: 9,
            nome: "Investimento Imobiliário",
            descricao: "Compre imóveis para alugar ou revender",
            investimento_min: 50000,
            renda_estimada: "R$ 800 - R$ 5.000/mês",
            tempo_resultado: "6-12 meses",
            dificuldade: "alta",
            habilidades: ["Análise de mercado", "Negociação"],
            icon: Home,
            passos: [
              "Estude mercado imobiliário local",
              "Busque financiamento se necessário",
              "Encontre imóveis com bom potencial",
              "Gerencie inquilinos e manutenção"
            ]
          },
          {
            id: 10,
            nome: "Franquia",
            descricao: "Invista em uma franquia estabelecida",
            investimento_min: 25000,
            renda_estimada: "R$ 2.000 - R$ 15.000/mês",
            tempo_resultado: "6-18 meses",
            dificuldade: "alta",
            habilidades: ["Gestão", "Vendas", "Liderança"],
            icon: Briefcase,
            passos: [
              "Pesquise franquias do seu interesse",
              "Analise retorno e investimento necessário",
              "Participe de treinamentos da franqueadora",
              "Execute o modelo de negócio"
            ]
          },
          {
            id: 11,
            nome: "Aplicativo/Software",
            descricao: "Desenvolva aplicativo ou software rentável",
            investimento_min: 2000,
            renda_estimada: "R$ 500 - R$ 50.000/mês",
            tempo_resultado: "8-18 meses",
            dificuldade: "muito alta",
            habilidades: ["Programação", "UX/UI", "Marketing"],
            icon: Laptop,
            passos: [
              "Identifique problema a ser resolvido",
              "Desenvolva MVP (produto mínimo viável)",
              "Teste com usuários reais",
              "Monetize através de assinaturas ou ads"
            ]
          },
          {
            id: 12,
            nome: "Negócio Físico",
            descricao: "Abra uma loja ou empresa de serviços",
            investimento_min: 15000,
            renda_estimada: "R$ 1.500 - R$ 20.000/mês",
            tempo_resultado: "6-12 meses",
            dificuldade: "muito alta",
            habilidades: ["Gestão", "Vendas", "Atendimento"],
            icon: Home,
            passos: [
              "Elabore plano de negócio detalhado",
              "Regularize empresa e licenças",
              "Encontre ponto comercial adequado",
              "Contrate e treine funcionários"
            ]
          }
        ]
      };

      setMetodosRenda(metodos);
    } catch (error) {
      console.error('Erro ao carregar métodos:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os métodos de renda extra",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (dificuldade) => {
    switch (dificuldade) {
      case 'baixa': return 'border-green-300 text-green-700 bg-green-50';
      case 'média': return 'border-yellow-300 text-yellow-700 bg-yellow-50';
      case 'alta': return 'border-orange-300 text-orange-700 bg-orange-50';
      case 'muito alta': return 'border-red-300 text-red-700 bg-red-50';
      default: return 'border-gray-300 text-gray-700 bg-gray-50';
    }
  };

  const getRecommendationScore = (method) => {
    if (!profile) return 0;
    
    let score = 0;
    
    // Score baseado no investimento disponível (saldo mensal * 6 meses)
    const capacidadeInvestimento = (profile.renda_atual - profile.gastos_fixos_mensais) * 6;
    if (method.investimento_min <= capacidadeInvestimento) score += 3;
    else if (method.investimento_min <= capacidadeInvestimento * 2) score += 1;
    
    // Score baseado nas habilidades
    const hasMatchingSkills = method.habilidades.some(skill => 
      profile.habilidades.some(userSkill => 
        skill.toLowerCase().includes(userSkill.toLowerCase()) || 
        userSkill.toLowerCase().includes(skill.toLowerCase())
      )
    );
    if (hasMatchingSkills) score += 2;
    
    // Score baseado no tempo disponível
    if (profile.tempo_disponivel === 'muito' && method.dificuldade !== 'muito alta') score += 1;
    if (profile.tempo_disponivel === 'medio' && ['baixa', 'média'].includes(method.dificuldade)) score += 1;
    
    return score;
  };

  const ProfileSummary = ({ profile }) => {
    if (!profile) return null;

    const saldoMensal = profile.renda_atual - profile.gastos_fixos_mensais;
    const capacidadeInvestimento = saldoMensal * 6; // 6 meses de poupança

    return (
      <Card className="p-6 bg-gradient-to-r from-emerald-50 to-teal-50 border-0 shadow-xl mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl">
            <User className="h-8 w-8 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Perfil de {profile.nome.split(' ')[0]} para Renda Extra</h3>
            <p className="text-gray-600">{profile.profissao} • {profile.tempo_disponivel} tempo disponível</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/70 p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-5 w-5 text-emerald-600" />
              <span className="font-medium text-gray-900">Capacidade de Investimento</span>
            </div>
            <p className="text-xl font-bold text-emerald-600">
              R$ {capacidadeInvestimento.toLocaleString('pt-BR')}
            </p>
            <p className="text-xs text-gray-600">Baseado em 6 meses de poupança</p>
          </div>

          <div className="bg-white/70 p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-gray-900">Principais Habilidades</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {profile.habilidades?.slice(0, 3).map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          <div className="bg-white/70 p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-5 w-5 text-purple-600" />
              <span className="font-medium text-gray-900">Áreas de Interesse</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {profile.areas_interesse?.slice(0, 2).map((area, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {area}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>
    );
  };

  const PersonalizedOpportunities = ({ opportunities }) => {
    if (!opportunities?.opportunities?.length) return null;

    return (
      <Card className="p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl">
            <Star className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Oportunidades Personalizadas para Você</h3>
            <p className="text-sm text-gray-600">Baseadas no seu perfil, habilidades e tempo disponível</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {opportunities.opportunities.slice(0, 6).map((opp, index) => (
            <div key={index} className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-l-4 border-purple-400">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-purple-800">{opp}</span>
                <ArrowRight className="h-4 w-4 text-purple-600" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  };

  const MethodCard = ({ method, timeframe }) => {
    const Icon = method.icon;
    const score = getRecommendationScore(method);
    const isRecommended = score >= 3;
    
    return (
      <Card className={`p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 ${isRecommended ? 'ring-2 ring-emerald-400' : ''}`}>
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-xl">
                <Icon className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-gray-900">{method.nome}</h3>
                  {isRecommended && <Star className="h-4 w-4 text-yellow-500 fill-current" />}
                </div>
                <p className="text-sm text-gray-600">{method.tempo_resultado}</p>
              </div>
            </div>
            <Badge variant="outline" className={getDifficultyColor(method.dificuldade)}>
              {method.dificuldade}
            </Badge>
          </div>

          {/* Description */}
          <p className="text-gray-700 text-sm">{method.descricao}</p>

          {/* Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-emerald-50 p-3 rounded-xl">
              <p className="text-xs text-emerald-600 font-medium">Renda Estimada</p>
              <p className="text-sm font-bold text-emerald-700">{method.renda_estimada}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-xl">
              <p className="text-xs text-blue-600 font-medium">Investimento Inicial</p>
              <p className="text-sm font-bold text-blue-700">
                {method.investimento_min === 0 ? 'Gratuito' : `R$ ${method.investimento_min.toLocaleString('pt-BR')}`}
              </p>
            </div>
          </div>

          {/* Skills */}
          <div>
            <p className="text-xs text-gray-600 font-medium mb-2">Habilidades necessárias:</p>
            <div className="flex flex-wrap gap-1">
              {method.habilidades.map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          {/* Action */}
          <div className="pt-4 border-t border-gray-100">
            <Button 
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
              onClick={() => setSelectedMethod(method)}
            >
              Ver Plano de Ação
            </Button>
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
          <span className="text-lg text-gray-600">Carregando métodos de renda extra...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
          {profile ? `Renda Extra para ${profile.nome.split(' ')[0]}` : 'Renda Extra Inteligente'}
        </h1>
        <p className="text-gray-600">
          {profile ? 'Métodos personalizados baseados no seu perfil' : 'Métodos práticos e plausíveis para aumentar sua renda'}
        </p>
      </div>

      {/* Profile Summary */}
      <ProfileSummary profile={profile} />

      {/* Personalized Opportunities */}
      <PersonalizedOpportunities opportunities={opportunities} />

      {/* Methods by Timeframe */}
      <Tabs defaultValue="curto" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-white/70 backdrop-blur-sm">
          <TabsTrigger value="curto" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Curto Prazo
          </TabsTrigger>
          <TabsTrigger value="medio" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Médio Prazo
          </TabsTrigger>
          <TabsTrigger value="longo" className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />
            Longo Prazo
          </TabsTrigger>
        </TabsList>

        <TabsContent value="curto" className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Resultados em 1-8 semanas</h2>
            <p className="text-gray-600">Métodos rápidos para começar a ganhar dinheiro extra</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {metodosRenda.curto.map((method) => (
              <MethodCard key={method.id} method={method} timeframe="curto" />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="medio" className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Resultados em 2-8 meses</h2>
            <p className="text-gray-600">Construa fontes de renda mais substanciais</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {metodosRenda.medio.map((method) => (
              <MethodCard key={method.id} method={method} timeframe="medio" />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="longo" className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Resultados em 6+ meses</h2>
            <p className="text-gray-600">Investimentos que podem gerar renda passiva significativa</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {metodosRenda.longo.map((method) => (
              <MethodCard key={method.id} method={method} timeframe="longo" />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Action Plan Modal */}
      {selectedMethod && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto bg-white">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-gray-900">{selectedMethod.nome}</h3>
                <Button variant="ghost" onClick={() => setSelectedMethod(null)}>
                  ✕
                </Button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Plano de Ação Passo a Passo:</h4>
                  <div className="space-y-3">
                    {selectedMethod.passos.map((passo, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold text-emerald-600">{index + 1}</span>
                        </div>
                        <p className="text-gray-700">{passo}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
                  <div>
                    <p className="text-sm text-gray-600">Investimento inicial:</p>
                    <p className="font-bold text-gray-900">
                      {selectedMethod.investimento_min === 0 ? 'Gratuito' : `R$ ${selectedMethod.investimento_min.toLocaleString('pt-BR')}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Renda estimada:</p>
                    <p className="font-bold text-emerald-600">{selectedMethod.renda_estimada}</p>
                  </div>
                </div>

                {profile && (
                  <div className="p-4 bg-emerald-50 rounded-xl">
                    <h4 className="font-semibold text-emerald-800 mb-2">💡 Dica Personalizada:</h4>
                    <p className="text-sm text-emerald-700">
                      Com seu perfil ({profile.profissao}, {profile.tempo_disponivel} tempo disponível), 
                      esta oportunidade tem {getRecommendationScore(selectedMethod) >= 3 ? 'alta' : 'média'} compatibilidade 
                      com suas habilidades e recursos disponíveis.
                    </p>
                  </div>
                )}

                <Button 
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
                  onClick={() => setSelectedMethod(null)}
                >
                  Começar Agora
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default RendaExtra;