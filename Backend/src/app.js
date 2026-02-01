const tasks = [];
const express = require('express');
const cors = require('cors');
const tasksRoutes = require('./routes/tasks');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.use('/tasks', tasksRoutes);

// rota de teste
app.get('/', (req, res) => {
  res.json({ message: 'API de tarefas rodando 🚀' });
});

app.get('/tasks', (req, res) => {
  res.json(tasks);
});

app.put('/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const task = tasks.find(t => t.id == id);

  if (!task) {
    return res.status(404).json({ error: 'Tarefa não encontrada' });
  }

  task.status = status;

  res.json(task);
});

app.delete('/tasks/:id', (req, res) => {
  const { id } = req.params;

  const index = tasks.findIndex(t => t.id == id);

  if (index === -1) {
    return res.status(404).json({ error: 'Tarefa não encontrada' });
  }

  tasks.splice(index, 1);

  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});