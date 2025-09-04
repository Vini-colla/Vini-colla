from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime
from bson import ObjectId

class Investment(BaseModel):
    id: Optional[str] = None
    tipo: str  # 'FII', 'Ação', 'CDB', etc.
    nome: str
    valor: float
    rentabilidade: float  # Percentual mensal
    categoria: Literal["Renda Fixa", "Renda Variável"]
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

class InvestmentCreate(BaseModel):
    tipo: str
    nome: str
    valor: float
    rentabilidade: float
    categoria: Literal["Renda Fixa", "Renda Variável"]

class InvestmentUpdate(BaseModel):
    tipo: Optional[str] = None
    nome: Optional[str] = None
    valor: Optional[float] = None
    rentabilidade: Optional[float] = None
    categoria: Optional[Literal["Renda Fixa", "Renda Variável"]] = None

class InvestmentCalculatorRequest(BaseModel):
    valor_inicial: float
    aportes_mensais: float
    rentabilidade_anual: float
    tempo_anos: int

class InvestmentCalculatorResponse(BaseModel):
    montante_final: float
    total_aportado: float
    juros_ganhos: float
    rentabilidade_total: float