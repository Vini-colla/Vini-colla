import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { useToast } from '../hooks/use-toast';
import { 
  User, 
  Briefcase, 
  DollarSign, 
  Target, 
  Brain, 
  Heart, 
  Clock, 
  Lightbulb,
  Save,
  Plus,
  X,
  Loader2,
  AlertCircle
} from 'lucide-react';

const Perfil = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    idade: '',
    profissao: '',
    renda_atual: '',
    tipo_investidor: '',
    nivel_conhecimento: '',
    sonhos: [],
    valor_sonho_principal: '',
    prazo_sonho_principal: '',
    gastos_fixos_mensais: '',
    reserva_emergencia: '',
    dividas: '',
    habilidades: [],
    experiencias_renda_extra: [],
    tempo_disponivel: '',
    areas_interesse: []
  });
  const [newSkill, setNewSkill] = useState('');
  const [newDream, setNewDream] = useState('');
  const [newExperience, setNewExperience] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const { toast } = useToast();

  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
  const API_BASE = `${BACKEND_URL}/api`;

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/perfil`);
      
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
        setFormData({
          nome: data.nome || '',
          idade: data.idade?.toString() || '',
          profissao: data.profissao || '',
          renda_atual: data.renda_atual?.toString() || '',
          tipo_investidor: data.tipo_investidor || '',
          nivel_conhecimento: data.nivel_conhecimento || '',
          sonhos: data.sonhos || [],
          valor_sonho_principal: data.valor_sonho_principal?.toString() || '',
          prazo_sonho_principal: data.prazo_sonho_principal || '',
          gastos_fixos_mensais: data.gastos_fixos_mensais?.toString() || '',
          reserva_emergencia: data.reserva_emergencia?.toString() || '',
          dividas: data.dividas?.toString() || '',
          habilidades: data.habilidades || [],
          experiencias_renda_extra: data.experiencias_renda_extra || [],
          tempo_disponivel: data.tempo_disponivel || '',
          areas_interesse: data.areas_interesse || []
        });
      } else if (response.status === 404) {
        setProfile(null);
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar o perfil",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      
      // Preparar dados para envio
      const dataToSend = {
        ...formData,
        idade: parseInt(formData.idade),
        renda_atual: parseFloat(formData.renda_atual),
        valor_sonho_principal: formData.valor_sonho_principal ? parseFloat(formData.valor_sonho_principal) : null,
        gastos_fixos_mensais: parseFloat(formData.gastos_fixos_mensais),
        reserva_emergencia: formData.reserva_emergencia ? parseFloat(formData.reserva_emergencia) : 0,
        dividas: formData.dividas ? parseFloat(formData.dividas) : 0
      };

      const method = profile ? 'PUT' : 'POST';
      const response = await fetch(`${API_BASE}/perfil`, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend)
      });

      if (response.ok) {
        const updatedProfile = await response.json();
        setProfile(updatedProfile);
        toast({
          title: "Sucesso",
          description: profile ? "Perfil atualizado com sucesso!" : "Perfil criado com sucesso!"
        });
        
        // Trigger a custom event to notify Layout to reload profile
        window.dispatchEvent(new CustomEvent('profileUpdated'));
        
        // If creating profile for first time, show welcome message
        if (!profile) {
          setTimeout(() => {
            toast({
              title: "Bem-vindo(a) à FinanceIA!",
              description: "Agora você terá recomendações personalizadas baseadas no seu perfil.",
            });
          }, 1000);
        }
      } else {
        throw new Error('Erro ao salvar perfil');
      }
    } catch (error) {
      console.error('Erro ao salvar perfil:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar o perfil",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const addToList = (listName, value, setter) => {
    if (value.trim() && !formData[listName].includes(value.trim())) {
      setFormData({
        ...formData,
        [listName]: [...formData[listName], value.trim()]
      });
      setter('');
    }
  };

  const removeFromList = (listName, index) => {
    setFormData({
      ...formData,
      [listName]: formData[listName].filter((_, i) => i !== index)
    });
  };

  const calculateCompletion = () => {
    const totalFields = 13;
    let completed = 0;
    
    if (formData.nome) completed++;
    if (formData.idade) completed++;
    if (formData.profissao) completed++;
    if (formData.renda_atual) completed++;
    if (formData.tipo_investidor) completed++;
    if (formData.nivel_conhecimento) completed++;
    if (formData.sonhos.length > 0) completed++;
    if (formData.gastos_fixos_mensais) completed++;
    if (formData.reserva_emergencia) completed++;
    if (formData.habilidades.length > 0) completed++;
    if (formData.experiencias_renda_extra.length > 0) completed++;
    if (formData.tempo_disponivel) completed++;
    if (formData.areas_interesse.length > 0) completed++;
    
    return (completed / totalFields) * 100;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
          <span className="text-lg text-gray-600">Carregando perfil...</span>
        </div>
      </div>
    );
  }

  const completion = calculateCompletion();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
          {profile ? 'Meu Perfil' : 'Criar Perfil'}
        </h1>
        <p className="text-gray-600">
          {profile ? 'Mantenha suas informações atualizadas para recomendações personalizadas' : 'Conte-nos sobre você para personalizarmos suas recomendações'}
        </p>
      </div>

      {/* Progress */}
      {profile && (
        <Card className="p-6 bg-gradient-to-r from-emerald-50 to-teal-50 border-0 shadow-xl">
          <div className="flex items-center gap-4">
            <Target className="h-8 w-8 text-emerald-600" />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900">Completude do Perfil</h3>
              <div className="flex items-center gap-3 mt-2">
                <Progress value={completion} className="flex-1 h-3" />
                <span className="font-bold text-emerald-600">{completion.toFixed(0)}%</span>
              </div>
            </div>
          </div>
        </Card>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Dados Pessoais */}
        <Card className="p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <User className="h-6 w-6 text-emerald-600" />
            <h3 className="text-xl font-bold text-gray-900">Dados Pessoais</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="nome">Nome Completo *</Label>
              <Input
                id="nome"
                value={formData.nome}
                onChange={(e) => setFormData({...formData, nome: e.target.value})}
                placeholder="Seu nome completo"
                required
              />
            </div>
            <div>
              <Label htmlFor="idade">Idade *</Label>
              <Input
                id="idade"
                type="number"
                value={formData.idade}
                onChange={(e) => setFormData({...formData, idade: e.target.value})}
                placeholder="Ex: 30"
                required
              />
            </div>
            <div>
              <Label htmlFor="profissao">Profissão *</Label>
              <Input
                id="profissao"
                value={formData.profissao}
                onChange={(e) => setFormData({...formData, profissao: e.target.value})}
                placeholder="Ex: Desenvolvedor, Médico, Professor"
                required
              />
            </div>
            <div>
              <Label htmlFor="renda">Renda Atual (R$) *</Label>
              <Input
                id="renda"
                type="number"
                step="0.01"
                value={formData.renda_atual}
                onChange={(e) => setFormData({...formData, renda_atual: e.target.value})}
                placeholder="Ex: 5000.00"
                required
              />
            </div>
          </div>
        </Card>

        {/* Perfil Financeiro */}
        <Card className="p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <DollarSign className="h-6 w-6 text-emerald-600" />
            <h3 className="text-xl font-bold text-gray-900">Perfil Financeiro</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="tipo_investidor">Tipo de Investidor *</Label>
              <Select value={formData.tipo_investidor} onValueChange={(value) => setFormData({...formData, tipo_investidor: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione seu perfil" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="conservador">Conservador - Segurança acima de tudo</SelectItem>
                  <SelectItem value="moderado">Moderado - Equilibrio entre risco e retorno</SelectItem>
                  <SelectItem value="arrojado">Arrojado - Aceito mais riscos por maiores retornos</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="nivel_conhecimento">Nível de Conhecimento Financeiro *</Label>
              <Select value={formData.nivel_conhecimento} onValueChange={(value) => setFormData({...formData, nivel_conhecimento: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione seu nível" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="iniciante">Iniciante - Estou começando agora</SelectItem>
                  <SelectItem value="intermediario">Intermediário - Já invisto há algum tempo</SelectItem>
                  <SelectItem value="avancado">Avançado - Tenho conhecimento sólido</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="gastos_fixos">Gastos Fixos Mensais (R$) *</Label>
              <Input
                id="gastos_fixos"
                type="number"
                step="0.01"
                value={formData.gastos_fixos_mensais}
                onChange={(e) => setFormData({...formData, gastos_fixos_mensais: e.target.value})}
                placeholder="Ex: 3000.00"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="reserva">Reserva de Emergência Atual (R$)</Label>
              <Input
                id="reserva"
                type="number"
                step="0.01"
                value={formData.reserva_emergencia}
                onChange={(e) => setFormData({...formData, reserva_emergencia: e.target.value})}
                placeholder="Ex: 18000.00"
              />
            </div>
            
            <div>
              <Label htmlFor="dividas">Dívidas Totais (R$)</Label>
              <Input
                id="dividas"
                type="number"
                step="0.01"
                value={formData.dividas}
                onChange={(e) => setFormData({...formData, dividas: e.target.value})}
                placeholder="Ex: 5000.00"
              />
            </div>
          </div>
        </Card>

        {/* Sonhos e Objetivos */}
        <Card className="p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <Heart className="h-6 w-6 text-emerald-600" />
            <h3 className="text-xl font-bold text-gray-900">Sonhos e Objetivos</h3>
          </div>
          
          <div className="space-y-6">
            <div>
              <Label>Meus Sonhos</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="Ex: Casa própria, viagem para Europa, aposentadoria"
                  value={newDream}
                  onChange={(e) => setNewDream(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToList('sonhos', newDream, setNewDream))}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addToList('sonhos', newDream, setNewDream)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.sonhos.map((sonho, index) => (
                  <Badge key={index} variant="outline" className="flex items-center gap-1">
                    {sonho}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => removeFromList('sonhos', index)}
                    />
                  </Badge>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="valor_sonho">Valor do Sonho Principal (R$)</Label>
                <Input
                  id="valor_sonho"
                  type="number"
                  step="0.01"
                  value={formData.valor_sonho_principal}
                  onChange={(e) => setFormData({...formData, valor_sonho_principal: e.target.value})}
                  placeholder="Ex: 300000.00"
                />
              </div>
              <div>
                <Label htmlFor="prazo_sonho">Prazo para Realizar (anos)</Label>
                <Input
                  id="prazo_sonho"
                  value={formData.prazo_sonho_principal}
                  onChange={(e) => setFormData({...formData, prazo_sonho_principal: e.target.value})}
                  placeholder="Ex: 10"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Habilidades e Rendas Extras */}
        <Card className="p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <Lightbulb className="h-6 w-6 text-emerald-600" />
            <h3 className="text-xl font-bold text-gray-900">Habilidades e Renda Extra</h3>
          </div>
          
          <div className="space-y-6">
            <div>
              <Label>Minhas Habilidades</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="Ex: Programação, Design, Vendas, Idiomas, Culinária"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToList('habilidades', newSkill, setNewSkill))}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addToList('habilidades', newSkill, setNewSkill)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.habilidades.map((skill, index) => (
                  <Badge key={index} variant="outline" className="flex items-center gap-1">
                    {skill}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => removeFromList('habilidades', index)}
                    />
                  </Badge>
                ))}
              </div>
            </div>
            
            <div>
              <Label>Experiências com Renda Extra</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="Ex: Freelancer, Vendas online, Uber, Aulas particulares"
                  value={newExperience}
                  onChange={(e) => setNewExperience(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToList('experiencias_renda_extra', newExperience, setNewExperience))}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addToList('experiencias_renda_extra', newExperience, setNewExperience)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.experiencias_renda_extra.map((exp, index) => (
                  <Badge key={index} variant="outline" className="flex items-center gap-1">
                    {exp}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => removeFromList('experiencias_renda_extra', index)}
                    />
                  </Badge>
                ))}
              </div>
            </div>
            
            <div>
              <Label>Áreas de Interesse para Renda Extra</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="Ex: Tecnologia, Finanças, Saúde, Educação, Arte"
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToList('areas_interesse', newInterest, setNewInterest))}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addToList('areas_interesse', newInterest, setNewInterest)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.areas_interesse.map((interest, index) => (
                  <Badge key={index} variant="outline" className="flex items-center gap-1">
                    {interest}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => removeFromList('areas_interesse', index)}
                    />
                  </Badge>
                ))}
              </div>
            </div>
            
            <div>
              <Label htmlFor="tempo_disponivel">Tempo Disponível para Renda Extra</Label>
              <Select value={formData.tempo_disponivel} onValueChange={(value) => setFormData({...formData, tempo_disponivel: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione seu tempo disponível" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pouco">Pouco - Até 5 horas por semana</SelectItem>
                  <SelectItem value="medio">Médio - 5 a 15 horas por semana</SelectItem>
                  <SelectItem value="muito">Muito - Mais de 15 horas por semana</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-center">
          <Button 
            type="submit" 
            className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-12 py-3 text-lg shadow-lg"
            disabled={saving}
          >
            {saving ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="h-5 w-5 mr-2" />
                {profile ? 'Atualizar Perfil' : 'Criar Perfil'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Perfil;