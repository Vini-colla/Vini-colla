from fastapi import HTTPException
from typing import List
from datetime import datetime
from bson import ObjectId
import logging

from models.Goal import Goal, GoalCreate, GoalUpdate

logger = logging.getLogger(__name__)

class GoalController:
    def __init__(self, db):
        self.db = db
        self.collection = db.goals
    
    async def create_goal(self, goal_data: GoalCreate) -> Goal:
        """Criar nova meta"""
        try:
            goal_dict = goal_data.dict()
            goal_dict['created_at'] = datetime.utcnow()
            
            # Verificar se já atingiu a meta
            if goal_dict['valor_atual'] >= goal_dict['valor_meta']:
                goal_dict['status'] = 'concluida'
            
            result = await self.collection.insert_one(goal_dict)
            goal_dict['id'] = str(result.inserted_id)
            
            return Goal(**goal_dict)
        except Exception as e:
            logger.error(f"Erro ao criar meta: {e}")
            raise HTTPException(status_code=500, detail="Erro ao criar meta")
    
    async def get_goals(self) -> List[Goal]:
        """Listar todas as metas"""
        try:
            cursor = self.collection.find().sort('created_at', -1)
            goals = []
            
            async for doc in cursor:
                doc['id'] = str(doc['_id'])
                del doc['_id']
                goals.append(Goal(**doc))
            
            return goals
        except Exception as e:
            logger.error(f"Erro ao buscar metas: {e}")
            raise HTTPException(status_code=500, detail="Erro ao buscar metas")
    
    async def get_goal(self, goal_id: str) -> Goal:
        """Buscar meta por ID"""
        try:
            if not ObjectId.is_valid(goal_id):
                raise HTTPException(status_code=400, detail="ID inválido")
            
            doc = await self.collection.find_one({"_id": ObjectId(goal_id)})
            if not doc:
                raise HTTPException(status_code=404, detail="Meta não encontrada")
            
            doc['id'] = str(doc['_id'])
            del doc['_id']
            return Goal(**doc)
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Erro ao buscar meta: {e}")
            raise HTTPException(status_code=500, detail="Erro ao buscar meta")
    
    async def update_goal(self, goal_id: str, update_data: GoalUpdate) -> Goal:
        """Atualizar meta"""
        try:
            if not ObjectId.is_valid(goal_id):
                raise HTTPException(status_code=400, detail="ID inválido")
            
            update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
            if not update_dict:
                raise HTTPException(status_code=400, detail="Nenhum dado para atualizar")
            
            # Se atualizou valor atual, verificar se completou a meta
            if 'valor_atual' in update_dict:
                goal = await self.get_goal(goal_id)
                valor_meta = update_dict.get('valor_meta', goal.valor_meta)
                
                if update_dict['valor_atual'] >= valor_meta:
                    update_dict['status'] = 'concluida'
                else:
                    update_dict['status'] = 'em_andamento'
            
            result = await self.collection.update_one(
                {"_id": ObjectId(goal_id)},
                {"$set": update_dict}
            )
            
            if result.matched_count == 0:
                raise HTTPException(status_code=404, detail="Meta não encontrada")
            
            return await self.get_goal(goal_id)
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Erro ao atualizar meta: {e}")
            raise HTTPException(status_code=500, detail="Erro ao atualizar meta")
    
    async def delete_goal(self, goal_id: str) -> dict:
        """Deletar meta"""
        try:
            if not ObjectId.is_valid(goal_id):
                raise HTTPException(status_code=400, detail="ID inválido")
            
            result = await self.collection.delete_one({"_id": ObjectId(goal_id)})
            
            if result.deleted_count == 0:
                raise HTTPException(status_code=404, detail="Meta não encontrada")
            
            return {"message": "Meta deletada com sucesso"}
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Erro ao deletar meta: {e}")
            raise HTTPException(status_code=500, detail="Erro ao deletar meta")
    
    async def get_goals_summary(self) -> dict:
        """Resumo de metas para dashboard"""
        try:
            pipeline = [
                {
                    "$group": {
                        "_id": "$status",
                        "count": {"$sum": 1},
                        "valor_total_metas": {"$sum": "$valor_meta"},
                        "valor_total_atual": {"$sum": "$valor_atual"}
                    }
                }
            ]
            
            result = []
            async for doc in self.collection.aggregate(pipeline):
                result.append(doc)
            
            summary = {
                "total_metas": 0,
                "metas_concluidas": 0,
                "metas_andamento": 0,
                "valor_total_metas": 0,
                "valor_total_atual": 0,
                "progresso_geral": 0
            }
            
            for item in result:
                summary["total_metas"] += item["count"]
                summary["valor_total_metas"] += item["valor_total_metas"]
                summary["valor_total_atual"] += item["valor_total_atual"]
                
                if item["_id"] == "concluida":
                    summary["metas_concluidas"] = item["count"]
                elif item["_id"] == "em_andamento":
                    summary["metas_andamento"] = item["count"]
            
            # Calcular progresso geral
            if summary["valor_total_metas"] > 0:
                summary["progresso_geral"] = round(
                    (summary["valor_total_atual"] / summary["valor_total_metas"]) * 100, 1
                )
            
            return summary
        except Exception as e:
            logger.error(f"Erro ao buscar resumo de metas: {e}")
            raise HTTPException(status_code=500, detail="Erro ao gerar resumo")