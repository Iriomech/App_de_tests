import { useEffect, useRef, useState } from 'react';
import Signals from './Signals.jsx';

const STORAGE_KEY = 'teorico-progreso-v1';

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { history: [], failed: {} };
  } catch {
    return { history: [], failed: {} };
  }
}

function saveProgress(p) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

export default function App() {
  const [view, setView] = useState('inicio');
  const [topics, setTopics] = useState([]);
  const [total, setTotal] = useState(0);
  const [progress, setProgress] = useState(loadProgress);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/topics')
      .then((r) => r.json())
      .then((d) => { setTopics(d.topics); setTotal(d.total); })
      .catch(() => setError('No se pudo conectar con el servidor. ¿Está arrancado con npm run dev?'));
  }, []);

  useEffect(() => { saveProgress(progress); }, [progress]);

  const recordAnswer = (id, isCorrect) => {
    setProgress((p) => {
      const failed = { ...p.failed };
      if (isCorrect) {
        if (failed[id]) {
          failed[id] = { ...failed[id], streak: (failed[id].streak || 0) + 1 };
          if (failed[id].streak >= 2) delete failed[id];
        }
      } else {
        failed[id] = { streak: 0 };
      }
      return { ...p, failed };
    });
  };

  const failedIds = Object.keys(progress.failed).map(Number);
  const exams = progress.history;
  const passed = exams.filter((e) => e.passed).length;
  const avgErrors = exams.length
    ? (exams.reduce((s, e) => s + e.errors, 0) / exams.length).toFixed(1)
    : '—';

  return (
    <div className="app">
      <header>
        <h1>🚗 Teórico de conducir</h1>
        <p>Permiso B · España</p>
      </header>

      {error && <p className="error">{error}</p>}

      {view === 'inicio' && (
        <main>
          <section className="stats">
            <div className="stat"><strong>{total}</strong><span>preguntas</span></div>
            <div className="stat"><strong>{exams.length}</strong><span>exámenes hechos</span></div>
            <div className="stat"><strong>{passed}</strong><span>aprobados</span></div>
            <div className="stat"><strong>{avgErrors}</strong><span>fallos de media</span></div>
            <div className="stat"><strong>{failedIds.length}</strong><span>fallos por repasar</span></div>
          </section>

          <button className="big" onClick={() => setView('examen')}>
            📝 Hacer un examen (30 preguntas · 30 min · máx. 3 fallos)
          </button>

          <h2>Práctica por temas</h2>
          <div className="topics">
            {topics.map((t) => (
              <button key={t.id} onClick={() => setView(`practica:${t.id}`)}>
                {t.name} <small>({t.count})</small>
              </button>
            ))}
          </div>

          <button
            className="big secondary"
            disabled={!failedIds.length}
            onClick={() => setView('repaso')}
          >
            🔁 Repasar mis fallos ({failedIds.length})
          </button>

          <button className="big secondary" onClick={() => setView('senales')}>
            🚸 Galería de señales
          </button>

          {exams.length > 0 && (
            <>
              <h2>Últimos exámenes</h2>
              <ul className="history">
                {[...exams].reverse().slice(0, 8).map((e, i) => (
                  <li key={i}>
                    {new Date(e.date).toLocaleString('es-ES')} — {e.errors} fallos de {e.total}{' '}
                    <b className={e.passed ? 'ok' : 'ko'}>{e.passed ? 'APROBADO' : 'SUSPENSO'}</b>
                  </li>
                ))}
              </ul>
            </>
          )}
        </main>
      )}

      {view === 'examen' && (
        <Exam
          onExit={() => setView('inicio')}
          onFinish={(result) => {
            result.results.forEach((r) => recordAnswer(r.id, r.isCorrect));
            setProgress((p) => ({
              ...p,
              history: [...p.history, {
                date: Date.now(), errors: result.errors, total: result.total, passed: result.passed,
              }],
            }));
          }}
        />
      )}

      {view.startsWith('practica:') && (
        <Practice
          topic={view.split(':')[1]}
          topicName={topics.find((t) => t.id === view.split(':')[1])?.name}
          onExit={() => setView('inicio')}
          recordAnswer={recordAnswer}
        />
      )}

      {view === 'senales' && <Signals onExit={() => setView('inicio')} />}

      {view === 'repaso' && (
        <Practice
          onlyIds={failedIds}
          topicName="Repaso de fallos"
          onExit={() => setView('inicio')}
          recordAnswer={recordAnswer}
        />
      )}
    </div>
  );
}

