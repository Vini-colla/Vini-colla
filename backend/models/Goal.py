from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime
from bson import ObjectId

class Goal(BaseModel):
    id: Optional[str] = None
    nome: str
    valor_meta: float
    valor_atual: float = 0.0
    prazo: datetime
    status: Literal["em_andamento", "concluida"] = "em_andamento"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

class GoalCreate(BaseModel):
    nome: str
    valor_meta: float
    valor_atual: float = 0.0
    prazo: datetime

class GoalUpdate(BaseModel):
    nome: Optional[str] = None
    valor_meta: Optional[float] = None
    valor_atual: Optional[float] = None
    prazo: Optional[datetime] = None
    status: Optional[Literal["em_andamento", "concluida"]] = None