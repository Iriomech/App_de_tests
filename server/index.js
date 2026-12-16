const express = require('express');
const path = require('path');
const questions = require('./data/questions.json');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

const TOPIC_NAMES = {
  senales: 'Señales',
  velocidad: 'Velocidad y distancias',
  prioridad: 'Adelantamientos y prioridad',
  alcohol: 'Alcohol, drogas y distracciones',
  seguridad: 'Seguridad y cinturón',
  alumbrado: 'Alumbrado',
  estacionamiento: 'Estacionamiento',
  documentacion: 'Documentación y puntos',
  auxilios: 'Primeros auxilios',
  medioambiente: 'Medio ambiente y conducción eficiente',
};

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const withoutAnswer = ({ correct, explanation, ...q }) => q;

app.get('/api/topics', (req, res) => {
  const topics = Object.entries(TOPIC_NAMES).map(([id, name]) => ({
    id,
    name,
    count: questions.filter((q) => q.topic === id).length,
  }));
  res.json({ topics, total: questions.length });
});

app.get('/api/questions', (req, res) => {
  const { topic } = req.query;
  const list = topic ? questions.filter((q) => q.topic === topic) : questions;
  res.json({ questions: shuffle(list) });
});

app.get('/api/exam', (req, res) => {
  const exam = shuffle(questions).slice(0, 30).map(withoutAnswer);
  res.json({ questions: exam, total: exam.length, maxErrors: 3, minutes: 30 });
});

app.post('/api/exam/grade', (req, res) => {
  const answers = (req.body && req.body.answers) || {};
  const results = Object.entries(answers).map(([id, selected]) => {
    const q = questions.find((item) => item.id === Number(id));
    if (!q) return null;
    return {
      id: q.id,
      topic: q.topic,
      question: q.question,
      options: q.options,
      selected,
      correct: q.correct,
      explanation: q.explanation,
      isCorrect: selected === q.correct,
    };
  }).filter(Boolean);
  const errors = results.filter((r) => !r.isCorrect).length;
  res.json({ results, errors, total: results.length, passed: errors <= 3 });
});

// En producción, Express sirve el build de React.
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
