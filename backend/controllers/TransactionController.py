from fastapi import HTTPException
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
import logging

from models.Transaction import Transaction, TransactionCreate, TransactionUpdate

logger = logging.getLogger(__name__)

class TransactionController:
    def __init__(self, db):
        self.db = db
        self.collection = db.transactions
    
    async def create_transaction(self, transaction_data: TransactionCreate) -> Transaction:
        """Criar nova transação"""
        try:
            transaction_dict = transaction_data.dict()
            transaction_dict['created_at'] = datetime.utcnow()
            
            result = await self.collection.insert_one(transaction_dict)
            transaction_dict['id'] = str(result.inserted_id)
            
            return Transaction(**transaction_dict)
        except Exception as e:
            logger.error(f"Erro ao criar transação: {e}")
            raise HTTPException(status_code=500, detail="Erro ao criar transação")
    
    async def get_transactions(self, 
                             tipo: Optional[str] = None,
                             categoria: Optional[str] = None,
                             limit: int = 100) -> List[Transaction]:
        """Listar transações com filtros"""
        try:
            query = {}
            if tipo:
                query['tipo'] = tipo
            if categoria:
                query['categoria'] = categoria
            
            cursor = self.collection.find(query).sort('data', -1).limit(limit)
            transactions = []
            
            async for doc in cursor:
                doc['id'] = str(doc['_id'])
                del doc['_id']
                transactions.append(Transaction(**doc))
            
            return transactions
        except Exception as e:
            logger.error(f"Erro ao buscar transações: {e}")
            raise HTTPException(status_code=500, detail="Erro ao buscar transações")
    
    async def get_transaction(self, transaction_id: str) -> Transaction:
        """Buscar transação por ID"""
        try:
            if not ObjectId.is_valid(transaction_id):
                raise HTTPException(status_code=400, detail="ID inválido")
            
            doc = await self.collection.find_one({"_id": ObjectId(transaction_id)})
            if not doc:
                raise HTTPException(status_code=404, detail="Transação não encontrada")
            
            doc['id'] = str(doc['_id'])
            del doc['_id']
            return Transaction(**doc)
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Erro ao buscar transação: {e}")
            raise HTTPException(status_code=500, detail="Erro ao buscar transação")
    
    async def update_transaction(self, transaction_id: str, update_data: TransactionUpdate) -> Transaction:
        """Atualizar transação"""
        try:
            if not ObjectId.is_valid(transaction_id):
                raise HTTPException(status_code=400, detail="ID inválido")
            
            update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
            if not update_dict:
                raise HTTPException(status_code=400, detail="Nenhum dado para atualizar")
            
            result = await self.collection.update_one(
                {"_id": ObjectId(transaction_id)},
                {"$set": update_dict}
            )
            
            if result.matched_count == 0:
                raise HTTPException(status_code=404, detail="Transação não encontrada")
            
            return await self.get_transaction(transaction_id)
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Erro ao atualizar transação: {e}")
            raise HTTPException(status_code=500, detail="Erro ao atualizar transação")
    
    async def delete_transaction(self, transaction_id: str) -> dict:
        """Deletar transação"""
        try:
            if not ObjectId.is_valid(transaction_id):
                raise HTTPException(status_code=400, detail="ID inválido")
            
            result = await self.collection.delete_one({"_id": ObjectId(transaction_id)})
            
            if result.deleted_count == 0:
                raise HTTPException(status_code=404, detail="Transação não encontrada")
            
            return {"message": "Transação deletada com sucesso"}
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Erro ao deletar transação: {e}")
            raise HTTPException(status_code=500, detail="Erro ao deletar transação")
    
    async def get_transaction_summary(self) -> dict:
        """Resumo de transações para dashboard"""
        try:
            pipeline = [
                {
                    "$group": {
                        "_id": "$tipo",
                        "total": {"$sum": "$valor"},
                        "count": {"$sum": 1}
                    }
                }
            ]
            
            result = []
            async for doc in self.collection.aggregate(pipeline):
                result.append(doc)
            
            summary = {"receitas": 0, "gastos": 0, "saldo": 0}
            
            for item in result:
                if item["_id"] == "receita":
                    summary["receitas"] = item["total"]
                elif item["_id"] == "gasto":
                    summary["gastos"] = abs(item["total"])
            
            summary["saldo"] = summary["receitas"] - summary["gastos"]
            
            return summary
        except Exception as e:
            logger.error(f"Erro ao buscar resumo: {e}")
            raise HTTPException(status_code=500, detail="Erro ao gerar resumo")