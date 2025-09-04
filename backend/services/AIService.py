import os
import json
from typing import Dict, List
from emergentintegrations.llm.chat import LlmChat, UserMessage

class AIService:
    def __init__(self):
        self.llm_key = os.getenv('EMERGENT_LLM_KEY', 'sk-emergent-d48C511B32e2f8bE7A')
        self.client = LlmChat(
            api_key=self.llm_key,
            session_id="finance_ia_session",
            system_message="Você é um consultor financeiro especialista em investimentos e planejamento financeiro no Brasil."
        )
    
    async def gerar_resposta_personalizada(self, pergunta: str, dados_usuario: Dict = None) -> Dict:
        """Gera resposta personalizada usando IA"""
        
        # Contexto do usuário (dados financeiros)
        contexto = self._preparar_contexto_usuario(dados_usuario) if dados_usuario else ""
        
        prompt = f"""Você é um consultor financeiro especialista em investimentos e planejamento financeiro no Brasil.

{contexto}

Pergunta do usuário: {pergunta}

Forneça uma resposta estruturada no seguinte formato JSON:
{{
    "titulo": "Título conciso da resposta",
    "conteudo": "Resposta detalhada e personalizada (máximo 200 palavras)",
    "acoes": ["Ação específica 1", "Ação específica 2", "Ação específica 3"],
    "categoria": "investimentos|planejamento|renda_extra|geral"
}}

Foque em:
- Conselhos práticos aplicáveis à realidade brasileira
- Recomendações específicas baseadas nos dados do usuário
- Linguagem clara e acessível
- Ações concretas que o usuário pode tomar

Responda APENAS com o JSON válido."""

        try:
            response = await self.client.generate_text(
                messages=[{"role": "user", "content": prompt}],
                model="gpt-4o-mini",
                max_tokens=500,
                temperature=0.7
            )
            
            # Parse da resposta JSON
            resposta_texto = response.get('choices', [{}])[0].get('message', {}).get('content', '{}')
            resposta_json = json.loads(resposta_texto)
            
            return resposta_json
            
        except Exception as e:
            # Fallback em caso de erro
            return self._resposta_fallback(pergunta)
    
    async def gerar_dicas_personalizadas(self, dados_usuario: Dict) -> List[Dict]:
        """Gera dicas personalizadas baseadas no perfil do usuário"""
        
        contexto = self._preparar_contexto_usuario(dados_usuario)
        
        prompt = f"""Como consultor financeiro, analise os dados do usuário e gere 3 dicas personalizadas.

{contexto}

Responda com um JSON array contendo 3 dicas no formato:
[
    {{
        "titulo": "Título da dica",
        "conteudo": "Conteudo da dica (máximo 100 palavras)",
        "categoria": "investimentos|planejamento|renda_extra",
        "prioridade": "alta|média|baixa"
    }}
]

Foque em oportunidades de melhoria específicas do perfil."""

        try:
            response = await self.client.generate_text(
                messages=[{"role": "user", "content": prompt}],
                model="gpt-4o-mini",
                max_tokens=600,
                temperature=0.7
            )
            
            resposta_texto = response.get('choices', [{}])[0].get('message', {}).get('content', '[]')
            dicas = json.loads(resposta_texto)
            
            return dicas if isinstance(dicas, list) else []
            
        except Exception as e:
            return self._dicas_fallback()
    
    async def analisar_perfil_investidor(self, dados_usuario: Dict) -> Dict:
        """Analisa o perfil do investidor e sugere estratégias"""
        
        contexto = self._preparar_contexto_usuario(dados_usuario)
        
        prompt = f"""Analise o perfil de investidor baseado nos dados:

{contexto}

Responda com JSON:
{{
    "perfil_risco": "conservador|moderado|arrojado",
    "pontos_fortes": ["ponto 1", "ponto 2"],
    "pontos_melhoria": ["melhoria 1", "melhoria 2"],
    "estrategias_recomendadas": ["estratégia 1", "estratégia 2"],
    "proximo_passo": "Próxima ação recomendada"
}}"""

        try:
            response = await self.client.generate_text(
                messages=[{"role": "user", "content": prompt}],
                model="gpt-4o-mini",
                max_tokens=400,
                temperature=0.6
            )
            
            resposta_texto = response.get('choices', [{}])[0].get('message', {}).get('content', '{}')
            analise = json.loads(resposta_texto)
            
            return analise
            
        except Exception as e:
            return self._analise_fallback()
    
    def _preparar_contexto_usuario(self, dados: Dict) -> str:
        """Prepara contexto do usuário para a IA"""
        if not dados:
            return ""
            
        contexto = "Dados financeiros do usuário:\n"
        
        if 'patrimonio' in dados:
            contexto += f"- Patrimônio total: R$ {dados['patrimonio']:,.2f}\n"
        if 'receita_mensal' in dados:
            contexto += f"- Receita mensal: R$ {dados['receita_mensal']:,.2f}\n"
        if 'gastos_mensais' in dados:
            contexto += f"- Gastos mensais: R$ {dados['gastos_mensais']:,.2f}\n"
        if 'idade' in dados:
            contexto += f"- Idade: {dados['idade']} anos\n"
        if 'objetivo_independencia' in dados:
            contexto += f"- Meta independência: R$ {dados['objetivo_independencia']:,.2f}\n"
        if 'investimentos' in dados:
            renda_fixa = sum(inv.get('valor', 0) for inv in dados['investimentos'] if inv.get('categoria') == 'Renda Fixa')
            renda_variavel = sum(inv.get('valor', 0) for inv in dados['investimentos'] if inv.get('categoria') == 'Renda Variável')
            contexto += f"- Renda Fixa: R$ {renda_fixa:,.2f}\n"
            contexto += f"- Renda Variável: R$ {renda_variavel:,.2f}\n"
        
        return contexto
    
    def _resposta_fallback(self, pergunta: str) -> Dict:
        """Resposta de fallback em caso de erro"""
        respostas_genericas = {
            "diversifi": {
                "titulo": "Diversificação de Investimentos",
                "conteudo": "A diversificação é fundamental para reduzir riscos. Recomendo distribuir entre renda fixa (60%) e renda variável (40%) considerando seu perfil. Inclua diferentes setores e prazos.",
                "acoes": ["Revisar alocação atual", "Investir em FIIs", "Considerar Tesouro IPCA+"],
                "categoria": "investimentos"
            },
            "reserva": {
                "titulo": "Reserva de Emergência",
                "conteudo": "Sua reserva deve cobrir 6-12 meses de gastos essenciais. Mantenha em investimentos com liquidez diária como CDB, LCI ou poupança.",
                "acoes": ["Calcular gastos essenciais", "Automatizar aportes", "Escolher investimento líquido"],
                "categoria": "planejamento"
            }
        }
        
        for palavra_chave, resposta in respostas_genericas.items():
            if palavra_chave in pergunta.lower():
                return resposta
        
        return {
            "titulo": "Consultoria Financeira",
            "conteudo": "Para uma análise mais específica, recomendo que você forneça mais detalhes sobre sua situação financeira atual e seus objetivos.",
            "acoes": ["Organizar dados financeiros", "Definir objetivos claros", "Buscar educação financeira"],
            "categoria": "geral"
        }
    
    def _dicas_fallback(self) -> List[Dict]:
        """Dicas de fallback"""
        return [
            {
                "titulo": "Aumente sua reserva de emergência",
                "conteudo": "Mantenha pelo menos 6 meses de gastos em investimentos líquidos para segurança financeira.",
                "categoria": "planejamento",
                "prioridade": "alta"
            },
            {
                "titulo": "Diversifique seus investimentos",
                "conteudo": "Distribua seus recursos entre diferentes tipos de investimento para reduzir riscos.",
                "categoria": "investimentos",
                "prioridade": "média"
            },
            {
                "titulo": "Controle seus gastos",
                "conteudo": "Monitore regularmente suas despesas para identificar oportunidades de economia.",
                "categoria": "planejamento",
                "prioridade": "média"
            }
        ]
    
    def _analise_fallback(self) -> Dict:
        """Análise de fallback"""
        return {
            "perfil_risco": "moderado",
            "pontos_fortes": ["Disciplina em investir", "Controle de gastos"],
            "pontos_melhoria": ["Diversificação", "Planejamento de longo prazo"],
            "estrategias_recomendadas": ["Investir em FIIs", "Aumentar renda variável"],
            "proximo_passo": "Revisar e rebalancear carteira de investimentos"
        }