from fastapi import HTTPException
import logging
from typing import Dict, List

from services.AIService import AIService
from models.AIModels import AIQuestionRequest, AIQuestionResponse, StrategySimulationRequest, StrategySimulationResponse
from controllers.DashboardController import DashboardController

logger = logging.getLogger(__name__)

class AIController:
    def __init__(self, db):
        self.db = db
        self.ai_service = AIService()
        self.dashboard_controller = DashboardController(db)
    
    async def responder_pergunta(self, pergunta_data: AIQuestionRequest) -> AIQuestionResponse:
        """Responder pergunta usando IA"""
        try:
            # Buscar dados do usuário para contextualizar
            dados_usuario = await self._obter_dados_usuario()
            
            # Gerar resposta com IA
            resposta = await self.ai_service.gerar_resposta_personalizada(
                pergunta_data.pergunta,
                dados_usuario
            )
            
            return AIQuestionResponse(**resposta)
            
        except Exception as e:
            logger.error(f"Erro ao responder pergunta: {e}")
            raise HTTPException(status_code=500, detail="Erro ao processar pergunta")
    
    async def gerar_dicas_personalizadas(self) -> List[Dict]:
        """Gerar dicas personalizadas com IA"""
        try:
            # Buscar dados do usuário
            dados_usuario = await self._obter_dados_usuario()
            
            # Gerar dicas com IA
            dicas = await self.ai_service.gerar_dicas_personalizadas(dados_usuario)
            
            return dicas
            
        except Exception as e:
            logger.error(f"Erro ao gerar dicas: {e}")
            raise HTTPException(status_code=500, detail="Erro ao gerar dicas")
    
    async def analisar_perfil(self) -> Dict:
        """Analisar perfil do investidor"""
        try:
            # Buscar dados do usuário
            dados_usuario = await self._obter_dados_usuario()
            
            # Análise com IA
            analise = await self.ai_service.analisar_perfil_investidor(dados_usuario)
            
            return analise
            
        except Exception as e:
            logger.error(f"Erro ao analisar perfil: {e}")
            raise HTTPException(status_code=500, detail="Erro ao analisar perfil")
    
    async def simular_estrategia(self, simulacao_data: StrategySimulationRequest) -> StrategySimulationResponse:
        """Simular estratégia de investimento"""
        try:
            estrategias = {
                "dividendos": {
                    "nome": "Dividendos de Ações",
                    "rentabilidade_anual": 6.5,
                    "risco": "médio"
                },
                "fiis": {
                    "nome": "Fundos Imobiliários",
                    "rentabilidade_anual": 8.2,
                    "risco": "médio"
                },
                "curso_online": {
                    "nome": "Curso Online",
                    "rentabilidade_anual": 15.0,
                    "risco": "alto"
                },
                "blog": {
                    "nome": "Blog Monetizado",
                    "rentabilidade_anual": 12.0,
                    "risco": "alto"
                }
            }
            
            estrategia = estrategias.get(simulacao_data.tipo_estrategia, estrategias["dividendos"])
            
            # Cálculo de projeção
            rentabilidade_anual = estrategia["rentabilidade_anual"] / 100
            valor_final = simulacao_data.valor_investir * ((1 + rentabilidade_anual) ** simulacao_data.tempo_anos)
            lucro = valor_final - simulacao_data.valor_investir
            renda_mensal = valor_final * (rentabilidade_anual / 12)
            
            return StrategySimulationResponse(
                estrategia=estrategia["nome"],
                valor_inicial=simulacao_data.valor_investir,
                valor_final=round(valor_final, 2),
                lucro=round(lucro, 2),
                renda_mensal_estimada=round(renda_mensal, 2),
                risco=estrategia["risco"]
            )
            
        except Exception as e:
            logger.error(f"Erro ao simular estratégia: {e}")
            raise HTTPException(status_code=500, detail="Erro ao simular estratégia")
    
    async def obter_dicas_rapidas(self) -> List[Dict]:
        """Obter dicas rápidas pré-definidas"""
        try:
            dicas_rapidas = [
                {
                    "titulo": "Como diversificar minha carteira de investimentos?",
                    "categoria": "investimentos"
                },
                {
                    "titulo": "Qual é a melhor estratégia para minha idade?",
                    "categoria": "planejamento"
                },
                {
                    "titulo": "Como aumentar minha reserva de emergência?",
                    "categoria": "planejamento"
                },
                {
                    "titulo": "Quais investimentos têm melhor custo-benefício?",
                    "categoria": "investimentos"
                },
                {
                    "titulo": "Como criar múltiplas fontes de renda?",
                    "categoria": "renda_extra"
                }
            ]
            
            return dicas_rapidas
            
        except Exception as e:
            logger.error(f"Erro ao buscar dicas rápidas: {e}")
            raise HTTPException(status_code=500, detail="Erro ao buscar dicas rápidas")
    
    async def _obter_dados_usuario(self) -> Dict:
        """Obter dados do usuário para contextualizar IA"""
        try:
            dashboard_data = await self.dashboard_controller.get_dashboard_data()
            
            # Estruturar dados para a IA
            dados_usuario = {
                "patrimonio": dashboard_data.get("patrimonio_total", 0),
                "receita_mensal": dashboard_data.get("receita_mensal", 0),
                "gastos_mensais": dashboard_data.get("gasto_mensal", 0),
                "saldo_mensal": dashboard_data.get("saldo_mensal", 0),
                "objetivo_independencia": dashboard_data.get("objetivo_independencia", 2500000),
                "progresso_independencia": dashboard_data.get("progresso_independencia", 0),
                "idade": 32,  # Dados mock do perfil
                "investimentos": []
            }
            
            # Adicionar detalhes dos investimentos
            investimentos_data = dashboard_data.get("investimentos", {})
            if investimentos_data:
                dados_usuario["investimentos"] = [
                    {
                        "categoria": "Renda Fixa",
                        "valor": investimentos_data.get("renda_fixa", 0)
                    },
                    {
                        "categoria": "Renda Variável", 
                        "valor": investimentos_data.get("renda_variavel", 0)
                    }
                ]
            
            return dados_usuario
            
        except Exception as e:
            logger.warning(f"Erro ao obter dados do usuário: {e}")
            # Retornar dados básicos em caso de erro
            return {
                "patrimonio": 188000,
                "receita_mensal": 10040,
                "gastos_mensais": 5380,
                "saldo_mensal": 4660,
                "objetivo_independencia": 2500000,
                "idade": 32
            }