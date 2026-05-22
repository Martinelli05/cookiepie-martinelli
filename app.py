import os
import sqlite3
from flask import Flask, render_template, request, jsonify, g
from datetime import datetime

app = Flask(__name__)

# ─────────────────────────────────────────
# Configuração do Banco de Dados SQLite
# ─────────────────────────────────────────
DATABASE = os.environ.get('DATABASE_PATH', 'bdcookiepie.db')

def get_db():
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DATABASE)
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys = ON")
    return db

@app.teardown_appcontext
def close_connection(exception):
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()

def init_db():
    with app.app_context():
        db = get_db()
        db.executescript('''
            CREATE TABLE IF NOT EXISTS usuario (
                id   INTEGER PRIMARY KEY AUTOINCREMENT,
                nome TEXT    NOT NULL,
                email    TEXT    NOT NULL UNIQUE,
                senha    TEXT    NOT NULL
            );

            CREATE TABLE IF NOT EXISTS produto (
                id        INTEGER PRIMARY KEY AUTOINCREMENT,
                nome      TEXT    NOT NULL,
                preco     REAL    NOT NULL,
                quantidade INTEGER NOT NULL DEFAULT 0,
                categoria TEXT    NOT NULL DEFAULT "Tradicional"
            );

            CREATE TABLE IF NOT EXISTS cliente (
                id      INTEGER PRIMARY KEY AUTOINCREMENT,
                nome    TEXT NOT NULL,
                contato TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS venda (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                data        TEXT    NOT NULL,
                cliente_id  INTEGER NOT NULL REFERENCES cliente(id),
                produto_id  INTEGER NOT NULL REFERENCES produto(id),
                quantidade  INTEGER NOT NULL,
                total       REAL    NOT NULL
            );

            INSERT OR IGNORE INTO usuario (nome, email, senha)
            VALUES ("Administrador", "admin@cookiepie.com", "admin");
        ''')
        db.commit()

# ─────────────────────────────────────────
# Páginas (mantidas exatamente como estavam)
# ─────────────────────────────────────────
@app.route('/')
def home():
    return render_template('index.html')

@app.route('/cardapio')
def cardapio():
    return render_template('cardapio.html')

@app.route('/carrinho')
def carrinho():
    return render_template('carrinho.html')

@app.route('/admin')
def admin():
    return render_template('admin.html')

# ─────────────────────────────────────────
# API – Autenticação
# ─────────────────────────────────────────
@app.route('/api/login', methods=['POST'])
def api_login():
    data = request.get_json()
    email = data.get('email', '').strip()
    senha = data.get('password', '').strip()

    db = get_db()
    user = db.execute(
        'SELECT id, nome, email FROM usuario WHERE email = ? AND senha = ?',
        (email, senha)
    ).fetchone()

    if user:
        return jsonify({'ok': True, 'user': dict(user)})
    return jsonify({'ok': False, 'message': 'E-mail ou senha incorretos.'}), 401

# ─────────────────────────────────────────
# API – Produtos (CRUD completo)
# ─────────────────────────────────────────
@app.route('/api/produtos', methods=['GET'])
def get_produtos():
    db = get_db()
    rows = db.execute('SELECT * FROM produto ORDER BY nome').fetchall()
    return jsonify([dict(r) for r in rows])

@app.route('/api/produtos', methods=['POST'])
def create_produto():
    data = request.get_json()
    db = get_db()
    cur = db.execute(
        'INSERT INTO produto (nome, preco, quantidade, categoria) VALUES (?, ?, ?, ?)',
        (data['nome'], float(data['preco']), int(data['quantidade']), data.get('categoria', 'Tradicional'))
    )
    db.commit()
    return jsonify({'ok': True, 'id': cur.lastrowid}), 201

@app.route('/api/produtos/<int:pid>', methods=['PUT'])
def update_produto(pid):
    data = request.get_json()
    db = get_db()
    db.execute(
        'UPDATE produto SET nome=?, preco=?, quantidade=?, categoria=? WHERE id=?',
        (data['nome'], float(data['preco']), int(data['quantidade']), data.get('categoria', 'Tradicional'), pid)
    )
    db.commit()
    return jsonify({'ok': True})

@app.route('/api/produtos/<int:pid>', methods=['DELETE'])
def delete_produto(pid):
    db = get_db()
    db.execute('DELETE FROM produto WHERE id = ?', (pid,))
    db.commit()
    return jsonify({'ok': True})

