from fastapi import HTTPException
from typing import List
from datetime import datetime
from bson import ObjectId
import logging
import math

from models.Investment import Investment, InvestmentCreate, InvestmentUpdate, InvestmentCalculatorRequest, InvestmentCalculatorResponse

logger = logging.getLogger(__name__)

class InvestmentController:
    def __init__(self, db):
        self.db = db
        self.collection = db.investments
    
    async def create_investment(self, investment_data: InvestmentCreate) -> Investment:
        """Criar novo investimento"""
        try:
            investment_dict = investment_data.dict()
            investment_dict['created_at'] = datetime.utcnow()
            
            result = await self.collection.insert_one(investment_dict)
            investment_dict['id'] = str(result.inserted_id)
            
            return Investment(**investment_dict)
        except Exception as e:
            logger.error(f"Erro ao criar investimento: {e}")
            raise HTTPException(status_code=500, detail="Erro ao criar investimento")
    
    async def get_investments(self) -> List[Investment]:
        """Listar todos os investimentos"""
        try:
            cursor = self.collection.find().sort('created_at', -1)
            investments = []
            
            async for doc in cursor:
                doc['id'] = str(doc['_id'])
                del doc['_id']
                investments.append(Investment(**doc))
            
            return investments
        except Exception as e:
            logger.error(f"Erro ao buscar investimentos: {e}")
            raise HTTPException(status_code=500, detail="Erro ao buscar investimentos")
    
    async def get_investment(self, investment_id: str) -> Investment:
        """Buscar investimento por ID"""
        try:
            if not ObjectId.is_valid(investment_id):
                raise HTTPException(status_code=400, detail="ID inválido")
            
            doc = await self.collection.find_one({"_id": ObjectId(investment_id)})
            if not doc:
                raise HTTPException(status_code=404, detail="Investimento não encontrado")
            
            doc['id'] = str(doc['_id'])
            del doc['_id']
            return Investment(**doc)
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Erro ao buscar investimento: {e}")
            raise HTTPException(status_code=500, detail="Erro ao buscar investimento")
    
    async def update_investment(self, investment_id: str, update_data: InvestmentUpdate) -> Investment:
        """Atualizar investimento"""
        try:
            if not ObjectId.is_valid(investment_id):
                raise HTTPException(status_code=400, detail="ID inválido")
            
            update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
            if not update_dict:
                raise HTTPException(status_code=400, detail="Nenhum dado para atualizar")
            
            result = await self.collection.update_one(
                {"_id": ObjectId(investment_id)},
                {"$set": update_dict}
            )
            
            if result.matched_count == 0:
                raise HTTPException(status_code=404, detail="Investimento não encontrado")
            
            return await self.get_investment(investment_id)
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Erro ao atualizar investimento: {e}")
            raise HTTPException(status_code=500, detail="Erro ao atualizar investimento")
    
    async def delete_investment(self, investment_id: str) -> dict:
        """Deletar investimento"""
        try:
            if not ObjectId.is_valid(investment_id):
                raise HTTPException(status_code=400, detail="ID inválido")
            
            result = await self.collection.delete_one({"_id": ObjectId(investment_id)})
            
            if result.deleted_count == 0:
                raise HTTPException(status_code=404, detail="Investimento não encontrado")
            
            return {"message": "Investimento deletado com sucesso"}
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Erro ao deletar investimento: {e}")
            raise HTTPException(status_code=500, detail="Erro ao deletar investimento")
    
    async def calculate_investment(self, calc_data: InvestmentCalculatorRequest) -> InvestmentCalculatorResponse:
        """Calculadora de investimentos"""
        try:
            valor_inicial = calc_data.valor_inicial
            aportes_mensais = calc_data.aportes_mensais
            taxa_anual = calc_data.rentabilidade_anual / 100
            taxa_mensal = taxa_anual / 12
            meses = calc_data.tempo_anos * 12
            
            # Fórmula de juros compostos com aportes mensais
            if taxa_mensal > 0:
                montante_inicial = valor_inicial * ((1 + taxa_mensal) ** meses)
                montante_aportes = aportes_mensais * (((1 + taxa_mensal) ** meses - 1) / taxa_mensal)
                montante_final = montante_inicial + montante_aportes
            else:
                montante_final = valor_inicial + (aportes_mensais * meses)
            
            total_aportado = valor_inicial + (aportes_mensais * meses)
            juros_ganhos = montante_final - total_aportado
            rentabilidade_total = (juros_ganhos / total_aportado) * 100 if total_aportado > 0 else 0
            
            return InvestmentCalculatorResponse(
                montante_final=round(montante_final, 2),
                total_aportado=round(total_aportado, 2),
                juros_ganhos=round(juros_ganhos, 2),
                rentabilidade_total=round(rentabilidade_total, 2)
            )
        except Exception as e:
            logger.error(f"Erro ao calcular investimento: {e}")
            raise HTTPException(status_code=500, detail="Erro ao calcular investimento")
    
    async def get_investment_summary(self) -> dict:
        """Resumo de investimentos para dashboard"""
        try:
            pipeline = [
                {
                    "$group": {
                        "_id": "$categoria",
                        "total": {"$sum": "$valor"},
                        "count": {"$sum": 1},
                        "rentabilidade_media": {"$avg": "$rentabilidade"}
                    }
                }
            ]
            
            result = []
            async for doc in self.collection.aggregate(pipeline):
                result.append(doc)
            
            summary = {
                "patrimonio_total": 0,
                "renda_fixa": 0,
                "renda_variavel": 0,
                "rentabilidade_media": 0,
                "distribuicao": []
            }
            
            total_patrimonio = 0
            for item in result:
                valor = item["total"]
                total_patrimonio += valor
                
                if item["_id"] == "Renda Fixa":
                    summary["renda_fixa"] = valor
                elif item["_id"] == "Renda Variável":
                    summary["renda_variavel"] = valor
            
            summary["patrimonio_total"] = total_patrimonio
            
            # Calcular percentuais
            for item in result:
                percentual = (item["total"] / total_patrimonio * 100) if total_patrimonio > 0 else 0
                summary["distribuicao"].append({
                    "tipo": item["_id"],
                    "valor": item["total"],
                    "percentual": round(percentual, 1)
                })
            
            # Calcular rentabilidade média ponderada
            if total_patrimonio > 0:
                pipeline_rentabilidade = [
                    {
                        "$group": {
                            "_id": None,
                            "rentabilidade_ponderada": {
                                "$sum": {"$multiply": ["$valor", "$rentabilidade"]}
                            }
                        }
                    }
                ]
                
                async for doc in self.collection.aggregate(pipeline_rentabilidade):
                    summary["rentabilidade_media"] = round(
                        doc["rentabilidade_ponderada"] / total_patrimonio, 2
                    ) if total_patrimonio > 0 else 0
            
            return summary
        except Exception as e:
            logger.error(f"Erro ao buscar resumo de investimentos: {e}")
            raise HTTPException(status_code=500, detail="Erro ao gerar resumo")