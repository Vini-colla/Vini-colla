from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from datetime import datetime
from typing import List, Optional

# Import models
from models.Transaction import Transaction, TransactionCreate, TransactionUpdate
from models.Investment import Investment, InvestmentCreate, InvestmentUpdate, InvestmentCalculatorRequest
from models.Goal import Goal, GoalCreate, GoalUpdate
from models.AIModels import AIQuestionRequest, StrategySimulationRequest
from models.UserProfile import UserProfile, UserProfileCreate, UserProfileUpdate

# Import controllers
from controllers.TransactionController import TransactionController
from controllers.InvestmentController import InvestmentController
from controllers.GoalController import GoalController
from controllers.DashboardController import DashboardController
from controllers.AIController import AIController
from controllers.UserProfileController import UserProfileController

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="FinanceIA API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Initialize controllers
transaction_controller = TransactionController(db)
investment_controller = InvestmentController(db)
goal_controller = GoalController(db)
dashboard_controller = DashboardController(db)
ai_controller = AIController(db)
profile_controller = UserProfileController(db)

# ===============================
# DASHBOARD ROUTES
# ===============================

@api_router.get("/dashboard")
async def get_dashboard():
    """Obter dados consolidados do dashboard"""
    return await dashboard_controller.get_dashboard_data()

@api_router.get("/analytics")
async def get_analytics():
    """Obter dados analíticos"""
    return await dashboard_controller.get_analytics_data()

# ===============================
# TRANSACTION ROUTES
# ===============================

@api_router.post("/transacoes", response_model=Transaction)
async def create_transaction(transaction: TransactionCreate):
    """Criar nova transação"""
    return await transaction_controller.create_transaction(transaction)

@api_router.get("/transacoes", response_model=List[Transaction])
async def get_transactions(
    tipo: Optional[str] = None,
    categoria: Optional[str] = None,
    limit: int = 100
):
    """Listar transações com filtros"""
    return await transaction_controller.get_transactions(tipo, categoria, limit)

@api_router.get("/transacoes/{transaction_id}", response_model=Transaction)
async def get_transaction(transaction_id: str):
    """Buscar transação por ID"""
    return await transaction_controller.get_transaction(transaction_id)

@api_router.put("/transacoes/{transaction_id}", response_model=Transaction)
async def update_transaction(transaction_id: str, update_data: TransactionUpdate):
    """Atualizar transação"""
    return await transaction_controller.update_transaction(transaction_id, update_data)

@api_router.delete("/transacoes/{transaction_id}")
async def delete_transaction(transaction_id: str):
    """Deletar transação"""
    return await transaction_controller.delete_transaction(transaction_id)

@api_router.get("/transacoes/resumo/dashboard")
async def get_transaction_summary():
    """Resumo de transações"""
    return await transaction_controller.get_transaction_summary()

# ===============================
# INVESTMENT ROUTES
# ===============================

@api_router.post("/investimentos", response_model=Investment)
async def create_investment(investment: InvestmentCreate):
    """Criar novo investimento"""
    return await investment_controller.create_investment(investment)

@api_router.get("/investimentos", response_model=List[Investment])
async def get_investments():
    """Listar investimentos"""
    return await investment_controller.get_investments()

@api_router.get("/investimentos/{investment_id}", response_model=Investment)
async def get_investment(investment_id: str):
    """Buscar investimento por ID"""
    return await investment_controller.get_investment(investment_id)

@api_router.put("/investimentos/{investment_id}", response_model=Investment)
async def update_investment(investment_id: str, update_data: InvestmentUpdate):
    """Atualizar investimento"""
    return await investment_controller.update_investment(investment_id, update_data)

@api_router.delete("/investimentos/{investment_id}")
async def delete_investment(investment_id: str):
    """Deletar investimento"""
    return await investment_controller.delete_investment(investment_id)

@api_router.post("/investimentos/calculadora")
async def calculate_investment(calc_data: InvestmentCalculatorRequest):
    """Calculadora de investimentos"""
    return await investment_controller.calculate_investment(calc_data)

@api_router.get("/investimentos/resumo/dashboard")
async def get_investment_summary():
    """Resumo de investimentos"""
    return await investment_controller.get_investment_summary()

# ===============================
# GOAL ROUTES
# ===============================

