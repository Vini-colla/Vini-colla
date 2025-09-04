from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime
from bson import ObjectId

class Transaction(BaseModel):
    id: Optional[str] = None
    data: datetime
    tipo: Literal["receita", "gasto"]
    categoria: str
    valor: float
    descricao: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }
        
class TransactionCreate(BaseModel):
    data: datetime
    tipo: Literal["receita", "gasto"]
    categoria: str
    valor: float
    descricao: str
    
class TransactionUpdate(BaseModel):
    data: Optional[datetime] = None
    tipo: Optional[Literal["receita", "gasto"]] = None
    categoria: Optional[str] = None
    valor: Optional[float] = None
    descricao: Optional[str] = None