# Cookie Pie — Sistema de Gestão

Sistema de gestão de produtos, clientes, vendas e estoque para a Cookie Pie.

## Estrutura do Projeto

```
cookie_pie/
├── app.py                  # Aplicação Flask (ponto de entrada)
├── requirements.txt        # Dependências Python
├── Procfile                # Comando de start para Render/Heroku
├── render.yaml             # Configuração do Render
├── .gitignore              # Arquivos ignorados pelo Git
├── .env.example            # Modelo de variáveis de ambiente
├── templates/
│   ├── index.html          # Painel principal (login + gestão)
│   ├── cardapio.html       # Cardápio público
│   ├── carrinho.html       # Carrinho de compras
│   └── admin.html          # Painel administrativo
└── static/
    ├── css/
    │   └── style.css       # Estilos da aplicação
    └── js/
        ├── db.js           # Gerenciamento de dados (localStorage)
        ├── auth.js         # Autenticação (login/logout)
        ├── products.js     # Gestão de produtos
        ├── clientes.js     # Gestão de clientes
        ├── sales.js        # Registro de vendas
        ├── inovetory.js    # Controle de estoque
        ├── dshboard.js     # Painel de controle (dashboard)
        └── search.js       # Consultas e histórico
```

## Como Executar Localmente

### 1. Instalar dependências

```bash
pip install -r requirements.txt
```

### 2. Iniciar o servidor

```bash
python app.py
```

### 3. Acessar no navegador

```
http://localhost:5000
```

## Credenciais Padrão

- **E-mail:** admin@cookiepie.com  
- **Senha:** admin

> Os dados são persistidos no **localStorage** do navegador — não há banco de dados no servidor.

---

## Deploy no Render

### Passo 1 — Subir no GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/cookie-pie.git
git push -u origin main
```

### Passo 2 — Criar Web Service no Render

1. Acesse [render.com](https://render.com) e faça login
2. Clique em **New → Web Service**
3. Conecte seu repositório GitHub
4. Configure:
   - **Name:** cookie-pie
   - **Environment:** Python
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn app:app`
5. Em **Environment Variables**, adicione:
   - `FLASK_ENV` = `production`
6. Clique em **Deploy**

### Informações de Deploy

| Item | Valor |
|------|-------|
| Build Command | `pip install -r requirements.txt` |
| Start Command | `gunicorn app:app` |
| Python Version | 3.11+ |
| Porta | Automática (Render injeta `PORT`) |