@api_router.post("/metas", response_model=Goal)
async def create_goal(goal: GoalCreate):
    """Criar nova meta"""
    return await goal_controller.create_goal(goal)

@api_router.get("/metas", response_model=List[Goal])
async def get_goals():
    """Listar metas"""
    return await goal_controller.get_goals()

@api_router.get("/metas/{goal_id}", response_model=Goal)
async def get_goal(goal_id: str):
    """Buscar meta por ID"""
    return await goal_controller.get_goal(goal_id)

@api_router.put("/metas/{goal_id}", response_model=Goal)
async def update_goal(goal_id: str, update_data: GoalUpdate):
    """Atualizar meta"""
    return await goal_controller.update_goal(goal_id, update_data)

@api_router.delete("/metas/{goal_id}")
async def delete_goal(goal_id: str):
    """Deletar meta"""
    return await goal_controller.delete_goal(goal_id)

@api_router.get("/metas/resumo/dashboard")
async def get_goals_summary():
    """Resumo de metas"""
    return await goal_controller.get_goals_summary()

# ===============================
# AI ROUTES
# ===============================

@api_router.post("/dicas/pergunta")
async def responder_pergunta(pergunta_data: AIQuestionRequest):
    """Responder pergunta com IA"""
    return await ai_controller.responder_pergunta(pergunta_data)

@api_router.get("/dicas/personalizadas")
async def gerar_dicas():
    """Gerar dicas personalizadas"""
    return await ai_controller.gerar_dicas_personalizadas()

@api_router.get("/dicas/rapidas")
async def obter_dicas_rapidas():
    """Obter dicas rápidas"""
    return await ai_controller.obter_dicas_rapidas()

@api_router.get("/perfil/analise")
async def analisar_perfil():
    """Analisar perfil do investidor"""
    return await ai_controller.analisar_perfil()

@api_router.post("/estrategias/simular")
async def simular_estrategia(simulacao_data: StrategySimulationRequest):
    """Simular estratégia de investimento"""
    return await ai_controller.simular_estrategia(simulacao_data)

# ===============================
# PROFILE ROUTES
# ===============================

@api_router.post("/perfil", response_model=UserProfile)
async def create_profile(profile: UserProfileCreate):
    """Criar perfil do usuário"""
    return await profile_controller.create_profile(profile)

@api_router.get("/perfil")
async def get_profile():
    """Buscar perfil do usuário"""
    profile = await profile_controller.get_profile()
    if not profile:
        raise HTTPException(status_code=404, detail="Perfil não encontrado")
    return profile

@api_router.put("/perfil", response_model=UserProfile)
async def update_profile(update_data: UserProfileUpdate):
    """Atualizar perfil do usuário"""
    return await profile_controller.update_profile(update_data)

@api_router.delete("/perfil")
async def delete_profile():
    """Deletar perfil do usuário"""
    return await profile_controller.delete_profile()

@api_router.get("/perfil/resumo")
async def get_profile_summary():
    """Resumo do perfil"""
    return await profile_controller.get_profile_summary()

@api_router.get("/perfil/recomendacoes")
async def get_investment_recommendations():
    """Recomendações de investimento baseadas no perfil"""
    return await profile_controller.get_investment_recommendations()

@api_router.get("/perfil/oportunidades")
async def get_income_opportunities():
    """Oportunidades de renda extra baseadas no perfil"""
    return await profile_controller.get_income_opportunities()

# ===============================
# LEGACY ROUTES (for compatibility)
# ===============================

@api_router.get("/")
async def root():
    """Root endpoint"""
    return {"message": "FinanceIA API - Sistema de Planilha Financeira Inteligente"}

@api_router.get("/health")
async def health_check():
    """Health check"""
    return {
        "status": "ok",
        "timestamp": datetime.utcnow().isoformat(),
        "database": "connected" if client else "disconnected"
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_db_client():
    """Initialize database on startup"""
    logger.info("Conectando ao MongoDB...")
    try:
        # Test the connection
        await client.admin.command('ping')
        logger.info("Conexão com MongoDB estabelecida com sucesso")
    except Exception as e:
        logger.error(f"Erro ao conectar com MongoDB: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    """Close database connection on shutdown"""
    logger.info("Fechando conexão com MongoDB...")
    client.close()
