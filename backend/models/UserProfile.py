from pydantic import BaseModel, Field
from typing import Optional, List, Literal
from datetime import datetime
from bson import ObjectId

class UserProfile(BaseModel):
    id: Optional[str] = None
    # Dados pessoais
    nome: str
    idade: int
    profissao: str
    renda_atual: float
    
    # Perfil de investidor
    tipo_investidor: Literal["conservador", "moderado", "arrojado"]
    nivel_conhecimento: Literal["iniciante", "intermediario", "avancado"]
    
    # Objetivos e sonhos
    sonhos: List[str] = []  # Lista de sonhos/objetivos
    valor_sonho_principal: Optional[float] = None
    prazo_sonho_principal: Optional[str] = None  # em anos
    
    # Situação financeira atual
    gastos_fixos_mensais: float
    reserva_emergencia: Optional[float] = 0
    dividas: Optional[float] = 0
    
    # Rendas extras e habilidades
    habilidades: List[str] = []
    experiencias_renda_extra: List[str] = []
    tempo_disponivel: Literal["pouco", "medio", "muito"]  # horas por semana para renda extra
    areas_interesse: List[str] = []  # áreas de interesse para renda extra
    
    # Configurações
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

class UserProfileCreate(BaseModel):
    nome: str
    idade: int
    profissao: str
    renda_atual: float
    tipo_investidor: Literal["conservador", "moderado", "arrojado"]
    nivel_conhecimento: Literal["iniciante", "intermediario", "avancado"]
    sonhos: List[str] = []
    valor_sonho_principal: Optional[float] = None
    prazo_sonho_principal: Optional[str] = None
    gastos_fixos_mensais: float
    reserva_emergencia: Optional[float] = 0
    dividas: Optional[float] = 0
    habilidades: List[str] = []
    experiencias_renda_extra: List[str] = []
    tempo_disponivel: Literal["pouco", "medio", "muito"]
    areas_interesse: List[str] = []

class UserProfileUpdate(BaseModel):
    nome: Optional[str] = None
    idade: Optional[int] = None
    profissao: Optional[str] = None
    renda_atual: Optional[float] = None
    tipo_investidor: Optional[Literal["conservador", "moderado", "arrojado"]] = None
    nivel_conhecimento: Optional[Literal["iniciante", "intermediario", "avancado"]] = None
    sonhos: Optional[List[str]] = None
    valor_sonho_principal: Optional[float] = None
    prazo_sonho_principal: Optional[str] = None
    gastos_fixos_mensais: Optional[float] = None
    reserva_emergencia: Optional[float] = None
    dividas: Optional[float] = None
    habilidades: Optional[List[str]] = None
    experiencias_renda_extra: Optional[List[str]] = None
    tempo_disponivel: Optional[Literal["pouco", "medio", "muito"]] = None
    areas_interesse: Optional[List[str]] = None