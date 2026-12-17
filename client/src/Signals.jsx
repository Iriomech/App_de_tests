import { useState } from 'react';

// Galería de señales españolas dibujadas con SVG por código (sin imágenes
// externas). Cada tarjeta se gira al tocarla: delante la señal, detrás el
// nombre y el significado.

const RED = '#d22630';
const BLUE = '#0057a8';
const BLACK = '#1c2733';
const YELLOW = '#f7b500';
const WHITE = '#fff';

const Circle = ({ fill = WHITE, stroke = RED, width = 11, children }) => (
  <>
    <circle cx="50" cy="50" r="44" fill={fill} stroke={stroke} strokeWidth={width} />
    {children}
  </>
);

const Triangle = ({ fill = WHITE, children }) => (
  <>
    <path d="M50 8 L94 86 L6 86 Z" fill={fill} stroke={RED} strokeWidth="9" strokeLinejoin="round" />
    {children}
  </>
);

const BlueSquare = ({ children }) => (
  <>
    <rect x="8" y="8" width="84" height="84" rx="8" fill={BLUE} />
    {children}
  </>
);

const Arrow = ({ rotate = 0, color = WHITE }) => (
  <g transform={`rotate(${rotate} 50 50)`}>
    <path d="M50 24 L68 46 L57 46 L57 76 L43 76 L43 46 L32 46 Z" fill={color} />
  </g>
);

