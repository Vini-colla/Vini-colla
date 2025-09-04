from fastapi import HTTPException
import logging
from typing import Dict, Any

from controllers.TransactionController import TransactionController
from controllers.InvestmentController import InvestmentController
from controllers.GoalController import GoalController

logger = logging.getLogger(__name__)

class DashboardController:
    def __init__(self, db):
        self.db = db
        self.transaction_controller = TransactionController(db)
        self.investment_controller = InvestmentController(db)
        self.goal_controller = GoalController(db)
    
    async def get_dashboard_data(self) -> Dict[str, Any]:
        """Obter todos os dados consolidados do dashboard"""
        try:
            # Buscar dados de cada controller
            transactions_summary = await self.transaction_controller.get_transaction_summary()
            investments_summary = await self.investment_controller.get_investment_summary()
            goals_summary = await self.goal_controller.get_goals_summary()
            
            # Meta de independência financeira (exemplo: R$ 2.5M)
            objetivo_independencia = 2500000
            patrimonio_total = investments_summary.get('patrimonio_total', 0)
            progresso_independencia = (patrimonio_total / objetivo_independencia * 100) if objetivo_independencia > 0 else 0
            
            # Consolidar dados
            dashboard_data = {
                # Métricas principais
                "patrimonio_total": patrimonio_total,
                "receita_mensal": transactions_summary.get('receitas', 0),
                "gasto_mensal": transactions_summary.get('gastos', 0),
                "saldo_mensal": transactions_summary.get('saldo', 0),
                
                # Progresso para independência
                "objetivo_independencia": objetivo_independencia,
                "progresso_independencia": round(progresso_independencia, 1),
                "tempo_estimado_anos": self._calcular_tempo_independencia(
                    patrimonio_total, 
                    transactions_summary.get('saldo', 0),
                    objetivo_independencia
                ),
                
                # Distribuição de investimentos
                "investimentos": {
                    "patrimonio_total": patrimonio_total,
                    "renda_fixa": investments_summary.get('renda_fixa', 0),
                    "renda_variavel": investments_summary.get('renda_variavel', 0),
                    "rentabilidade_media": investments_summary.get('rentabilidade_media', 0),
                    "distribuicao": investments_summary.get('distribuicao', [])
                },
                
                # Resumo de metas
                "metas": {
                    "total_metas": goals_summary.get('total_metas', 0),
                    "metas_concluidas": goals_summary.get('metas_concluidas', 0),
                    "metas_andamento": goals_summary.get('metas_andamento', 0),
                    "progresso_geral": goals_summary.get('progresso_geral', 0),
                    "valor_total_metas": goals_summary.get('valor_total_metas', 0),
                    "valor_total_atual": goals_summary.get('valor_total_atual', 0)
                },
                
                # Transações
                "transacoes": {
                    "receitas": transactions_summary.get('receitas', 0),
                    "gastos": transactions_summary.get('gastos', 0),
                    "saldo": transactions_summary.get('saldo', 0)
                }
            }
            
            return dashboard_data
            
        except Exception as e:
            logger.error(f"Erro ao buscar dados do dashboard: {e}")
            raise HTTPException(status_code=500, detail="Erro ao buscar dados do dashboard")
    
    async def get_analytics_data(self) -> Dict[str, Any]:
        """Dados analíticos para gráficos"""
        try:
            # Simulação de evolução patrimonial (em produção viria do histórico)
            evolucao_patrimonio = await self._gerar_evolucao_patrimonio()
            
            investments_summary = await self.investment_controller.get_investment_summary()
            
            analytics = {
                "evolucao_patrimonio": evolucao_patrimonio,
                "distribuicao_investimentos": investments_summary.get('distribuicao', []),
                "rentabilidade_por_categoria": await self._calcular_rentabilidade_categoria()
            }
            
            return analytics
            
        except Exception as e:
            logger.error(f"Erro ao buscar dados analíticos: {e}")
            raise HTTPException(status_code=500, detail="Erro ao buscar analytics")
    
    def _calcular_tempo_independencia(self, patrimonio_atual: float, aporte_mensal: float, objetivo: float) -> int:
        """Calcular tempo estimado para independência financeira"""
        try:
            if aporte_mensal <= 0 or objetivo <= patrimonio_atual:
                return 0
            
            # Simulação simples considerando 6% a.a.
            taxa_mensal = 0.06 / 12
            valor_restante = objetivo - patrimonio_atual
            
            if taxa_mensal > 0:
                # Fórmula de anuidade
                meses = -(1/12) * (valor_restante * taxa_mensal / aporte_mensal - 1) / taxa_mensal
                anos = max(1, round(meses / 12))
            else:
                anos = max(1, round(valor_restante / (aporte_mensal * 12)))
            
            return min(anos, 50)  # Máximo 50 anos
            
        except:
            return 20  # Fallback
    
    async def _gerar_evolucao_patrimonio(self) -> list:
        """Gerar dados de evolução patrimonial (mock para demonstração)"""
        # Em produção, isso viria de um histórico real no banco
        meses = [
            "Jan 2024", "Fev 2024", "Mar 2024", "Abr 2024", "Mai 2024", 
            "Jun 2024", "Jul 2024", "Ago 2024", "Set 2024", "Out 2024", 
            "Nov 2024", "Dez 2024"
        ]
        
        # Buscar patrimônio atual
        investments_summary = await self.investment_controller.get_investment_summary()
        patrimonio_atual = investments_summary.get('patrimonio_total', 188000)
        
        # Simular evolução (crescimento gradual)
        evolucao = []
        for i, mes in enumerate(meses):
            # Crescimento simulado
            fator = 0.92 + (i * 0.02)  # De 92% a 114% do valor atual
            valor = int(patrimonio_atual * fator)
            evolucao.append({"mes": mes, "valor": valor})
        
        return evolucao
    
    async def _calcular_rentabilidade_categoria(self) -> list:
        """Calcular rentabilidade por categoria"""
        try:
            pipeline = [
                {
                    "$group": {
                        "_id": "$categoria",
                        "rentabilidade_media": {"$avg": "$rentabilidade"},
                        "valor_total": {"$sum": "$valor"}
                    }
                }
            ]
            
            result = []
            async for doc in self.investment_controller.collection.aggregate(pipeline):
                result.append({
                    "categoria": doc["_id"],
                    "rentabilidade": round(doc["rentabilidade_media"], 2),
                    "valor": doc["valor_total"]
                })
            
            return result
            
        except Exception as e:
            logger.warning(f"Erro ao calcular rentabilidade por categoria: {e}")
            return [
                {"categoria": "Renda Fixa", "rentabilidade": 0.85, "valor": 150000},
                {"categoria": "Renda Variável", "rentabilidade": 1.35, "valor": 38000}
            ]