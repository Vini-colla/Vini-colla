import React, { useState, useEffect } from 'react';
import { goalsAPI } from '../services/api';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Progress } from '../components/ui/progress';
import { useToast } from '../hooks/use-toast';
import { Plus, Target, Calendar, DollarSign, TrendingUp, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

const Metas = () => {
  const [metas, setMetas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [novaMeta, setNovaMeta] = useState({
    nome: '',
    valor_meta: '',
    valor_atual: '',
    prazo: ''
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      setLoading(true);
      const response = await goalsAPI.getAll();
      setMetas(response.data);
    } catch (error) {
      console.error('Erro ao carregar metas:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as metas",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valorMeta = parseFloat(novaMeta.valor_meta);
    const valorAtual = parseFloat(novaMeta.valor_atual) || 0;
    
    if (isNaN(valorMeta) || valorMeta <= 0) {
      toast({ title: "Erro", description: "Insira um valor de meta válido", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      
      const goalData = {
        nome: novaMeta.nome,
        valor_meta: valorMeta,
        valor_atual: valorAtual,
        prazo: new Date(novaMeta.prazo).toISOString()
      };

      await goalsAPI.create(goalData);
      await loadGoals();

      setNovaMeta({ nome: '', valor_meta: '', valor_atual: '', prazo: '' });
      setDialogOpen(false);
      toast({ title: "Sucesso", description: "Meta adicionada com sucesso!" });
    } catch (error) {
      console.error('Erro ao criar meta:', error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar a meta",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const atualizarValorAtual = async (id, novoValor) => {
    const valor = parseFloat(novoValor);
    if (isNaN(valor) || valor < 0) return;

    try {
      await goalsAPI.update(id, { valor_atual: valor });
      await loadGoals();
      toast({ title: "Sucesso", description: "Valor atualizado com sucesso!" });
    } catch (error) {
      console.error('Erro ao atualizar meta:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a meta",
        variant: "destructive"
      });
    }
  };

  const calcularTempoRestante = (prazo) => {
    const hoje = new Date();
    const dataPrazo = new Date(prazo);
    const diferenca = dataPrazo - hoje;
    const dias = Math.ceil(diferenca / (1000 * 60 * 60 * 24));
    
    if (dias < 0) return "Prazo vencido";
    if (dias === 0) return "Hoje";
    if (dias === 1) return "1 dia";
    if (dias < 30) return `${dias} dias`;
    if (dias < 365) return `${Math.ceil(dias / 30)} meses`;
    return `${Math.ceil(dias / 365)} anos`;
  };

  const calcularValorMensal = (meta) => {
    const hoje = new Date();
    const dataPrazo = new Date(meta.prazo);
    const mesesRestantes = Math.max(1, Math.ceil((dataPrazo - hoje) / (1000 * 60 * 60 * 24 * 30)));
    const valorRestante = meta.valor_meta - meta.valor_atual;
    return Math.max(0, valorRestante / mesesRestantes);
  };

  // Calculate summary
  const metasConcluidas = metas.filter(m => m.status === 'concluida').length;
  const metasAndamento = metas.filter(m => m.status === 'em_andamento').length;
  const valorTotalMetas = metas.reduce((acc, m) => acc + m.valor_meta, 0);
  const valorAtualTotal = metas.reduce((acc, m) => acc + m.valor_atual, 0);
  const progressoGeral = valorTotalMetas > 0 ? (valorAtualTotal / valorTotalMetas) * 100 : 0;

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <Card className="p-6 bg-white/70 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-2xl bg-gradient-to-r ${color}`}>
          <Icon className="h-8 w-8 text-white" />
        </div>
      </div>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
          <span className="text-lg text-gray-600">Carregando metas...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Metas Financeiras
          </h1>
          <p className="text-gray-600 mt-1">Defina e acompanhe seus objetivos</p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg">
              <Plus className="h-4 w-4 mr-2" />
              Nova Meta
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white/95 backdrop-blur-md">
            <DialogHeader>
              <DialogTitle>Adicionar Meta Financeira</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="nome">Nome da Meta</Label>
                <Input
                  id="nome"
                  placeholder="Ex: Reserva de emergência"
                  value={novaMeta.nome}
                  onChange={(e) => setNovaMeta({...novaMeta, nome: e.target.value})}
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="valorMeta">Valor da Meta (R$)</Label>
                  <Input
                    id="valorMeta"
                    type="number"
                    step="0.01"
                    value={novaMeta.valor_meta}
                    onChange={(e) => setNovaMeta({...novaMeta, valor_meta: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="valorAtual">Valor Atual (R$)</Label>
                  <Input
                    id="valorAtual"
                    type="number"
                    step="0.01"
                    placeholder="0"
                    value={novaMeta.valor_atual}
                    onChange={(e) => setNovaMeta({...novaMeta, valor_atual: e.target.value})}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="prazo">Prazo</Label>
                <Input
                  id="prazo"
                  type="date"
                  value={novaMeta.prazo}
                  onChange={(e) => setNovaMeta({...novaMeta, prazo: e.target.value})}
                  required
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Adicionando...
                  </>
                ) : (
                  'Adicionar Meta'
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Total de Metas"
          value={metas.length}
          icon={Target}
          color="from-emerald-500 to-emerald-600"
        />
        <StatCard
          title="Metas Concluídas"
          value={metasConcluidas}
          icon={CheckCircle}
          color="from-green-500 to-green-600"
        />
        <StatCard
          title="Em Andamento"
          value={metasAndamento}
          icon={TrendingUp}
          color="from-blue-500 to-blue-600"
        />
        <StatCard
          title="Progresso Geral"
          value={`${progressoGeral.toFixed(1)}%`}
          icon={DollarSign}
          color="from-purple-500 to-purple-600"
          subtitle={`R$ ${valorAtualTotal.toLocaleString('pt-BR')} de R$ ${valorTotalMetas.toLocaleString('pt-BR')}`}
        />
      </div>

      {/* Goals List */}
      {metas.length === 0 ? (
        <Card className="p-12 bg-white/70 backdrop-blur-sm border-0 shadow-xl">
          <div className="text-center">
            <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">Nenhuma meta financeira encontrada</h3>
            <p className="text-gray-500 mb-6">Comece definindo suas primeiras metas financeiras para acompanhar seu progresso!</p>
            <Button 
              onClick={() => setDialogOpen(true)}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Criar Primeira Meta
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {metas.map((meta) => {
            const progresso = (meta.valor_atual / meta.valor_meta) * 100;
            const valorMensal = calcularValorMensal(meta);
            const tempoRestante = calcularTempoRestante(meta.prazo);
            
            return (
              <Card key={meta.id} className="p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{meta.nome}</h3>
                      <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                        <Calendar className="h-4 w-4" />
                        {tempoRestante}
                      </p>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={
                        meta.status === 'concluida' 
                          ? 'border-green-300 text-green-700 bg-green-50' 
                          : 'border-blue-300 text-blue-700 bg-blue-50'
                      }
                    >
                      {meta.status === 'concluida' ? 'Concluída' : 'Em andamento'}
                    </Badge>
                  </div>

                  {/* Progress */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Progresso</span>
                      <span className="font-bold text-emerald-600">{progresso.toFixed(1)}%</span>
                    </div>
                    <Progress value={progresso} className="h-3" />
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>R$ {meta.valor_atual.toLocaleString('pt-BR')}</span>
                      <span>R$ {meta.valor_meta.toLocaleString('pt-BR')}</span>
                    </div>
                  </div>

                  {/* Update Value */}
                  {meta.status !== 'concluida' && (
                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="Atualizar valor"
                        className="flex-1"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            atualizarValorAtual(meta.id, e.target.value);
                            e.target.value = '';
                          }
                        }}
                      />
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={(e) => {
                          const input = e.target.parentElement.querySelector('input');
                          atualizarValorAtual(meta.id, input.value);
                          input.value = '';
                        }}
                      >
                        Atualizar
                      </Button>
                    </div>
                  )}

                  {/* Monthly Suggestion */}
                  {meta.status !== 'concluida' && valorMensal > 0 && (
                    <div className="bg-emerald-50 p-3 rounded-xl border-l-4 border-emerald-400">
                      <h4 className="font-medium text-emerald-800 text-sm">Sugestão:</h4>
                      <p className="text-xs text-emerald-700 mt-1">
                        Invista <strong>R$ {valorMensal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong> por mês para atingir sua meta no prazo
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Metas;