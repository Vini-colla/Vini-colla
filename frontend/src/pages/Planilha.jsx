import React, { useState, useEffect } from 'react';
import { transactionsAPI } from '../services/api';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { useToast } from '../hooks/use-toast';
import { Plus, Edit, Trash2, TrendingUp, TrendingDown, DollarSign, Loader2, AlertCircle } from 'lucide-react';

const Planilha = () => {
  const [transacoes, setTransacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [novaTransacao, setNovaTransacao] = useState({
    data: '',
    tipo: 'receita',
    categoria: '',
    valor: '',
    descricao: ''
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const categorias = {
    receita: ['Salário', 'Freelance', 'Dividendos', 'Aluguel', 'Outros'],
    gasto: ['Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Outros']
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const response = await transactionsAPI.getAll();
      setTransacoes(response.data);
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as transações",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valor = parseFloat(novaTransacao.valor);
    if (isNaN(valor) || valor <= 0) {
      toast({ title: "Erro", description: "Insira um valor válido", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      
      const transactionData = {
        data: new Date(novaTransacao.data).toISOString(),
        tipo: novaTransacao.tipo,
        categoria: novaTransacao.categoria,
        valor: novaTransacao.tipo === 'gasto' ? -Math.abs(valor) : valor,
        descricao: novaTransacao.descricao
      };

      await transactionsAPI.create(transactionData);
      
      // Reload transactions
      await loadTransactions();
      
      // Reset form
      setNovaTransacao({ data: '', tipo: 'receita', categoria: '', valor: '', descricao: '' });
      setDialogOpen(false);
      
      toast({ title: "Sucesso", description: "Transação adicionada com sucesso!" });
    } catch (error) {
      console.error('Erro ao criar transação:', error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar a transação",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await transactionsAPI.delete(id);
      await loadTransactions();
      toast({ title: "Sucesso", description: "Transação removida com sucesso!" });
    } catch (error) {
      console.error('Erro ao deletar transação:', error);
      toast({
        title: "Erro",
        description: "Não foi possível remover a transação",
        variant: "destructive"
      });
    }
  };

  // Calculate totals
  const totalReceitas = transacoes.filter(t => t.valor > 0).reduce((acc, t) => acc + t.valor, 0);
  const totalGastos = transacoes.filter(t => t.valor < 0).reduce((acc, t) => acc + Math.abs(t.valor), 0);
  const saldo = totalReceitas - totalGastos;

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <Card className="p-6 bg-white/70 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${trend > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {trend > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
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
          <span className="text-lg text-gray-600">Carregando transações...</span>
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
            Planilha Financeira
          </h1>
          <p className="text-gray-600 mt-1">Controle suas receitas e gastos</p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg">
              <Plus className="h-4 w-4 mr-2" />
              Nova Transação
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white/95 backdrop-blur-md">
            <DialogHeader>
              <DialogTitle>Adicionar Transação</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="data">Data</Label>
                  <Input
                    id="data"
                    type="date"
                    value={novaTransacao.data}
                    onChange={(e) => setNovaTransacao({...novaTransacao, data: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="tipo">Tipo</Label>
                  <Select value={novaTransacao.tipo} onValueChange={(value) => setNovaTransacao({...novaTransacao, tipo: value, categoria: ''})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="receita">Receita</SelectItem>
                      <SelectItem value="gasto">Gasto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="categoria">Categoria</Label>
                <Select value={novaTransacao.categoria} onValueChange={(value) => setNovaTransacao({...novaTransacao, categoria: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categorias[novaTransacao.tipo].map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="valor">Valor (R$)</Label>
                <Input
                  id="valor"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={novaTransacao.valor}
                  onChange={(e) => setNovaTransacao({...novaTransacao, valor: e.target.value})}
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="descricao">Descrição</Label>
                <Input
                  id="descricao"
                  placeholder="Descrição da transação"
                  value={novaTransacao.descricao}
                  onChange={(e) => setNovaTransacao({...novaTransacao, descricao: e.target.value})}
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
                  'Adicionar Transação'
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Receitas"
          value={`R$ ${totalReceitas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={TrendingUp}
          color="from-emerald-500 to-emerald-600"
        />
        <StatCard
          title="Total Gastos"
          value={`R$ ${totalGastos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={TrendingDown}
          color="from-red-500 to-red-600"
        />
        <StatCard
          title="Saldo Mensal"
          value={`R$ ${saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={DollarSign}
          color={saldo > 0 ? "from-teal-500 to-teal-600" : "from-orange-500 to-orange-600"}
        />
      </div>

      {/* Transactions Table */}
      <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl">
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Transações Recentes</h3>
          
          {transacoes.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-600 mb-2">Nenhuma transação encontrada</h4>
              <p className="text-gray-500 mb-4">Comece adicionando sua primeira transação!</p>
              <Button 
                onClick={() => setDialogOpen(true)}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
              >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Primeira Transação
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-2 font-semibold text-gray-700">Data</th>
                    <th className="text-left py-3 px-2 font-semibold text-gray-700">Tipo</th>
                    <th className="text-left py-3 px-2 font-semibold text-gray-700">Categoria</th>
                    <th className="text-left py-3 px-2 font-semibold text-gray-700">Descrição</th>
                    <th className="text-right py-3 px-2 font-semibold text-gray-700">Valor</th>
                    <th className="text-center py-3 px-2 font-semibold text-gray-700">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {transacoes.map((transacao) => (
                    <tr key={transacao.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-2 text-sm text-gray-600">
                        {new Date(transacao.data).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="py-3 px-2">
                        <Badge 
                          variant="outline" 
                          className={transacao.valor > 0 ? 'border-emerald-300 text-emerald-700' : 'border-red-300 text-red-700'}
                        >
                          {transacao.valor > 0 ? 'Receita' : 'Gasto'}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-sm text-gray-600">{transacao.categoria}</td>
                      <td className="py-3 px-2 text-sm text-gray-600">{transacao.descricao}</td>
                      <td className={`py-3 px-2 text-right font-semibold ${
                        transacao.valor > 0 ? 'text-emerald-600' : 'text-red-600'
                      }`}>
                        {transacao.valor > 0 ? '+' : ''}R$ {Math.abs(transacao.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <div className="flex justify-center gap-2">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-blue-100">
                            <Edit className="h-4 w-4 text-blue-600" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0 hover:bg-red-100"
                            onClick={() => handleDelete(transacao.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Planilha;