function Exam({ onExit, onFinish }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [seconds, setSeconds] = useState(30 * 60);
  const [result, setResult] = useState(null);
  const finished = useRef(false);

  useEffect(() => {
    fetch('/api/exam').then((r) => r.json()).then((d) => setQuestions(d.questions));
  }, []);

  const finish = async () => {
    if (finished.current) return;
    finished.current = true;
    const full = {};
    questions.forEach((q) => { full[q.id] = answers[q.id] ?? -1; });
    const r = await fetch('/api/exam/grade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: full }),
    });
    const data = await r.json();
    setResult(data);
    onFinish(data);
  };

  useEffect(() => {
    if (result || !questions.length) return;
    const t = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [result, questions.length]);

  useEffect(() => { if (seconds <= 0 && questions.length) finish(); }, [seconds]);

  if (!questions.length) return <p>Cargando examen…</p>;

  if (result) {
    return (
      <main>
        <h2 className={result.passed ? 'ok' : 'ko'}>
          {result.passed ? '🎉 ¡Aprobado!' : '😞 Suspenso'} — {result.errors} fallos de {result.total}
        </h2>
        {result.results.filter((r) => !r.isCorrect).map((r) => (
          <div key={r.id} className="card">
            <p><b>{r.question}</b></p>
            <p>Tu respuesta: {r.selectedId >= 0 ? r.options.find((o) => o.id === r.selectedId)?.text : '(en blanco)'}</p>
            <p className="ok">Correcta: {r.options.find((o) => o.id === r.correctId)?.text}</p>
            <p className="explain">{r.explanation}</p>
          </div>
        ))}
        {result.errors === 0 && <p>¡Examen perfecto, sin fallos!</p>}
        <button className="big" onClick={onExit}>Volver al inicio</button>
      </main>
    );
  }

  const q = questions[current];
  const mm = String(Math.floor(Math.max(seconds, 0) / 60)).padStart(2, '0');
  const ss = String(Math.max(seconds, 0) % 60).padStart(2, '0');
  const answered = Object.keys(answers).length;

  return (
    <main>
      <div className="exam-head">
        <span>⏱ {mm}:{ss}</span>
        <span>Pregunta {current + 1} de {questions.length} · respondidas {answered}</span>
      </div>
      <div className="navigator">
        {questions.map((item, i) => (
          <button
            key={item.id}
            className={`${i === current ? 'current' : ''} ${answers[item.id] !== undefined ? 'done' : ''}`}
            onClick={() => setCurrent(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="card">
        <p className="question">{q.question}</p>
        {q.options.map((opt, i) => (
          <button
            key={opt.id}
            className={`option ${answers[q.id] === opt.id ? 'selected' : ''}`}
            onClick={() => setAnswers({ ...answers, [q.id]: opt.id })}
          >
            {'ABC'[i]}. {opt.text}
          </button>
        ))}
      </div>
      <div className="row">
        <button disabled={current === 0} onClick={() => setCurrent(current - 1)}>← Anterior</button>
        <button disabled={current === questions.length - 1} onClick={() => setCurrent(current + 1)}>Siguiente →</button>
        <button
          className="danger"
          onClick={() => {
            const blanks = questions.length - answered;
            if (window.confirm(`¿Entregar el examen?${blanks ? ` Te quedan ${blanks} en blanco.` : ''}`)) finish();
          }}
        >
          Entregar
        </button>
      </div>
      <button className="link" onClick={onExit}>Abandonar examen</button>
    </main>
  );
}

function Practice({ topic, onlyIds, topicName, onExit, recordAnswer }) {
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState({ ok: 0, ko: 0 });

  useEffect(() => {
    const url = topic ? `/api/questions?topic=${topic}` : '/api/questions';
    fetch(url)
      .then((r) => r.json())
      .then((d) => setQuestions(onlyIds ? d.questions.filter((q) => onlyIds.includes(q.id)) : d.questions));
  }, []);

  if (!questions.length) return <p>Cargando preguntas…</p>;
  if (current >= questions.length) {
    return (
      <main>
        <h2>Fin de la práctica</h2>
        <p>Aciertos: {score.ok} · Fallos: {score.ko}</p>
        <button className="big" onClick={onExit}>Volver al inicio</button>
      </main>
    );
  }

  const q = questions[current];
  const choose = (optionId) => {
    if (selected !== null) return;
    setSelected(optionId);
    const isCorrect = optionId === q.correctId;
    recordAnswer(q.id, isCorrect);
    setScore((s) => ({ ok: s.ok + (isCorrect ? 1 : 0), ko: s.ko + (isCorrect ? 0 : 1) }));
  };

  return (
    <main>
      <h2>{topicName}</h2>
      <p>Pregunta {current + 1} de {questions.length} · ✅ {score.ok} ❌ {score.ko}</p>
      <div className="card">
        <p className="question">{q.question}</p>
        {q.options.map((opt, i) => {
          let cls = 'option';
          if (selected !== null) {
            if (opt.id === q.correctId) cls += ' correct';
            else if (opt.id === selected) cls += ' wrong';
          }
          return (
            <button key={opt.id} className={cls} onClick={() => choose(opt.id)}>
              {'ABC'[i]}. {opt.text}
            </button>
          );
        })}
        {selected !== null && (
          <>
            <p className={selected === q.correctId ? 'ok' : 'ko'}>
              {selected === q.correctId ? '✅ ¡Correcto!' : '❌ Incorrecto'}
            </p>
            <p className="explain">{q.explanation}</p>
            <button className="big" onClick={() => { setSelected(null); setCurrent(current + 1); }}>
              Siguiente →
            </button>
          </>
        )}
      </div>
      <button className="link" onClick={onExit}>Volver al inicio</button>
    </main>
  );
}
