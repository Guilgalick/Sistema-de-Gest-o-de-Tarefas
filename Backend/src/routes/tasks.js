const express = require('express');
const router = express.Router();

// "Banco de dados" em memória
let tasks = [];

// GET /tasks → listar tarefas
router.get('/', (req, res) => {
  res.json(tasks);
});

// POST /tasks → criar tarefa
router.post('/', (req, res) => {
  const { titulo, descricao } = req.body;

  if (!titulo) {
    return res.status(400).json({ error: 'Título é obrigatório' });
  }

  const newTask = {
    id: Date.now(),
    titulo,
    descricao: descricao || '',
    status: 'pendente',
    dataCriacao: new Date()
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

// PUT /tasks/:id → editar tarefa
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { titulo, descricao, status } = req.body;

  const task = tasks.find(t => t.id == id);

  if (!task) {
    return res.status(404).json({ error: 'Tarefa não encontrada' });
  }

  if (titulo !== undefined) task.titulo = titulo;
  if (descricao !== undefined) task.descricao = descricao;
  if (status !== undefined) task.status = status;

  res.json(task);
});

// DELETE /tasks/:id → excluir tarefa
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  tasks = tasks.filter(t => t.id != id);
  res.status(204).send();
});

module.exports = router;