import React, { useState, useEffect } from 'react';
import { investmentsAPI } from '../services/api';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Progress } from '../components/ui/progress';
import { useToast } from '../hooks/use-toast';
import { Plus, TrendingUp, Calculator, DollarSign, PieChart, BarChart3, Loader2, AlertCircle, Edit, Trash2, Save, X } from 'lucide-react';

const Investimentos = () => {
  const [investimentos, setInvestimentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingData, setEditingData] = useState({});
  const [novoInvestimento, setNovoInvestimento] = useState({
    tipo: '',
    nome: '',
    valor: '',
    rentabilidade: '',
    categoria: ''
  });
  const [calculadora, setCalculadora] = useState({
    valor_inicial: '',
    aportes_mensais: '',
    rentabilidade_anual: '',
    tempo_anos: ''
  });
  const [resultadoCalculo, setResultadoCalculo] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [calcDialogOpen, setCalcDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadInvestments();
  }, []);

  const loadInvestments = async () => {
    try {
      setLoading(true);
      const response = await investmentsAPI.getAll();
      setInvestimentos(response.data);
    } catch (error) {
      console.error('Erro ao carregar investimentos:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os investimentos",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valor = parseFloat(novoInvestimento.valor);
    const rentabilidade = parseFloat(novoInvestimento.rentabilidade);
    
    if (isNaN(valor) || valor <= 0 || isNaN(rentabilidade)) {
      toast({ title: "Erro", description: "Insira valores válidos", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      
      const investmentData = {
        tipo: novoInvestimento.tipo,
        nome: novoInvestimento.nome,
        valor,
        rentabilidade,
        categoria: novoInvestimento.categoria
      };

      await investmentsAPI.create(investmentData);
      await loadInvestments();
      
      setNovoInvestimento({ tipo: '', nome: '', valor: '', rentabilidade: '', categoria: '' });
      setDialogOpen(false);
      toast({ title: "Sucesso", description: "Investimento adicionado com sucesso!" });
    } catch (error) {
      console.error('Erro ao criar investimento:', error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar o investimento",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (investment) => {
    setEditingId(investment.id);
    setEditingData({
      tipo: investment.tipo,
      nome: investment.nome,
      valor: investment.valor.toString(),
      rentabilidade: investment.rentabilidade.toString(),
      categoria: investment.categoria
    });
  };

  const handleSaveEdit = async (id) => {
    const valor = parseFloat(editingData.valor);
    const rentabilidade = parseFloat(editingData.rentabilidade);
    
    if (isNaN(valor) || valor <= 0 || isNaN(rentabilidade)) {
      toast({ title: "Erro", description: "Insira valores válidos", variant: "destructive" });
      return;
    }

    try {
      await investmentsAPI.update(id, {
        tipo: editingData.tipo,
        nome: editingData.nome,
        valor,
        rentabilidade,
        categoria: editingData.categoria
      });
      
      await loadInvestments();
      setEditingId(null);
      setEditingData({});
      toast({ title: "Sucesso", description: "Investimento atualizado com sucesso!" });
    } catch (error) {
      console.error('Erro ao atualizar investimento:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o investimento",
        variant: "destructive"
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingData({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este investimento?')) {
      return;
    }

    try {
      await investmentsAPI.delete(id);
      await loadInvestments();
      toast({ title: "Sucesso", description: "Investimento removido com sucesso!" });
    } catch (error) {
      console.error('Erro ao deletar investimento:', error);
      toast({
        title: "Erro",
        description: "Não foi possível remover o investimento",
        variant: "destructive"
      });
    }
  };

  const calcularInvestimento = async () => {
    const valor = parseFloat(calculadora.valor_inicial);
    const aporte = parseFloat(calculadora.aportes_mensais);
    const taxa = parseFloat(calculadora.rentabilidade_anual);
    const tempo = parseInt(calculadora.tempo_anos);

    if (isNaN(valor) || isNaN(aporte) || isNaN(taxa) || isNaN(tempo)) {
      toast({ title: "Erro", description: "Preencha todos os campos com valores válidos", variant: "destructive" });
      return;
    }

    try {
      const response = await investmentsAPI.calculate({
        valor_inicial: valor,
        aportes_mensais: aporte,
        rentabilidade_anual: taxa,
        tempo_anos: tempo
      });
      
      setResultadoCalculo(response.data);
    } catch (error) {
      console.error('Erro ao calcular investimento:', error);
      toast({
        title: "Erro",
        description: "Não foi possível calcular o investimento",
        variant: "destructive"
      });
    }
  };

  // Calculate totals
  const totalInvestido = investimentos.reduce((acc, inv) => acc + inv.valor, 0);
  const rendaFixa = investimentos.filter(inv => inv.categoria === 'Renda Fixa').reduce((acc, inv) => acc + inv.valor, 0);
  const rendaVariavel = investimentos.filter(inv => inv.categoria === 'Renda Variável').reduce((acc, inv) => acc + inv.valor, 0);
  const rentabilidadeMedia = totalInvestido > 0 ? investimentos.reduce((acc, inv) => acc + (inv.rentabilidade * inv.valor), 0) / totalInvestido : 0;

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
          <span className="text-lg text-gray-600">Carregando investimentos...</span>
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
            Investimentos
          </h1>
          <p className="text-gray-600 mt-1">Gerencie sua carteira de investimentos</p>
        </div>
        
        <div className="flex gap-3">
          <Dialog open={calcDialogOpen} onOpenChange={setCalcDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                <Calculator className="h-4 w-4 mr-2" />
                Calculadora
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white/95 backdrop-blur-md max-w-md">
              <DialogHeader>
                <DialogTitle>Calculadora de Investimentos</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="valorInicial">Valor Inicial (R$)</Label>
                  <Input
                    id="valorInicial"
                    type="number"
                    step="0.01"
                    value={calculadora.valor_inicial}
                    onChange={(e) => setCalculadora({...calculadora, valor_inicial: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="aportes">Aportes Mensais (R$)</Label>
                  <Input
                    id="aportes"
                    type="number"
                    step="0.01"
                    value={calculadora.aportes_mensais}
                    onChange={(e) => setCalculadora({...calculadora, aportes_mensais: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="rentabilidade">Rentabilidade Anual (%)</Label>
                  <Input
                    id="rentabilidade"
                    type="number"
                    step="0.01"
                    value={calculadora.rentabilidade_anual}
                    onChange={(e) => setCalculadora({...calculadora, rentabilidade_anual: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="tempo">Tempo (anos)</Label>
                  <Input
                    id="tempo"
                    type="number"
                    value={calculadora.tempo_anos}
                    onChange={(e) => setCalculadora({...calculadora, tempo_anos: e.target.value})}
                  />
                </div>
                <Button onClick={calcularInvestimento} className="w-full bg-gradient-to-r from-blue-500 to-blue-600">
                  Calcular
                </Button>
                
                {resultadoCalculo && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-xl">
                    <h4 className="font-semibold text-blue-800 mb-2">Resultado:</h4>
                    <div className="space-y-1 text-sm">
                      <p><strong>Montante Final:</strong> R$ {resultadoCalculo.montante_final?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                      <p><strong>Total Aportado:</strong> R$ {resultadoCalculo.total_aportado?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                      <p><strong>Juros Ganhos:</strong> R$ {resultadoCalculo.juros_ganhos?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                      <p><strong>Rentabilidade:</strong> {resultadoCalculo.rentabilidade_total?.toFixed(2)}%</p>
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg">
                <Plus className="h-4 w-4 mr-2" />
                Novo Investimento
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white/95 backdrop-blur-md">
              <DialogHeader>
                <DialogTitle>Adicionar Investimento</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="tipo">Tipo</Label>
                    <Input
                      id="tipo"
                      placeholder="Ex: FII, Ação, CDB"
                      value={novoInvestimento.tipo}
                      onChange={(e) => setNovoInvestimento({...novoInvestimento, tipo: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="categoria">Categoria</Label>
                    <Select value={novoInvestimento.categoria} onValueChange={(value) => setNovoInvestimento({...novoInvestimento, categoria: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Renda Fixa">Renda Fixa</SelectItem>
                        <SelectItem value="Renda Variável">Renda Variável</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="nome">Nome do Investimento</Label>
                  <Input
                    id="nome"
                    placeholder="Ex: HGLG11, ITUB4"
                    value={novoInvestimento.nome}
                    onChange={(e) => setNovoInvestimento({...novoInvestimento, nome: e.target.value})}
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="valor">Valor Investido (R$)</Label>
                    <Input
                      id="valor"
                      type="number"
                      step="0.01"
                      value={novoInvestimento.valor}
                      onChange={(e) => setNovoInvestimento({...novoInvestimento, valor: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="rentabilidade">Rentabilidade (% ao mês)</Label>
                    <Input
                      id="rentabilidade"
                      type="number"
                      step="0.01"
                      value={novoInvestimento.rentabilidade}
                      onChange={(e) => setNovoInvestimento({...novoInvestimento, rentabilidade: e.target.value})}
                      required
                    />
                  </div>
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
                    'Adicionar Investimento'
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Patrimônio Total"
          value={`R$ ${totalInvestido.toLocaleString('pt-BR')}`}
          icon={DollarSign}
          color="from-emerald-500 to-emerald-600"
        />
        <StatCard
          title="Renda Fixa"
          value={`R$ ${rendaFixa.toLocaleString('pt-BR')}`}
          icon={BarChart3}
          color="from-blue-500 to-blue-600"
          subtitle={`${totalInvestido > 0 ? ((rendaFixa/totalInvestido)*100).toFixed(1) : 0}% da carteira`}
        />
        <StatCard
          title="Renda Variável"
          value={`R$ ${rendaVariavel.toLocaleString('pt-BR')}`}
          icon={TrendingUp}
          color="from-orange-500 to-orange-600"
          subtitle={`${totalInvestido > 0 ? ((rendaVariavel/totalInvestido)*100).toFixed(1) : 0}% da carteira`}
        />
        <StatCard
          title="Rentabilidade Média"
          value={`${rentabilidadeMedia.toFixed(2)}%`}
          icon={PieChart}
          color="from-purple-500 to-purple-600"
          subtitle="ao mês"
        />
      </div>

      {/* Asset Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Distribuição da Carteira</h3>
          {totalInvestido > 0 ? (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Renda Fixa</span>
                  <span>{((rendaFixa/totalInvestido)*100).toFixed(1)}%</span>
                </div>
                <Progress value={(rendaFixa/totalInvestido)*100} className="h-3" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Renda Variável</span>
                  <span>{((rendaVariavel/totalInvestido)*100).toFixed(1)}%</span>
                </div>
                <Progress value={(rendaVariavel/totalInvestido)*100} className="h-3" />
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <PieChart className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Sem investimentos</p>
            </div>
          )}
        </Card>

        {/* Investments List */}
        <Card className="lg:col-span-2 p-6 bg-white/70 backdrop-blur-sm border-0 shadow-xl">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Meus Investimentos</h3>
          {investimentos.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-600 mb-2">Nenhum investimento cadastrado</h4>
              <p className="text-gray-500 mb-4">Comece adicionando seu primeiro investimento!</p>
              <Button 
                onClick={() => setDialogOpen(true)}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
              >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Primeiro Investimento
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {investimentos.map((inv) => (
                <div key={inv.id} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  {editingId === inv.id ? (
                    // Edit mode
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          placeholder="Tipo"
                          value={editingData.tipo}
                          onChange={(e) => setEditingData({...editingData, tipo: e.target.value})}
                        />
                        <Select value={editingData.categoria} onValueChange={(value) => setEditingData({...editingData, categoria: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Renda Fixa">Renda Fixa</SelectItem>
                            <SelectItem value="Renda Variável">Renda Variável</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Input
                        placeholder="Nome"
                        value={editingData.nome}
                        onChange={(e) => setEditingData({...editingData, nome: e.target.value})}
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="Valor (R$)"
                          value={editingData.valor}
                          onChange={(e) => setEditingData({...editingData, valor: e.target.value})}
                        />
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="Rentabilidade (%)"
                          value={editingData.rentabilidade}
                          onChange={(e) => setEditingData({...editingData, rentabilidade: e.target.value})}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleSaveEdit(inv.id)}
                          className="bg-emerald-500 hover:bg-emerald-600"
                        >
                          <Save className="h-4 w-4 mr-1" />
                          Salvar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleCancelEdit}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    // View mode
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="text-xs">
                            {inv.tipo}
                          </Badge>
                          <span className="font-semibold text-gray-900">{inv.nome}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{inv.categoria}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-bold text-gray-900">R$ {inv.valor.toLocaleString('pt-BR')}</p>
                          <p className={`text-sm font-medium ${inv.rentabilidade > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                            {inv.rentabilidade > 0 ? '+' : ''}{inv.rentabilidade.toFixed(2)}%
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 hover:bg-blue-100"
                            onClick={() => handleEdit(inv)}
                          >
                            <Edit className="h-4 w-4 text-blue-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 hover:bg-red-100"
                            onClick={() => handleDelete(inv.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Investimentos;