# ─────────────────────────────────────────
# API – Clientes (CRUD completo)
# ─────────────────────────────────────────
@app.route('/api/clientes', methods=['GET'])
def get_clientes():
    db = get_db()
    rows = db.execute('SELECT * FROM cliente ORDER BY nome').fetchall()
    return jsonify([dict(r) for r in rows])

@app.route('/api/clientes', methods=['POST'])
def create_cliente():
    data = request.get_json()
    db = get_db()
    cur = db.execute(
        'INSERT INTO cliente (nome, contato) VALUES (?, ?)',
        (data['nome'], data['contato'])
    )
    db.commit()
    return jsonify({'ok': True, 'id': cur.lastrowid}), 201

@app.route('/api/clientes/<int:cid>', methods=['PUT'])
def update_cliente(cid):
    data = request.get_json()
    db = get_db()
    db.execute(
        'UPDATE cliente SET nome=?, contato=? WHERE id=?',
        (data['nome'], data['contato'], cid)
    )
    db.commit()
    return jsonify({'ok': True})

@app.route('/api/clientes/<int:cid>', methods=['DELETE'])
def delete_cliente(cid):
    db = get_db()
    db.execute('DELETE FROM cliente WHERE id = ?', (cid,))
    db.commit()
    return jsonify({'ok': True})

# ─────────────────────────────────────────
# API – Vendas
# ─────────────────────────────────────────
@app.route('/api/vendas', methods=['GET'])
def get_vendas():
    db = get_db()
    rows = db.execute('''
        SELECT v.id, v.data, v.quantidade, v.total,
               c.id AS cliente_id, c.nome AS cliente_nome,
               p.id AS produto_id, p.nome AS produto_nome
        FROM venda v
        JOIN cliente c ON c.id = v.cliente_id
        JOIN produto p ON p.id = v.produto_id
        ORDER BY v.id DESC
    ''').fetchall()
    return jsonify([dict(r) for r in rows])

@app.route('/api/vendas', methods=['POST'])
def create_venda():
    data = request.get_json()
    cliente_id = int(data['cliente_id'])
    produto_id = int(data['produto_id'])
    qtd        = int(data['quantidade'])

    db = get_db()

    produto = db.execute('SELECT * FROM produto WHERE id = ?', (produto_id,)).fetchone()
    if not produto:
        return jsonify({'ok': False, 'message': 'Produto não encontrado.'}), 404
    if produto['quantidade'] < qtd:
        return jsonify({'ok': False, 'message': f"Estoque insuficiente! Disponível: {produto['quantidade']}"}), 400

    total = round(produto['preco'] * qtd, 2)
    data_str = datetime.now().strftime('%d/%m/%Y %H:%M:%S')

    db.execute(
        'INSERT INTO venda (data, cliente_id, produto_id, quantidade, total) VALUES (?, ?, ?, ?, ?)',
        (data_str, cliente_id, produto_id, qtd, total)
    )
    db.execute(
        'UPDATE produto SET quantidade = quantidade - ? WHERE id = ?',
        (qtd, produto_id)
    )
    db.commit()
    return jsonify({'ok': True, 'total': total}), 201

# ─────────────────────────────────────────
# API – Dashboard (estatísticas)
# ─────────────────────────────────────────
@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    db = get_db()

    total_vendas = db.execute('SELECT COALESCE(SUM(total), 0) AS val FROM venda').fetchone()['val']
    total_produtos = db.execute('SELECT COUNT(*) AS val FROM produto').fetchone()['val']
    total_estoque = db.execute('SELECT COALESCE(SUM(quantidade), 0) AS val FROM produto').fetchone()['val']

    top = db.execute('''
        SELECT p.nome, SUM(v.quantidade) AS total_qtd
        FROM venda v JOIN produto p ON p.id = v.produto_id
        GROUP BY p.id ORDER BY total_qtd DESC LIMIT 1
    ''').fetchone()
    top_product = top['nome'] if top else '-'

    return jsonify({
        'total_vendas': total_vendas,
        'total_produtos': total_produtos,
        'total_estoque': total_estoque,
        'top_product': top_product
    })

# ─────────────────────────────────────────
# Inicialização
# ─────────────────────────────────────────
init_db()

if __name__ == '__main__':
    port  = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_ENV') != 'production'
    app.run(host='0.0.0.0', port=port, debug=debug)
