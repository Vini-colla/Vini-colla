from pydantic import BaseModel
from typing import List, Optional

class AIQuestionRequest(BaseModel):
    pergunta: str
    categoria: Optional[str] = "geral"

class AIQuestionResponse(BaseModel):
    titulo: str
    conteudo: str
    acoes: List[str]
    categoria: str

class DashboardData(BaseModel):
    patrimonio_total: float
    receita_mensal: float
    gasto_mensal: float
    saldo_mensal: float
    progresso_independencia: float
    metas_resumo: dict
    investimentos_resumo: dict

class StrategySimulationRequest(BaseModel):
    valor_investir: float
    tempo_anos: int
    tipo_estrategia: str

class StrategySimulationResponse(BaseModel):
    estrategia: str
    valor_inicial: float
    valor_final: float
    lucro: float
    renda_mensal_estimada: float
    risco: str