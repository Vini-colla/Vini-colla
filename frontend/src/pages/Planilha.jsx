import React, { useState } from 'react';
import { mockData } from '../mock';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { useToast } from '../hooks/use-toast';
import { Plus, Edit, Trash2, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

const Planilha = () => {
  const [transacoes, setTransacoes] = useState(mockData.transacoes);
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

  const totalReceitas = transacoes.filter(t => t.tipo === 'receita').reduce((acc, t) => acc + t.valor, 0);
  const totalGastos = transacoes.filter(t => t.tipo === 'gasto').reduce((acc, t) => acc + Math.abs(t.valor), 0);
  const saldo = totalReceitas - totalGastos;

  const handleSubmit = (e) => {
    e.preventDefault();
    const valor = parseFloat(novaTransacao.valor);
    if (isNaN(valor) || valor <= 0) {
      toast({ title: "Erro", description: "Insira um valor válido", variant: "destructive" });
      return;
    }

    const transacao = {
      id: Date.now(),
      ...novaTransacao,
      valor: novaTransacao.tipo === 'gasto' ? -Math.abs(valor) : valor
    };

    setTransacoes([transacao, ...transacoes]);
    setNovaTransacao({ data: '', tipo: 'receita', categoria: '', valor: '', descricao: '' });
    setDialogOpen(false);
    toast({ title: "Sucesso", description: "Transação adicionada com sucesso!" });
  };

  const handleDelete = (id) => {
    setTransacoes(transacoes.filter(t => t.id !== id));
    toast({ title: "Sucesso", description: "Transação removida com sucesso!" });
  };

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
              
              <Button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
                Adicionar Transação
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
          trend={5.2}
        />
        <StatCard
          title="Total Gastos"
          value={`R$ ${totalGastos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={TrendingDown}
          color="from-red-500 to-red-600"
          trend={-2.1}
        />
        <StatCard
          title="Saldo Mensal"
          value={`R$ ${saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={DollarSign}
          color={saldo > 0 ? "from-teal-500 to-teal-600" : "from-orange-500 to-orange-600"}
          trend={saldo > 0 ? 3.1 : -1.5}
        />
      </div>

      {/* Transactions Table */}
      <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl">
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Transações Recentes</h3>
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
                        className={transacao.tipo === 'receita' ? 'border-emerald-300 text-emerald-700' : 'border-red-300 text-red-700'}
                      >
                        {transacao.tipo === 'receita' ? 'Receita' : 'Gasto'}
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
        </div>
      </Card>
    </div>
  );
};

export default Planilha;