const API_URL = 'http://localhost:3000/tasks';

// Seleção de Elementos
const form = document.getElementById('task-form');
const list = document.getElementById('task-list');
const inputTitulo = document.getElementById('titulo');
const inputDescricao = document.getElementById('descricao'); // Faltava definir este
const btnAdicionar = form.querySelector('button');
const msgErro = document.getElementById('error-message');
const msgSucesso = document.getElementById('success-message');
const estadoVazio = document.getElementById('empty-state');

let filtroAtual = 'todas';
let isLoading = false;

// --- INICIALIZAÇÃO ---
carregarTarefas();

// --- EVENTOS ---

// Unificamos o Submit em um único lugar
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  
  const titulo = inputTitulo.value.trim();
  const descricao = inputDescricao.value.trim();

  // Validação (Feedback de Erro)
  if (titulo.length < 3) {
    mostrarFeedback('error-message', "⚠️ O título deve ter pelo menos 3 caracteres");
    return;
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo, descricao, status: 'pendente' })
    });

    if (response.ok) {
      form.reset();
      mostrarFeedback('success-message', "✅ Tarefa adicionada com sucesso!");
      carregarTarefas();
    }
  } catch (error) {
    mostrarFeedback('error-message', "❌ Erro ao conectar com o servidor.");
  }
});


// --- FUNÇÕES PRINCIPAIS ---

async function carregarTarefas() {
  try {
    isLoading = true;
    renderizarLoading();

    const response = await fetch(API_URL);
    let tasks = await response.json();

    if (filtroAtual !== 'todas') {
      tasks = tasks.filter(t => t.status === filtroAtual);
    }

    isLoading = false;
    renderizarLista(tasks);
    atualizarEstadoVazio(tasks);
  } catch (error) {
    console.error("Erro ao carregar:", error);
  }
}

function renderizarLista(tasks) {
  list.innerHTML = '';

  tasks.forEach(task => {
    const li = document.createElement('li');
    li.classList.add(task.status);

    li.innerHTML = `
      <div class="task-header">
        <strong>${task.titulo}</strong>
        <span class="status">${task.status}</span>
      </div>

      <p>${task.descricao}</p>

      <div class="actions">
        ${
          task.status === 'pendente'
            ? `<button class="btn-concluir" data-id="${task.id}">✅</button>`
            : ''
        }
        <button class="btn-deletar" data-id="${task.id}">🗑️</button>
      </div>
    `;

    list.appendChild(li);
  });
}

// --- FUNÇÕES DE FEEDBACK (O que não estava funcionando) ---

function mostrarFeedback(idElemento, mensagem) {
  const elemento = document.getElementById(idElemento);
  if (!elemento) return;

  elemento.textContent = mensagem;
  elemento.classList.remove('hidden');
  
  // Garante que a mensagem suma após 3 segundos
  setTimeout(() => {
    elemento.classList.add('hidden');
  }, 3000);
}

function atualizarEstadoVazio(tasks) {
  if (tasks.length === 0) {
    estadoVazio.classList.remove('hidden');
  } else {
    estadoVazio.classList.add('hidden');
  }
}

function renderizarLoading() {
  if (isLoading) {
    list.innerHTML = "<li class='state'>⏳ Carregando tarefas...</li>";
  }
}

function validarFormulario() {
  const tituloValido = inputTitulo.value.trim().length >= 3;
  const descricaoValida = inputDescricao.value.trim().length >= 3;

  btnAdicionar.disabled = !(tituloValido && descricaoValida);
}

inputTitulo.addEventListener("input", validarFormulario);
inputDescricao.addEventListener("input", validarFormulario);

list.addEventListener("click", (e) => {
  if (e.target.classList.contains("btn-concluir")) {
    const id = Number(e.target.dataset.id);
    concluirTarefa(id);
  }

  if (e.target.classList.contains("btn-deletar")) {
    const id = Number(e.target.dataset.id);
    deletarTarefa(id);
  }
});

// --- AÇÕES DA TAREFA ---

async function concluirTarefa(id) {
  await fetch(`${API_URL}/${id}`, {
    method: 'PUT', // Usar PATCH é melhor para atualizar apenas um campo
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'concluida' })
  });
  carregarTarefas();
}

async function deletarTarefa(id) {
  await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  carregarTarefas();
}

function setFiltro(filtro) {
  filtroAtual = filtro;
  carregarTarefas();
}