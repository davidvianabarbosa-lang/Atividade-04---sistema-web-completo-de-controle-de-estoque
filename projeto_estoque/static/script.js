const apiBase = '/produtos';

// DOM
const tabelaBody = document.querySelector('#tabela-produtos tbody');
const formAdicionar = document.getElementById('form-adicionar');
const inputNome = document.getElementById('nome');
const inputQuantidade = document.getElementById('quantidade');
const btnLimpar = document.getElementById('limpar');

const modal = document.getElementById('modal-editar');
const formEditar = document.getElementById('form-editar');
const editId = document.getElementById('edit-id');
const editNome = document.getElementById('edit-nome');
const editQuantidade = document.getElementById('edit-quantidade');
const btnCancelarEdicao = document.getElementById('cancelar-edicao');

// helpers
function formatRow(produto){
  return `
    <tr data-id="${produto.id}">
      <td>${produto.id}</td>
      <td>${produto.nome}</td>
      <td>${produto.quantidade}</td>
      <td class="actions">
        <button class="editar" data-id="${produto.id}">Editar</button>
        <button class="excluir" data-id="${produto.id}">Excluir</button>
      </td>
    </tr>
  `;
}

async function carregarProdutos(){
  tabelaBody.innerHTML = '<tr><td colspan="4">Carregando...</td></tr>';
  try{
    const res = await fetch(apiBase);
    const dados = await res.json();
    if(!Array.isArray(dados)) throw new Error('Resposta inesperada do servidor');
    if(dados.length === 0){
      tabelaBody.innerHTML = '<tr><td colspan="4">Nenhum produto cadastrado.</td></tr>';
      return;
    }
    tabelaBody.innerHTML = dados.map(formatRow).join('');
  }catch(err){
    tabelaBody.innerHTML = `<tr><td colspan="4">Erro ao carregar produtos: ${err.message}</td></tr>`;
  }
}

// Validação
function validarProduto(nome, quantidade){
  if(!nome) return 'O nome é obrigatório.';
  if(isNaN(quantidade) || quantidade < 0) return 'Quantidade inválida.';
  return null;
}

// Adicionar produto
formAdicionar.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nome = inputNome.value.trim();
  const quantidade = parseInt(inputQuantidade.value, 10);
  const erro = validarProduto(nome, quantidade);
  if(erro) return alert(erro);

  try{
    const res = await fetch(apiBase, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({nome, quantidade})
    });
    if(!res.ok) throw new Error('Erro ao adicionar produto');
    carregarProdutos();
    inputNome.value = '';
    inputQuantidade.value = '';
  }catch(err){
    alert(err.message);
  }
});

// Botão limpar
btnLimpar.addEventListener('click', () => {
  inputNome.value = '';
  inputQuantidade.value = '';
});

// Editar ou excluir
tabelaBody.addEventListener('click', async (e) => {
  const target = e.target;
  const id = target.dataset.id;

  if(target.classList.contains('excluir')){
    if(!confirm('Tem certeza que deseja excluir?')) return;
    try{
      const res = await fetch(`${apiBase}/${id}`, { method: 'DELETE' });
      if(!res.ok) throw new Error('Erro ao excluir produto');
      carregarProdutos();
    }catch(err){
      alert(err.message);
    }
  }

  if(target.classList.contains('editar')){
    const tr = target.closest('tr');
    editId.value = id;
    editNome.value = tr.children[1].textContent;
    editQuantidade.value = tr.children[2].textContent;
    modal.classList.remove('hidden');
  }
});

// Cancelar edição
btnCancelarEdicao.addEventListener('click', () => {
  modal.classList.add('hidden');
});

// Confirmar edição
formEditar.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = editId.value;
  const nome = editNome.value.trim();
  const quantidade = parseInt(editQuantidade.value, 10);
  const erro = validarProduto(nome, quantidade);
  if(erro) return alert(erro);

  try{
    const res = await fetch(`${apiBase}/${id}`, {
      method: 'PUT',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({nome, quantidade})
    });
    if(!res.ok) throw new Error('Erro ao atualizar produto');
    modal.classList.add('hidden');
    carregarProdutos();
  }catch(err){
    alert(err.message);
  }
});

// Inicialização
carregarProdutos();
