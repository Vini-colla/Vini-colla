#!/usr/bin/env python3
"""
Teste completo do backend FinanceIA API
Testa todos os endpoints principais conforme especificado na review_request
"""

import requests
import json
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv('/app/frontend/.env')

# Get backend URL from environment
BACKEND_URL = os.getenv('REACT_APP_BACKEND_URL', 'https://passive-income-tips.preview.emergentagent.com')
BASE_URL = f"{BACKEND_URL}/api"

print(f"🔗 Testing backend at: {BASE_URL}")

class FinanceIAAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.session = requests.Session()
        self.created_ids = {
            'transactions': [],
            'investments': [],
            'goals': [],
            'profile': None
        }
        
    def test_health_check(self):
        """1. Health check /api/health"""
        print("\n🏥 Testing Health Check...")
        try:
            response = self.session.get(f"{self.base_url}/health")
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Health check passed: {data}")
                return True
            else:
                print(f"❌ Health check failed with status {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Health check error: {e}")
            return False
    
    def test_dashboard_empty(self):
        """2. Dashboard vazio inicialmente /api/dashboard"""
        print("\n📊 Testing Empty Dashboard...")
        try:
            response = self.session.get(f"{self.base_url}/dashboard")
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Dashboard data: {json.dumps(data, indent=2)}")
                return True
            else:
                print(f"❌ Dashboard failed with status {response.status_code}")
                print(f"Response: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Dashboard error: {e}")
            return False
    
    def test_create_transactions(self):
        """3. Criar algumas transações via POST /api/transacoes"""
        print("\n💰 Testing Transaction Creation...")
        
        transactions_data = [
            {
                "data": datetime.now().isoformat(),
                "tipo": "receita",
                "categoria": "Salário",
                "valor": 5000.0,
                "descricao": "Salário mensal"
            },
            {
                "data": (datetime.now() - timedelta(days=1)).isoformat(),
                "tipo": "gasto",
                "categoria": "Alimentação",
                "valor": 150.0,
                "descricao": "Supermercado"
            },
            {
                "data": (datetime.now() - timedelta(days=2)).isoformat(),
                "tipo": "gasto",
                "categoria": "Transporte",
                "valor": 80.0,
                "descricao": "Combustível"
            }
        ]
        
        success_count = 0
        for i, transaction in enumerate(transactions_data):
            try:
                response = self.session.post(
                    f"{self.base_url}/transacoes",
                    json=transaction,
                    headers={"Content-Type": "application/json"}
                )
                print(f"Transaction {i+1} Status Code: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    self.created_ids['transactions'].append(data.get('id'))
                    print(f"✅ Transaction {i+1} created: {data.get('descricao')}")
                    success_count += 1
                else:
                    print(f"❌ Transaction {i+1} failed: {response.text}")
            except Exception as e:
                print(f"❌ Transaction {i+1} error: {e}")
        
        return success_count == len(transactions_data)
    
    def test_get_transactions(self):
        """Test GET /api/transacoes"""
        print("\n📋 Testing Get Transactions...")
        try:
            response = self.session.get(f"{self.base_url}/transacoes")
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Retrieved {len(data)} transactions")
                return True
            else:
                print(f"❌ Get transactions failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Get transactions error: {e}")
            return False
    
    def test_create_investments(self):
        """4. Criar investimentos via POST /api/investimentos"""
        print("\n📈 Testing Investment Creation...")
        
        investments_data = [
            {
                "tipo": "FII",
                "nome": "HGLG11",
                "valor": 10000.0,
                "rentabilidade": 0.8,
                "categoria": "Renda Variável"
            },
            {
                "tipo": "CDB",
                "nome": "CDB Banco Inter",
                "valor": 5000.0,
                "rentabilidade": 1.2,
                "categoria": "Renda Fixa"
            },
            {
                "tipo": "Ação",
                "nome": "PETR4",
                "valor": 3000.0,
                "rentabilidade": 2.5,
                "categoria": "Renda Variável"
            }
        ]
        
        success_count = 0
        for i, investment in enumerate(investments_data):
            try:
                response = self.session.post(
                    f"{self.base_url}/investimentos",
                    json=investment,
                    headers={"Content-Type": "application/json"}
                )
                print(f"Investment {i+1} Status Code: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    self.created_ids['investments'].append(data.get('id'))
                    print(f"✅ Investment {i+1} created: {data.get('nome')}")
                    success_count += 1
                else:
                    print(f"❌ Investment {i+1} failed: {response.text}")
            except Exception as e:
                print(f"❌ Investment {i+1} error: {e}")
        
        return success_count == len(investments_data)
    
    def test_investment_calculator(self):
        """5. Testar calculadora /api/investimentos/calculadora"""
        print("\n🧮 Testing Investment Calculator...")
        
        calc_data = {
            "valor_inicial": 10000.0,
            "aportes_mensais": 500.0,
            "rentabilidade_anual": 12.0,
            "tempo_anos": 5
        }
        
        try:
            response = self.session.post(
                f"{self.base_url}/investimentos/calculadora",
                json=calc_data,
                headers={"Content-Type": "application/json"}
            )
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Calculator result: {json.dumps(data, indent=2)}")
                return True
            else:
                print(f"❌ Calculator failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Calculator error: {e}")
            return False
    
    def test_create_goals(self):
        """6. Criar metas via POST /api/metas"""
        print("\n🎯 Testing Goal Creation...")
        
        goals_data = [
            {
                "nome": "Reserva de Emergência",
                "valor_meta": 30000.0,
                "valor_atual": 5000.0,
                "prazo": (datetime.now() + timedelta(days=365)).isoformat()
            },
            {
                "nome": "Viagem para Europa",
                "valor_meta": 15000.0,
                "valor_atual": 2000.0,
                "prazo": (datetime.now() + timedelta(days=730)).isoformat()
            }
        ]
        
        success_count = 0
        for i, goal in enumerate(goals_data):
            try:
                response = self.session.post(
                    f"{self.base_url}/metas",
                    json=goal,
                    headers={"Content-Type": "application/json"}
                )
                print(f"Goal {i+1} Status Code: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    self.created_ids['goals'].append(data.get('id'))
                    print(f"✅ Goal {i+1} created: {data.get('nome')}")
                    success_count += 1
                else:
                    print(f"❌ Goal {i+1} failed: {response.text}")
            except Exception as e:
                print(f"❌ Goal {i+1} error: {e}")
        
        return success_count == len(goals_data)
    
    def test_ai_question(self):
        """7. Testar IA /api/dicas/pergunta com pergunta simples"""
        print("\n🤖 Testing AI Question...")
        
        question_data = {
            "pergunta": "Como posso melhorar minha situação financeira?",
            "categoria": "planejamento"
        }
        
        try:
            response = self.session.post(
                f"{self.base_url}/dicas/pergunta",
                json=question_data,
                headers={"Content-Type": "application/json"}
            )
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ AI Response: {json.dumps(data, indent=2)}")
                return True
            else:
                print(f"❌ AI Question failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ AI Question error: {e}")
            return False
    
    def test_ai_personalized_tips(self):
        """Test AI personalized tips"""
        print("\n💡 Testing AI Personalized Tips...")
        try:
            response = self.session.get(f"{self.base_url}/dicas/personalizadas")
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Personalized tips: {json.dumps(data, indent=2)}")
                return True
            else:
                print(f"❌ Personalized tips failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Personalized tips error: {e}")
            return False
    
    def test_strategy_simulation(self):
        """Test strategy simulation"""
        print("\n🎲 Testing Strategy Simulation...")
        
        simulation_data = {
            "valor_investir": 10000.0,
            "tempo_anos": 10,
            "tipo_estrategia": "conservadora"
        }
        
        try:
            response = self.session.post(
                f"{self.base_url}/estrategias/simular",
                json=simulation_data,
                headers={"Content-Type": "application/json"}
            )
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Strategy simulation: {json.dumps(data, indent=2)}")
                return True
            else:
                print(f"❌ Strategy simulation failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Strategy simulation error: {e}")
            return False
    
    def test_create_profile(self):
        """Test POST /api/perfil - Create user profile"""
        print("\n👤 Testing Profile Creation...")
        
        profile_data = {
            "nome": "Maria Silva",
            "idade": 32,
            "profissao": "Desenvolvedora de Software",
            "renda_atual": 8500.0,
            "tipo_investidor": "moderado",
            "nivel_conhecimento": "intermediario",
            "sonhos": ["Comprar casa própria", "Viagem para Europa", "Independência financeira"],
            "valor_sonho_principal": 350000.0,
            "prazo_sonho_principal": "8 anos",
            "gastos_fixos_mensais": 4200.0,
            "reserva_emergencia": 15000.0,
            "dividas": 5000.0,
            "habilidades": ["programacao", "design", "idiomas"],
            "experiencias_renda_extra": ["Freelancer", "Aulas particulares"],
            "tempo_disponivel": "medio",
            "areas_interesse": ["tecnologia", "financas", "educacao"]
        }
        
        try:
            response = self.session.post(
                f"{self.base_url}/perfil",
                json=profile_data,
                headers={"Content-Type": "application/json"}
            )
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                self.created_ids['profile'] = data.get('id')
                print(f"✅ Profile created: {data.get('nome')}")
                print(f"Profile ID: {data.get('id')}")
                return True
            else:
                print(f"❌ Profile creation failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Profile creation error: {e}")
            return False
    
    def test_get_profile(self):
        """Test GET /api/perfil - Get user profile"""
        print("\n👤 Testing Get Profile...")
        try:
            response = self.session.get(f"{self.base_url}/perfil")
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Profile retrieved: {data.get('nome')}")
                print(f"Tipo investidor: {data.get('tipo_investidor')}")
                print(f"Renda atual: R$ {data.get('renda_atual'):,.2f}")
                return True
            else:
                print(f"❌ Get profile failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Get profile error: {e}")
            return False
    
    def test_profile_summary(self):
        """Test GET /api/perfil/resumo - Get profile summary"""
        print("\n📊 Testing Profile Summary...")
        try:
            response = self.session.get(f"{self.base_url}/perfil/resumo")
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Profile summary: {json.dumps(data, indent=2)}")
                print(f"Completion: {data.get('completion_percentage')}%")
                return True
            else:
                print(f"❌ Profile summary failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Profile summary error: {e}")
            return False
    
    def test_investment_recommendations(self):
        """Test GET /api/perfil/recomendacoes - Get investment recommendations"""
        print("\n💡 Testing Investment Recommendations...")
        try:
            response = self.session.get(f"{self.base_url}/perfil/recomendacoes")
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Investment recommendations: {json.dumps(data, indent=2)}")
                print(f"Risk profile: {data.get('risk_profile')}")
                print(f"Monthly capacity: R$ {data.get('monthly_capacity'):,.2f}")
                return True
            else:
                print(f"❌ Investment recommendations failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Investment recommendations error: {e}")
            return False
    
    def test_income_opportunities(self):
        """Test GET /api/perfil/oportunidades - Get income opportunities"""
        print("\n💰 Testing Income Opportunities...")
        try:
            response = self.session.get(f"{self.base_url}/perfil/oportunidades")
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Income opportunities: {json.dumps(data, indent=2)}")
                print(f"Time available: {data.get('time_available')}")
                print(f"Skills count: {data.get('skills_count')}")
                return True
            else:
                print(f"❌ Income opportunities failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Income opportunities error: {e}")
            return False
    
    def test_update_profile(self):
        """Test PUT /api/perfil - Update user profile"""
        print("\n✏️ Testing Profile Update...")
        
        update_data = {
            "renda_atual": 9000.0,
            "reserva_emergencia": 20000.0,
            "sonhos": ["Comprar casa própria", "Viagem para Europa", "Independência financeira", "Carro novo"],
            "areas_interesse": ["tecnologia", "financas", "educacao", "investimentos"]
        }
        
        try:
            response = self.session.put(
                f"{self.base_url}/perfil",
                json=update_data,
                headers={"Content-Type": "application/json"}
            )
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Profile updated: {data.get('nome')}")
                print(f"New income: R$ {data.get('renda_atual'):,.2f}")
                print(f"New emergency fund: R$ {data.get('reserva_emergencia'):,.2f}")
                return True
            else:
                print(f"❌ Profile update failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Profile update error: {e}")
            return False
    
    def test_delete_profile(self):
        """Test DELETE /api/perfil - Delete user profile"""
        print("\n🗑️ Testing Profile Deletion...")
        try:
            response = self.session.delete(f"{self.base_url}/perfil")
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Profile deleted: {data.get('message')}")
                self.created_ids['profile'] = None
                return True
            else:
                print(f"❌ Profile deletion failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Profile deletion error: {e}")
            return False
    
    def test_dashboard_with_data(self):
        """8. Verificar dashboard após dados /api/dashboard"""
        print("\n📊 Testing Dashboard with Data...")
        try:
            response = self.session.get(f"{self.base_url}/dashboard")
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Dashboard with data: {json.dumps(data, indent=2)}")
                return True
            else:
                print(f"❌ Dashboard with data failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Dashboard with data error: {e}")
            return False
    
    def run_all_tests(self):
        """Execute all tests in sequence"""
        print("🚀 Starting FinanceIA API Complete Test Suite")
        print("=" * 60)
        
        test_results = {}
        
        # Execute tests in order
        test_results['health_check'] = self.test_health_check()
        test_results['dashboard_empty'] = self.test_dashboard_empty()
        test_results['create_transactions'] = self.test_create_transactions()
        test_results['get_transactions'] = self.test_get_transactions()
        test_results['create_investments'] = self.test_create_investments()
        test_results['investment_calculator'] = self.test_investment_calculator()
        test_results['create_goals'] = self.test_create_goals()
        test_results['ai_question'] = self.test_ai_question()
        test_results['ai_personalized_tips'] = self.test_ai_personalized_tips()
        test_results['strategy_simulation'] = self.test_strategy_simulation()
        test_results['dashboard_with_data'] = self.test_dashboard_with_data()
        
        # Profile tests
        test_results['create_profile'] = self.test_create_profile()
        test_results['get_profile'] = self.test_get_profile()
        test_results['profile_summary'] = self.test_profile_summary()
        test_results['investment_recommendations'] = self.test_investment_recommendations()
        test_results['income_opportunities'] = self.test_income_opportunities()
        test_results['update_profile'] = self.test_update_profile()
        test_results['delete_profile'] = self.test_delete_profile()
        
        # Summary
        print("\n" + "=" * 60)
        print("📋 TEST SUMMARY")
        print("=" * 60)
        
        passed = 0
        total = len(test_results)
        
        for test_name, result in test_results.items():
            status = "✅ PASSED" if result else "❌ FAILED"
            print(f"{test_name}: {status}")
            if result:
                passed += 1
        
        print(f"\nOverall: {passed}/{total} tests passed")
        
        if self.created_ids['transactions']:
            print(f"Created {len(self.created_ids['transactions'])} transactions")
        if self.created_ids['investments']:
            print(f"Created {len(self.created_ids['investments'])} investments")
        if self.created_ids['goals']:
            print(f"Created {len(self.created_ids['goals'])} goals")
        if self.created_ids['profile']:
            print(f"Created and tested profile: {self.created_ids['profile']}")
        
        return test_results

if __name__ == "__main__":
    tester = FinanceIAAPITester()
    results = tester.run_all_tests()