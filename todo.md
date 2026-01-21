# Vulnerable Shop - Laboratório de Cibersegurança

## Funcionalidades Principais

### Backend & Base de Dados
- [x] Esquema de base de dados com tabelas: users, products, reviews, cart, orders, logs
- [x] SQL Injection no login (queries sem prepared statements)
- [x] SQL Injection na busca de produtos
- [x] Endpoint de autenticação vulnerável
- [x] Endpoints de produtos e busca vulneráveis
- [x] Endpoint de reviews/comentários vulnerável a XSS Stored
- [x] Endpoint de perfil do utilizador
- [x] Endpoint de carrinho de compras
- [x] Endpoint de checkout
- [x] Sistema de logging de tentativas de exploits

### Frontend - Páginas Principais
- [x] Página de autenticação/login com SQL Injection
- [x] Catálogo de produtos com busca vulnerável a SQL Injection
- [x] Página de detalhe do produto com reviews XSS Stored
- [x] Campo de busca com XSS Reflected
- [x] Página de perfil do utilizador com XSS DOM
- [x] Carrinho de compras
- [x] Página de checkout
- [x] Painel de administração com JavaScript Injection
- [x] Página de logs de exploits

### Segurança & Documentação
- [x] Header com CSP permissivo para demonstrar CSP Bypass
- [x] Documentação integrada de vulnerabilidades
- [x] Guia de exploração para cada vulnerabilidade
- [x] Aviso de ferramenta educacional em todas as páginas
- [x] Página de informações sobre segurança

### Design & Estética
- [x] Tema retro-futurista com scanlines
- [x] Aberração cromática (ciano/magenta)
- [x] Tipografia bold sans-serif branca
- [x] Efeito de ruído digital
- [x] Colchetes geométricos e artefatos técnicos
- [x] Códigos de erro em fonte monoespaçada

### Testes & Validação
- [ ] Testes de SQL Injection no login
- [ ] Testes de SQL Injection na busca
- [ ] Testes de XSS Stored nos reviews
- [ ] Testes de XSS Reflected na busca
- [ ] Testes de XSS DOM no perfil
- [ ] Testes de CSP Bypass
- [ ] Testes de JavaScript Injection no admin
- [ ] Verificação de logging de exploits

## Fases de Desenvolvimento

1. [x] Inicializar projeto web com base de dados
2. [ ] Implementar esquema de base de dados
3. [ ] Implementar SQL Injection no backend
4. [ ] Implementar XSS Vulnerabilities
5. [ ] Implementar CSP Bypass e JavaScript Injection
6. [ ] Criar interface frontend com tema retro-futurista
7. [ ] Implementar sistema de logging
8. [ ] Testes e validação de vulnerabilidades
9. [ ] Documentação e guias de exploração
10. [ ] Entrega final


## Gamificação - Sistema de Pontuação

### Base de Dados
- [x] Tabela de pontuação do utilizador (userScores)
- [x] Tabela de badges/conquistas (badges)
- [x] Tabela de desafios (challenges)
- [x] Tabela de histórico de exploração (exploitHistory)

### Backend
- [x] Endpoints para registar exploração de vulnerabilidades
- [x] Cálculo de pontos por tipo de vulnerabilidade
- [x] Sistema de badges e conquistas
- [x] Endpoints de rankings/leaderboard
- [x] Lógica de desafios e recompensas

### Frontend
- [x] Painel de pontuação do utilizador
- [x] Página de badges e conquistas
- [x] Página de desafios
- [x] Leaderboard global
- [ ] Notificações de pontos ganhos
- [ ] Animações de conquista

### Gamificação
- [x] Pontos por exploração de SQL Injection (100 pts)
- [x] Pontos por exploração de XSS (75-100 pts)
- [x] Pontos por exploração de JavaScript Injection (150 pts)
- [x] Pontos por exploração de CSP Bypass (120 pts)
- [ ] Badges especiais por combinações de exploits
- [ ] Desafios diários/semanais
- [x] Ranking de utilizadores
