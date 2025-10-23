from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
from sqlite3 import Error

app = Flask(__name__, static_folder='static', static_url_path='')
CORS(app)
DB_FILE = 'banco.db'

# utilitário para conexão
def conectar():
    con = sqlite3.connect(DB_FILE)
    con.row_factory = sqlite3.Row
    return con

# cria tabela produtos
def criar_tabela():
    con = conectar()
    cur = con.cursor()
    cur.execute('''
    CREATE TABLE IF NOT EXISTS produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        quantidade INTEGER NOT NULL DEFAULT 0
    )
    ''')
    con.commit()
    con.close()

criar_tabela()

@app.route('/')
def index():
    # serve o index.html da pasta static
    return app.send_static_file('index.html')

# listar todos os produtos
@app.route('/produtos', methods=['GET'])
def listar_produtos():
    con = conectar()
    cur = con.cursor()
    cur.execute('SELECT id, nome, quantidade FROM produtos')
    rows = cur.fetchall()
    produtos = [dict(row) for row in rows]
    con.close()
    return jsonify(produtos)

# adicionar um produto
@app.route('/produtos', methods=['POST'])
def adicionar_produto():
    data = request.get_json() or {}
    nome = data.get('nome')
    quantidade = data.get('quantidade', 0)
    if not nome:
        return jsonify({'error': 'Campo nome é obrigatório.'}), 400
    try:
        quantidade = int(quantidade)
    except (ValueError, TypeError):
        return jsonify({'error': 'Quantidade deve ser um número inteiro.'}), 400

    con = conectar()
    cur = con.cursor()
    cur.execute('INSERT INTO produtos (nome, quantidade) VALUES (?, ?)', (nome, quantidade))
    con.commit()
    novo_id = cur.lastrowid
    con.close()
    return jsonify({'mensagem': 'Produto adicionado', 'id': novo_id}), 201

# atualizar um produto
@app.route('/produtos/<int:produto_id>', methods=['PUT'])
def atualizar_produto(produto_id):
    data = request.get_json() or {}
    nome = data.get('nome')
    quantidade = data.get('quantidade')
    if nome is None and quantidade is None:
        return jsonify({'error': 'Nenhum campo para atualizar.'}), 400
    if quantidade is not None:
        try:
            quantidade = int(quantidade)
        except (ValueError, TypeError):
            return jsonify({'error': 'Quantidade deve ser um número inteiro.'}), 400

    con = conectar()
    cur = con.cursor()
    # verifica existência
    cur.execute('SELECT id FROM produtos WHERE id = ?', (produto_id,))
    if cur.fetchone() is None:
        con.close()
        return jsonify({'error': 'Produto não encontrado.'}), 404

    # atualiza somente os campos fornecidos
    if nome is not None and quantidade is not None:
        cur.execute('UPDATE produtos SET nome = ?, quantidade = ? WHERE id = ?', (nome, quantidade, produto_id))
    elif nome is not None:
        cur.execute('UPDATE produtos SET nome = ? WHERE id = ?', (nome, produto_id))
    else:
        cur.execute('UPDATE produtos SET quantidade = ? WHERE id = ?', (quantidade, produto_id))

    con.commit()
    con.close()
    return jsonify({'mensagem': 'Produto atualizado.'})

# deletar um produto
@app.route('/produtos/<int:produto_id>', methods=['DELETE'])
def deletar_produto(produto_id):
    con = conectar()
    cur = con.cursor()
    cur.execute('SELECT id FROM produtos WHERE id = ?', (produto_id,))
    if cur.fetchone() is None:
        con.close()
        return jsonify({'error': 'Produto não encontrado.'}), 404
    cur.execute('DELETE FROM produtos WHERE id = ?', (produto_id,))
    con.commit()
    con.close()
    return jsonify({'mensagem': 'Produto excluído.'})

if __name__ == '__main__':
    app.run(debug=True)
