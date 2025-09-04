from fastapi import HTTPException
from typing import Optional
from datetime import datetime
from bson import ObjectId
import logging

from models.UserProfile import UserProfile, UserProfileCreate, UserProfileUpdate

logger = logging.getLogger(__name__)

class UserProfileController:
    def __init__(self, db):
        self.db = db
        self.collection = db.user_profiles
    
    async def create_profile(self, profile_data: UserProfileCreate) -> UserProfile:
        """Criar perfil do usuário"""
        try:
            # Verificar se já existe um perfil (assumindo um usuário por enquanto)
            existing_profile = await self.collection.find_one({})
            if existing_profile:
                raise HTTPException(status_code=400, detail="Perfil já existe. Use a função de atualização.")
            
            profile_dict = profile_data.dict()
            profile_dict['created_at'] = datetime.utcnow()
            profile_dict['updated_at'] = datetime.utcnow()
            
            result = await self.collection.insert_one(profile_dict)
            profile_dict['id'] = str(result.inserted_id)
            
            return UserProfile(**profile_dict)
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Erro ao criar perfil: {e}")
            raise HTTPException(status_code=500, detail="Erro ao criar perfil")
    
    async def get_profile(self) -> Optional[UserProfile]:
        """Buscar perfil do usuário"""
        try:
            doc = await self.collection.find_one({})
            if not doc:
                return None
            
            doc['id'] = str(doc['_id'])
            del doc['_id']
            return UserProfile(**doc)
        except Exception as e:
            logger.error(f"Erro ao buscar perfil: {e}")
            raise HTTPException(status_code=500, detail="Erro ao buscar perfil")
    
    async def update_profile(self, update_data: UserProfileUpdate) -> UserProfile:
        """Atualizar perfil do usuário"""
        try:
            # Buscar perfil existente
            existing_profile = await self.collection.find_one({})
            if not existing_profile:
                raise HTTPException(status_code=404, detail="Perfil não encontrado")
            
            update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
            if not update_dict:
                raise HTTPException(status_code=400, detail="Nenhum dado para atualizar")
            
            update_dict['updated_at'] = datetime.utcnow()
            
            result = await self.collection.update_one(
                {"_id": existing_profile["_id"]},
                {"$set": update_dict}
            )
            
            if result.matched_count == 0:
                raise HTTPException(status_code=404, detail="Perfil não encontrado")
            
            return await self.get_profile()
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Erro ao atualizar perfil: {e}")
            raise HTTPException(status_code=500, detail="Erro ao atualizar perfil")
    
    async def delete_profile(self) -> dict:
        """Deletar perfil do usuário"""
        try:
            result = await self.collection.delete_many({})
            
            if result.deleted_count == 0:
                raise HTTPException(status_code=404, detail="Perfil não encontrado")
            
            return {"message": "Perfil deletado com sucesso"}
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Erro ao deletar perfil: {e}")
            raise HTTPException(status_code=500, detail="Erro ao deletar perfil")
    
    async def get_profile_summary(self) -> dict:
        """Resumo do perfil para dashboard"""
        try:
            profile = await self.get_profile()
            if not profile:
                return {
                    "has_profile": False,
                    "completion_percentage": 0
                }
            
            # Calcular percentual de completude do perfil
            total_fields = 13  # campos principais
            completed_fields = 0
            
            if profile.nome: completed_fields += 1
            if profile.idade: completed_fields += 1
            if profile.profissao: completed_fields += 1
            if profile.renda_atual: completed_fields += 1
            if profile.tipo_investidor: completed_fields += 1
            if profile.nivel_conhecimento: completed_fields += 1
            if profile.sonhos: completed_fields += 1
            if profile.gastos_fixos_mensais: completed_fields += 1
            if profile.reserva_emergencia is not None: completed_fields += 1
            if profile.habilidades: completed_fields += 1
            if profile.experiencias_renda_extra: completed_fields += 1
            if profile.tempo_disponivel: completed_fields += 1
            if profile.areas_interesse: completed_fields += 1
            
            completion_percentage = (completed_fields / total_fields) * 100
            
            # Calcular situação financeira
            saldo_mensal = profile.renda_atual - profile.gastos_fixos_mensais
            necessidade_emergencia = profile.gastos_fixos_mensais * 6  # 6 meses
            
            return {
                "has_profile": True,
                "completion_percentage": round(completion_percentage, 1),
                "nome": profile.nome,
                "profissao": profile.profissao,
                "tipo_investidor": profile.tipo_investidor,
                "nivel_conhecimento": profile.nivel_conhecimento,
                "saldo_mensal": saldo_mensal,
                "necessidade_emergencia": necessidade_emergencia,
                "possui_reserva_adequada": profile.reserva_emergencia >= necessidade_emergencia,
                "sonho_principal": profile.sonhos[0] if profile.sonhos else None,
                "areas_interesse": profile.areas_interesse[:3] if profile.areas_interesse else [],
                "tempo_disponivel": profile.tempo_disponivel
            }
        except Exception as e:
            logger.error(f"Erro ao buscar resumo do perfil: {e}")
            raise HTTPException(status_code=500, detail="Erro ao gerar resumo")
    
    async def get_investment_recommendations(self) -> dict:
        """Recomendações de investimento baseadas no perfil"""
        try:
            profile = await self.get_profile()
            if not profile:
                return {"recommendations": []}
            
            recommendations = []
            
            # Recomendações baseadas no tipo de investidor
            if profile.tipo_investidor == "conservador":
                recommendations.extend([
                    "Priorize renda fixa: CDB, LCI/LCA, Tesouro Direto",
                    "Mantenha 80% em renda fixa e 20% em renda variável",
                    "Considere fundos DI para liquidez"
                ])
            elif profile.tipo_investidor == "moderado":
                recommendations.extend([
                    "Equilibre: 60% renda fixa e 40% renda variável",
                    "Invista em FIIs para renda passiva",
                    "Considere ações de empresas sólidas"
                ])
            else:  # arrojado
                recommendations.extend([
                    "Pode ter até 70% em renda variável",
                    "Explore growth stocks e startups",
                    "Considere investimentos alternativos"
                ])
            
            # Recomendações baseadas no nível de conhecimento
            if profile.nivel_conhecimento == "iniciante":
                recommendations.append("Comece com produtos simples: CDB, Tesouro Direto, fundos")
            elif profile.nivel_conhecimento == "intermediario":
                recommendations.append("Diversifique com FIIs e ações de empresas conhecidas")
            else:  # avancado
                recommendations.append("Explore análise fundamentalista e opções")
            
            # Recomendações baseadas na situação financeira
            saldo_mensal = profile.renda_atual - profile.gastos_fixos_mensais
            if saldo_mensal > 0:
                recommendations.append(f"Você pode investir até R$ {saldo_mensal:,.2f} por mês")
            
            # Recomendações de reserva de emergência
            necessidade_emergencia = profile.gastos_fixos_mensais * 6
            if profile.reserva_emergencia < necessidade_emergencia:
                falta = necessidade_emergencia - profile.reserva_emergencia
                recommendations.insert(0, f"PRIORITÁRIO: Complete sua reserva de emergência (faltam R$ {falta:,.2f})")
            
            return {
                "recommendations": recommendations[:6],  # Top 6 recomendações
                "risk_profile": profile.tipo_investidor,
                "knowledge_level": profile.nivel_conhecimento,
                "monthly_capacity": max(0, saldo_mensal)
            }
        except Exception as e:
            logger.error(f"Erro ao gerar recomendações: {e}")
            return {"recommendations": []}
    
    async def get_income_opportunities(self) -> dict:
        """Oportunidades de renda extra baseadas no perfil"""
        try:
            profile = await self.get_profile()
            if not profile:
                return {"opportunities": []}
            
            opportunities = []
            
            # Baseado nas habilidades
            skill_opportunities = {
                "programacao": ["Freelancer desenvolvedor", "Criar SaaS", "Aulas de programação"],
                "design": ["Design freelancer", "Criar templates", "Curso de design"],
                "marketing": ["Consultoria marketing", "Gestão redes sociais", "Curso de marketing"],
                "vendas": ["Consultor comercial", "Afiliado digital", "E-commerce"],
                "idiomas": ["Aulas particulares", "Tradução", "Curso online"],
                "culinaria": ["Chef particular", "Delivery caseiro", "Curso de culinária"],
                "musica": ["Aulas de música", "Apresentações", "Curso online"],
                "fotografia": ["Fotógrafo eventos", "Stock photos", "Curso de fotografia"]
            }
            
            for skill in profile.habilidades:
                skill_lower = skill.lower()
                for key, ops in skill_opportunities.items():
                    if key in skill_lower or skill_lower in key:
                        opportunities.extend(ops)
            
            # Baseado nas áreas de interesse
            interest_opportunities = {
                "tecnologia": ["Blog de tech", "Canal YouTube tech", "Consultoria TI"],
                "financas": ["Consultoria financeira", "Blog de investimentos", "Curso de finanças"],
                "saude": ["Personal trainer", "Consultoria nutricional", "Blog de saúde"],
                "educacao": ["Aulas particulares", "Curso online", "Mentoria"],
                "arte": ["Vendas de arte", "Aulas de arte", "Design personalizado"],
                "esportes": ["Personal trainer", "Aulas esportivas", "Blog esportivo"]
            }
            
            for interest in profile.areas_interesse:
                interest_lower = interest.lower()
                for key, ops in interest_opportunities.items():
                    if key in interest_lower or interest_lower in key:
                        opportunities.extend(ops)
            
            # Baseado no tempo disponível
            if profile.tempo_disponivel == "pouco":
                opportunities.extend(["Freelancer (projetos pequenos)", "Vendas online", "Afiliados"])
            elif profile.tempo_disponivel == "medio":
                opportunities.extend(["Blog/YouTube", "E-commerce", "Cursos online"])
            else:  # muito
                opportunities.extend(["Negócio próprio", "Franquia", "Múltiplos projetos"])
            
            # Remover duplicatas e limitar
            unique_opportunities = list(set(opportunities))[:8]
            
            return {
                "opportunities": unique_opportunities,
                "time_available": profile.tempo_disponivel,
                "skills_count": len(profile.habilidades),
                "interests_count": len(profile.areas_interesse)
            }
        except Exception as e:
            logger.error(f"Erro ao buscar oportunidades: {e}")
            return {"opportunities": []}