const Car = ({ x = 50, y = 56, color = BLACK, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
    <path d="M-20 8 L-16 -6 Q-15 -10 -10 -10 L10 -10 Q15 -10 16 -6 L20 8 L20 14 L14 14 L14 10 L-14 10 L-14 14 L-20 14 Z" />
    <rect x="-11" y="-8" width="22" height="7" fill={WHITE} opacity="0.85" />
  </g>
);

const Person = ({ x = 50, y = 50, color = BLACK, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={color} strokeWidth="6" strokeLinecap="round" fill="none">
    <circle cx="2" cy="-22" r="6" fill={color} stroke="none" />
    <path d="M0 -15 L-3 2 M-3 2 L-12 20 M-3 2 L8 12 L7 24 M0 -11 L-13 -3 M0 -11 L13 -6" />
  </g>
);

export const SIGNS = [
  {
    id: 'stop', name: 'STOP', category: 'Prioridad',
    meaning: 'Detención obligatoria: hay que parar siempre y ceder el paso, aunque la vía parezca libre.',
    art: (
      <>
        <polygon points="35,6 65,6 94,35 94,65 65,94 35,94 6,65 6,35" fill={RED} stroke={WHITE} strokeWidth="3" />
        <text x="50" y="59" textAnchor="middle" fontSize="24" fontWeight="800" fill={WHITE} fontFamily="Arial, sans-serif">STOP</text>
      </>
    ),
  },
  {
    id: 'ceda', name: 'Ceda el paso', category: 'Prioridad',
    meaning: 'Hay que ceder el paso a los vehículos de la vía a la que te incorporas o que cruza; parar solo si es necesario.',
    art: <path d="M8 14 L92 14 L50 90 Z" fill={WHITE} stroke={RED} strokeWidth="11" strokeLinejoin="round" />,
  },
  {
    id: 'prioridad', name: 'Calzada con prioridad', category: 'Prioridad',
    meaning: 'Circulas por una vía con prioridad en las próximas intersecciones, hasta la señal de fin de prioridad.',
    art: (
      <>
        <rect x="24" y="24" width="52" height="52" rx="6" transform="rotate(45 50 50)" fill={WHITE} stroke={BLACK} strokeWidth="2" />
        <rect x="33" y="33" width="34" height="34" rx="4" transform="rotate(45 50 50)" fill={YELLOW} />
      </>
    ),
  },
  {
    id: 'prohibido-circular', name: 'Circulación prohibida', category: 'Prohibición',
    meaning: 'Prohibida la circulación de toda clase de vehículos en ambos sentidos.',
    art: <Circle />,
  },
  {
    id: 'direccion-prohibida', name: 'Entrada prohibida', category: 'Prohibición',
    meaning: 'Prohibido entrar: es el sentido contrario al de la circulación. La famosa señal de «dirección prohibida».',
    art: (
      <Circle fill={RED} stroke={RED}>
        <rect x="20" y="42" width="60" height="16" rx="3" fill={WHITE} />
      </Circle>
    ),
  },
  {
    id: 'limite-50', name: 'Velocidad máxima 50', category: 'Prohibición',
    meaning: 'Prohibido circular a más de 50 km/h desde la señal hasta que otra la modifique o acabe la prohibición.',
    art: (
      <Circle>
        <text x="50" y="64" textAnchor="middle" fontSize="40" fontWeight="800" fill={BLACK} fontFamily="Arial, sans-serif">50</text>
      </Circle>
    ),
  },
  {
    id: 'prohibido-adelantar', name: 'Adelantamiento prohibido', category: 'Prohibición',
    meaning: 'Prohibido adelantar a vehículos de motor de más de dos ruedas. El coche rojo es el que no puede adelantar.',
    art: (
      <Circle>
        <Car x={36} y={52} color={BLACK} scale={0.85} />
        <Car x={64} y={52} color={RED} scale={0.85} />
      </Circle>
    ),
  },
  {
    id: 'prohibido-estacionar', name: 'Estacionamiento prohibido', category: 'Prohibición',
    meaning: 'Prohibido estacionar en ese lado de la calzada; sí se puede parar brevemente sin abandonar el vehículo.',
    art: (
      <Circle fill={BLUE}>
        <line x1="24" y1="76" x2="76" y2="24" stroke={RED} strokeWidth="10" />
      </Circle>
    ),
  },
  {
    id: 'prohibido-parar', name: 'Parada y estacionamiento prohibidos', category: 'Prohibición',
    meaning: 'Prohibido tanto parar como estacionar en ese lado de la calzada.',
    art: (
      <Circle fill={BLUE}>
        <line x1="24" y1="24" x2="76" y2="76" stroke={RED} strokeWidth="10" />
        <line x1="24" y1="76" x2="76" y2="24" stroke={RED} strokeWidth="10" />
      </Circle>
    ),
  },
  {
    id: 'sentido-obligatorio', name: 'Sentido obligatorio', category: 'Obligación',
    meaning: 'Obligación de seguir la dirección de la flecha (en este caso, girar a la derecha).',
    art: (
      <Circle fill={BLUE} stroke={BLUE}>
        <Arrow rotate={90} />
      </Circle>
    ),
  },
  {
    id: 'rotonda', name: 'Intersección de sentido giratorio obligatorio', category: 'Obligación',
    meaning: 'En la glorieta hay que circular en el sentido de las flechas (antihorario) y ceder el paso a quien ya está dentro.',
    art: (
      <Circle fill={BLUE} stroke={BLUE}>
        {[0, 120, 240].map((a) => (
          <g key={a} transform={`rotate(${a} 50 50)`}>
            <path d="M50 18 A32 32 0 0 1 78 66" fill="none" stroke={WHITE} strokeWidth="7" />
            <path d="M78 78 L68 60 L86 58 Z" fill={WHITE} />
          </g>
        ))}
      </Circle>
    ),
  },
  {
    id: 'paso-peatones-peligro', name: 'Paso para peatones (peligro)', category: 'Peligro',
    meaning: 'Avisa de la proximidad de un paso para peatones: reduce la velocidad y prepárate para detenerte.',
    art: (
      <Triangle>
        <Person x={50} y={58} scale={0.95} />
      </Triangle>
    ),
  },
  {
    id: 'semaforo', name: 'Semáforos', category: 'Peligro',
    meaning: 'Avisa de la proximidad de un semáforo, útil cuando no se ve con antelación suficiente.',
    art: (
      <Triangle>
        <rect x="41" y="36" width="18" height="42" rx="4" fill={BLACK} />
        <circle cx="50" cy="45" r="5.5" fill={RED} />
        <circle cx="50" cy="57" r="5.5" fill={YELLOW} />
        <circle cx="50" cy="69" r="5.5" fill="#1a9e4b" />
      </Triangle>
    ),
  },
  {
    id: 'curva', name: 'Curva peligrosa', category: 'Peligro',
    meaning: 'Avisa de una curva peligrosa (aquí, hacia la derecha): adapta la velocidad antes de entrar.',
    art: (
      <Triangle>
        <path d="M38 78 L38 58 Q38 44 52 42 L62 42" fill="none" stroke={BLACK} strokeWidth="8" />
        <path d="M74 42 L58 33 L58 51 Z" fill={BLACK} />
      </Triangle>
    ),
  },
  {
    id: 'obras', name: 'Obras', category: 'Peligro',
    meaning: 'Avisa de obras en la calzada o en sus proximidades; las señales de obra tienen fondo amarillo.',
    art: (
      <Triangle fill="#ffd23e">
        <Person x={42} y={60} scale={0.9} />
        <path d="M58 78 L78 78 L68 58 Z" fill={BLACK} />
      </Triangle>
    ),
  },
  {
    id: 'animales', name: 'Animales en libertad', category: 'Peligro',
    meaning: 'Avisa del posible paso de animales en libertad (ciervos, jabalíes…) que pueden cruzar la calzada.',
    art: (
      <Triangle>
        <g fill={BLACK}>
          <ellipse cx="50" cy="62" rx="17" ry="10" />
          <path d="M62 56 L72 42 L77 46 L68 60 Z" />
          <path d="M38 68 L36 82 L41 82 L43 69 Z M58 68 L58 82 L63 82 L62 69 Z" />
          <path d="M72 42 L68 32 M72 42 L78 33 M70 37 L64 34 M75 37 L81 35" stroke={BLACK} strokeWidth="3" fill="none" />
        </g>
      </Triangle>
    ),
  },
  {
    id: 'ninos', name: 'Niños', category: 'Peligro',
    meaning: 'Avisa de la proximidad de un lugar frecuentado por niños, como un colegio: extrema la precaución.',
    art: (
      <Triangle>
        <Person x={40} y={60} scale={0.95} />
        <Person x={62} y={66} scale={0.7} />
      </Triangle>
    ),
  },
  {
    id: 'paso-peatones-info', name: 'Paso para peatones (indicación)', category: 'Indicación',
    meaning: 'Señala la situación de un paso para peatones: los peatones tienen prioridad al cruzarlo.',
    art: (
      <BlueSquare>
        <Triangle>
          <Person x={50} y={58} scale={0.95} />
        </Triangle>
      </BlueSquare>
    ),
  },
  {
    id: 'aparcamiento', name: 'Aparcamiento', category: 'Indicación',
    meaning: 'Indica un lugar donde está permitido estacionar.',
    art: (
      <BlueSquare>
        <text x="50" y="74" textAnchor="middle" fontSize="62" fontWeight="800" fill={WHITE} fontFamily="Arial, sans-serif">P</text>
      </BlueSquare>
    ),
  },
  {
    id: 'autopista', name: 'Autopista', category: 'Indicación',
    meaning: 'Indica el comienzo de una autopista: solo vehículos de motor, velocidad mínima 60 km/h y prohibido parar salvo emergencia.',
    art: (
      <BlueSquare>
        <path d="M28 84 L42 20 M72 84 L58 20" stroke={WHITE} strokeWidth="6" fill="none" />
        <path d="M50 80 L50 70 M50 62 L50 52 M50 44 L50 34" stroke={WHITE} strokeWidth="5" />
        <path d="M18 84 L34 84 L30 60 L14 60 Z M66 84 L82 84 L86 60 L70 60 Z" fill={WHITE} />
      </BlueSquare>
    ),
  },
  {
    id: 'hospital', name: 'Hospital', category: 'Indicación',
    meaning: 'Indica la proximidad de un hospital: evita ruidos innecesarios en sus cercanías.',
    art: (
      <BlueSquare>
        <rect x="18" y="30" width="64" height="46" fill={WHITE} />
        <path d="M44 40 h12 v8 h8 v12 h-8 v8 H44 v-8 h-8 V48 h8 Z" fill={RED} />
      </BlueSquare>
    ),
  },
  {
    id: 'fin-prohibiciones', name: 'Fin de prohibiciones', category: 'Indicación',
    meaning: 'Indica el fin de todas las prohibiciones anteriores (velocidad, adelantamiento…) impuestas por señales.',
    art: (
      <Circle stroke={BLACK} width={3}>
        <line x1="26" y1="74" x2="74" y2="26" stroke={BLACK} strokeWidth="9" />
      </Circle>
    ),
  },
];

const CATEGORIES = ['Todas', 'Prioridad', 'Prohibición', 'Obligación', 'Peligro', 'Indicación'];

export default function Signals({ onExit }) {
  const [category, setCategory] = useState('Todas');
  const [flipped, setFlipped] = useState({});
  const list = category === 'Todas' ? SIGNS : SIGNS.filter((s) => s.category === category);

  return (
    <main>
      <h2>🚸 Galería de señales</h2>
      <p>Toca una tarjeta para girarla y ver qué significa. {SIGNS.length} señales para memorizar.</p>
      <div className="sign-filters">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={category === c ? 'active' : ''}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="signs">
        {list.map((sign) => (
          <button
            key={sign.id}
            type="button"
            className={`sign-card ${flipped[sign.id] ? 'flipped' : ''}`}
            onClick={() => setFlipped((f) => ({ ...f, [sign.id]: !f[sign.id] }))}
            aria-label={`${sign.name}. Toca para ver el significado.`}
          >
            <span className="sign-inner">
              <span className="sign-face sign-front">
                <svg viewBox="0 0 100 100" role="img" aria-label={sign.name}>{sign.art}</svg>
                <small>{sign.category}</small>
              </span>
              <span className="sign-face sign-back">
                <strong>{sign.name}</strong>
                <span>{sign.meaning}</span>
              </span>
            </span>
          </button>
        ))}
      </div>
      <button className="link" onClick={onExit}>Volver al inicio</button>
    </main>
  );
}
