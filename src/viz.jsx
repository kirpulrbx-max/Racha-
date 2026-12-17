// One picture per habit. All drawn in SVG at viewBox 240 × 300 and animated with CSS.
import { useId } from 'react';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// Deterministic pseudo-random so pictures don't reshuffle on every render
const rnd = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function Svg({ children, label }) {
  return (
    <svg className="viz-svg" viewBox="0 0 240 300" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

// A wave surface: a long sine path that slides sideways
function wavePath(y, amp, len = 60, w = 480) {
  let d = `M-240 ${y}`;
  for (let x = -240; x < w; x += len) d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`;
  return d + ` V320 H-240 Z`;
}

/* ---------------- Sin refresco: a bottle that fills ---------------- */
const BOTTLE =
  'M104 34 H136 V62 Q136 74 148 88 Q164 106 164 132 V160 Q156 176 164 192 V270 Q164 286 148 286 H92 Q76 286 76 270 V192 Q84 176 76 160 V132 Q76 106 92 88 Q104 74 104 62 Z';

// Bowling layout: rows behind the front bottle hold 2, 3, 4, 5 pins (14 in total)
const PIN_ROWS = [
  { n: 2, y: 268, s: 0.5, gap: 56 },
  { n: 3, y: 244, s: 0.44, gap: 54 },
  { n: 4, y: 222, s: 0.39, gap: 50 },
  { n: 5, y: 202, s: 0.35, gap: 45 },
];
const PIN_SLOTS = PIN_ROWS.flatMap((r, ri) =>
  Array.from({ length: r.n }, (_, i) => ({ x: 120 + (i - (r.n - 1) / 2) * r.gap, y: r.y, s: r.s, row: ri })),
);
const place = (x, y, s) => `translate(${x} ${y}) scale(${s}) translate(-120 -286)`;

function FullBottle({ id, t }) {
  return (
    <>
      <path d={BOTTLE} fill={`url(#${id}g)`} />
      <path d="M78 104 Q120 96 162 104" stroke="#e9cfa4" strokeWidth="7" fill="none" opacity=".85" clipPath={`url(#${id}c)`} />
      <path d={BOTTLE} fill="none" stroke={t.ink} strokeOpacity=".5" strokeWidth="2.5" />
      <path d="M88 120 Q86 170 90 250" stroke={`url(#${id}h)`} strokeWidth="10" strokeLinecap="round" fill="none" opacity=".7" />
      <rect x="100" y="16" width="40" height="20" rx="4" fill={t.accent} />
    </>
  );
}

export function Soda({ days, t }) {
  const id = useId();
  const full = Math.floor(days);
  const p = days - full; // today's bottle
  const shown = PIN_SLOTS.slice(0, Math.min(PIN_SLOTS.length, full));
  const extra = full - shown.length;
  const top = 286 - clamp(p) * 252;
  const front = full ? place(120, 296, 0.58) : place(120, 292, 0.9);
  return (
    <Svg label={`${full} ${full === 1 ? 'botella llena' : 'botellas llenas'}; la de hoy va al ${Math.round(p * 100)} %`}>
      <defs>
        <clipPath id={id + 'c'}><path d={BOTTLE} /></clipPath>
        <linearGradient id={id + 'g'} x1="0" x2="1">
          <stop offset="0" stopColor="#3a1306" />
          <stop offset=".45" stopColor="#8a3d12" />
          <stop offset="1" stopColor="#2c0d04" />
        </linearGradient>
        <linearGradient id={id + 'h'} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".22" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="294" rx={full ? 104 : 62} ry="7" fill="#000" opacity=".35" />
      {/* back rows first so the front ones overlap them */}
      {[...shown].reverse().map((pin, i) => (
        <g key={i} transform={place(pin.x, pin.y, pin.s)} opacity={1 - pin.row * 0.1}>
          <g className="pop" style={{ animationDelay: `${(shown.length - i) * 40}ms` }}>
            <FullBottle id={id} t={t} />
          </g>
        </g>
      ))}
      {extra > 0 && (
        <text x="210" y="92" textAnchor="end" fill={t.ink} fontSize="16" fontWeight="700" opacity=".8">+{extra}</text>
      )}
      <g transform={front}>
        <path d={BOTTLE} fill={t.bg} />
        <path d={BOTTLE} fill={t.ink} fillOpacity=".06" />
        <g clipPath={`url(#${id}c)`}>
          <g className="lift" style={{ transform: `translateY(${top}px)` }}>
            <path className="wave slow" d={wavePath(0, 5)} fill={`url(#${id}g)`} />
            <path className="wave" d={wavePath(2, 3, 48)} fill="#e9cfa4" opacity=".9" />
            <path className="wave" d={wavePath(8, 3, 48)} fill={`url(#${id}g)`} />
            {p > 0.02 &&
              Array.from({ length: 12 }, (_, i) => (
                <circle
                  key={i}
                  className="bubble"
                  cx={86 + rnd(i) * 68}
                  cy={282 - top}
                  r={1 + rnd(i + 9) * 2.4}
                  fill="#ffe6c0"
                  style={{ animationDelay: `${-rnd(i + 3) * 4}s`, animationDuration: `${2.6 + rnd(i + 5) * 2.4}s`, '--rise': `${-(272 - top)}px` }}
                />
              ))}
          </g>
        </g>
        <path d={BOTTLE} fill="none" stroke={t.ink} strokeOpacity=".6" strokeWidth="2.5" />
        <path d="M88 120 Q86 170 90 250" stroke={`url(#${id}h)`} strokeWidth="10" strokeLinecap="round" fill="none" opacity=".7" />
        <rect x="100" y="16" width="40" height="20" rx="4" fill={t.accent} />
        <path d="M100 22 H140 M100 28 H140" stroke="#000" strokeOpacity=".25" />
      </g>
    </Svg>
  );
}

/* ---------------- Sin dulce: a jar that saves a candy per day ---------------- */
const JAR = 'M70 92 Q62 92 62 104 V262 Q62 286 86 286 H154 Q178 286 178 262 V104 Q178 92 170 92 Z';
const CANDY_COLORS = ['#ff6fc2', '#ffd166', '#6fd3c1', '#8fa8ff', '#ff8a5c', '#c39bff', '#7be06a'];
const CANDY_SLOTS = (() => {
  const out = [];
  for (let r = 0; r < 7; r++) {
    const n = r % 2 ? 3 : 4;
    for (let i = 0; i < n; i++) out.push({ x: 120 + (i - (n - 1) / 2) * 27, y: 270 - r * 23, a: (rnd(r * 7 + i) - 0.5) * 50 });
  }
  return out;
})();
function Candy({ x, y, a, c, ghost }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`} opacity={ghost ? 0.3 : 1}>
      <path d="M-11 0 L-19 -7 L-19 7 Z M11 0 L19 -7 L19 7 Z" fill={c} />
      <ellipse rx="11" ry="9" fill={c} />
      <path d="M-5 -6 Q0 0 -5 6 M1 -8 Q6 0 1 8" stroke="#fff" strokeOpacity=".45" strokeWidth="2" fill="none" />
    </g>
  );
}
export function Jar({ days, t }) {
  const id = useId();
  const full = Math.floor(days);
  const p = days - full;
  const n = Math.min(CANDY_SLOTS.length, full);
  const next = CANDY_SLOTS[Math.min(CANDY_SLOTS.length - 1, n)];
  return (
    <Svg label={`${full} ${full === 1 ? 'caramelo' : 'caramelos'} en el frasco`}>
      <defs><clipPath id={id + 'c'}><path d={JAR} /></clipPath></defs>
      <ellipse cx="120" cy="292" rx="66" ry="6" fill="#000" opacity=".35" />
      <path d={JAR} fill={t.ink} fillOpacity=".07" />
      <g clipPath={`url(#${id}c)`}>
        {CANDY_SLOTS.slice(0, n).map((c, i) => (
          <g key={i} className="drop" style={{ animationDelay: `${i * 35}ms` }}>
            <Candy {...c} c={CANDY_COLORS[i % CANDY_COLORS.length]} />
          </g>
        ))}
        {full < CANDY_SLOTS.length && (
          <g style={{ transform: `translateY(${(1 - p) * -40}px)`, transition: 'transform 900ms var(--ease-out)' }}>
            <Candy {...next} c={CANDY_COLORS[n % CANDY_COLORS.length]} ghost />
          </g>
        )}
      </g>
      <path d={JAR} fill="none" stroke={t.ink} strokeOpacity=".55" strokeWidth="2.5" />
      <path d="M72 116 V250" stroke="#fff" strokeOpacity=".16" strokeWidth="7" strokeLinecap="round" />
      <rect x="66" y="66" width="108" height="26" rx="8" fill={t.accent} />
      <rect x="74" y="58" width="92" height="12" rx="5" fill={t.accent} opacity=".7" />
      {full > CANDY_SLOTS.length && (
        <text x="120" y="84" textAnchor="middle" fill={t.bg} fontSize="14" fontWeight="700">+{full - CANDY_SLOTS.length}</text>
      )}
    </Svg>
  );
}

/* ---------------- Comida sana: a plant that grows ---------------- */
export function Plant({ days, t }) {
  const g = clamp(days / 60); // fully grown at 60 days
  const h = 30 + g * 170; // stem height
  const leaves = Math.min(12, Math.floor(days) + 1);
  const flowers = days >= 14 ? Math.min(5, Math.floor((days - 7) / 7)) : 0;
  const stemX = (y) => 120 + Math.sin((236 - y) / 38) * 10 * g;
  let stem = `M120 236`;
  for (let y = 236; y >= 236 - h; y -= 6) stem += ` L${stemX(y).toFixed(1)} ${y}`;
  return (
    <Svg label={`Planta de ${Math.floor(days)} días`}>
      <ellipse cx="120" cy="292" rx="70" ry="6" fill="#000" opacity=".35" />
      <g className="sway">
        <path d={stem} stroke={t.accent} strokeWidth={3 + g * 3} fill="none" strokeLinecap="round" />
        {Array.from({ length: leaves }, (_, i) => {
          const y = 230 - (i + 0.6) * (h / (leaves + 0.4));
          const side = i % 2 ? 1 : -1;
          const s = 0.55 + (1 - i / (leaves + 2)) * 0.6 * (0.5 + g);
          return (
            <g key={i} transform={`translate(${stemX(y)} ${y}) scale(${side * s} ${s})`}>
              <path className="leaf" style={{ animationDelay: `${i * 60}ms` }} d="M0 0 Q18 -20 40 -8 Q22 8 0 0 Z" fill={i % 3 ? t.accent : t.soft} />
              <path d="M2 -1 Q20 -8 34 -8" stroke="#000" strokeOpacity=".18" fill="none" />
            </g>
          );
        })}
        {Array.from({ length: flowers }, (_, i) => {
          const y = 236 - h + 10 + i * 26;
          const x = stemX(y) + (i % 2 ? 22 : -22);
          return (
            <g key={'f' + i} transform={`translate(${x} ${y})`} className="pop">
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} rx="5" ry="9" cy="-8" fill="#ffd1dc" transform={`rotate(${a})`} />
              ))}
              <circle r="4.5" fill="#ffc93c" />
            </g>
          );
        })}
      </g>
      <path d="M78 236 H162 L152 288 H88 Z" fill="#b5532a" />
      <rect x="72" y="228" width="96" height="14" rx="4" fill="#cf6a3a" />
      <path d="M88 288 L152 288" stroke="#000" strokeOpacity=".25" />
    </Svg>
  );
}

/* ---------------- Entreno: plates load onto a bar ---------------- */
const PLATES = [
  { c: '#e5484d', h: 118, w: 11 },
  { c: '#3e7bfa', h: 108, w: 10 },
  { c: '#f5c518', h: 96, w: 10 },
  { c: '#3fb36b', h: 84, w: 9 },
  { c: '#eeeeee', h: 70, w: 8 },
  { c: '#e5484d', h: 56, w: 7 },
];
export const PLATE_HOURS = 5;
export function Barbell({ hours, running, t }) {
  const u = hours / PLATE_HOURS;
  const n = Math.min(PLATES.length, Math.floor(u));
  const next = clamp(u - Math.floor(u));
  const side = (dir) => {
    let x = dir < 0 ? 66 : 174;
    return PLATES.slice(0, n + 1).map((pl, i) => {
      const ghost = i === n;
      if (ghost && n === PLATES.length) return null;
      const w = pl.w;
      const px = dir < 0 ? x - w : x;
      x += dir * (w + 2);
      return (
        <g key={i}>
          <rect x={px} y={150 - pl.h / 2} width={w} height={pl.h} rx="3" fill={pl.c} opacity={ghost ? 0.14 : 1} />
          {ghost && (
            <rect x={px} y={150 + pl.h / 2 - pl.h * next} width={w} height={pl.h * next} rx="3" fill={pl.c} opacity=".55" />
          )}
          {!ghost && <rect x={px + 2} y={150 - pl.h / 2 + 4} width="2" height={pl.h - 8} rx="1" fill="#fff" opacity=".28" />}
        </g>
      );
    });
  };
  return (
    <Svg label={`${n} discos cargados`}>
      <ellipse cx="120" cy="232" rx="100" ry="7" fill="#000" opacity=".35" />
      <g className={running ? 'lift-bar' : ''}>
        <rect x="0" y="145" width="240" height="10" rx="5" fill="#c9c9cf" />
        <rect x="60" y="138" width="6" height="24" rx="2" fill="#9a9aa2" />
        <rect x="174" y="138" width="6" height="24" rx="2" fill="#9a9aa2" />
        <path d="M80 147 H160" stroke="#000" strokeOpacity=".2" strokeWidth="2" strokeDasharray="2 2" />
        {side(-1)}
        {side(1)}
      </g>
      
    </Svg>
  );
}

/* ---------------- Agua: a glass with a wave ---------------- */
const GLASS = 'M58 40 H182 L168 276 Q167 286 156 286 H84 Q73 286 72 276 Z';
export function Water({ p, t }) {
  const id = useId();
  const top = 286 - clamp(p) * 240;
  return (
    <Svg label={`Vaso lleno al ${Math.round(p * 100)} %`}>
      <defs>
        <clipPath id={id + 'c'}><path d={GLASS} /></clipPath>
        <linearGradient id={id + 'g'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.accent} />
          <stop offset="1" stopColor="#0a5fa8" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="292" rx="56" ry="6" fill="#000" opacity=".35" />
      <path d={GLASS} fill={t.ink} fillOpacity=".06" />
      <g clipPath={`url(#${id}c)`}>
        <g className="lift" style={{ transform: `translateY(${top}px)` }}>
          <path className="wave slow" d={wavePath(0, 6, 70)} fill={t.accent} opacity=".5" />
          <path className="wave" d={wavePath(4, 5, 56)} fill={`url(#${id}g)`} />
        </g>
      </g>
      <path d={GLASS} fill="none" stroke={t.ink} strokeOpacity=".6" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M70 60 L82 262" stroke="#fff" strokeOpacity=".18" strokeWidth="6" strokeLinecap="round" />
      {[0.25, 0.5, 0.75].map((f) => (
        <path key={f} d={`M${168 - f * 2} ${286 - f * 240} h-10`} stroke={t.ink} strokeOpacity=".35" strokeWidth="2" />
      ))}
    </Svg>
  );
}

/* ---------------- Dormir: a star lights up per early night ---------------- */
const STARS = Array.from({ length: 30 }, (_, i) => ({
  x: 22 + rnd(i * 3 + 1) * 196,
  y: 96 + rnd(i * 3 + 2) * 180,
  r: 1.6 + rnd(i * 3 + 3) * 2.2,
}));
export function Sky({ lit, t }) {
  const n = Math.min(STARS.length, lit);
  const on = STARS.slice(0, n);
  return (
    <Svg label={`${n} estrellas encendidas`}>
      <circle cx="170" cy="58" r="30" fill="#fff6d6" />
      <circle cx="184" cy="48" r="28" fill={t.bg} />
      {on.length > 1 && (
        <polyline points={on.map((s) => `${s.x},${s.y}`).join(' ')} fill="none" stroke={t.soft} strokeOpacity=".35" strokeWidth="1" />
      )}
      {STARS.map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${s.y})`}>
          {i < n ? (
            <g className="twinkle" style={{ animationDelay: `${-rnd(i) * 3}s` }}>
              <circle r={s.r * 3.2} fill="#fff3c4" opacity=".14" />
              <path d={`M0 ${-s.r * 2.4} L${s.r * 0.5} 0 L0 ${s.r * 2.4} L${-s.r * 0.5} 0 Z M${-s.r * 2.4} 0 L0 ${s.r * 0.5} L${s.r * 2.4} 0 L0 ${-s.r * 0.5} Z`} fill="#fff3c4" />
            </g>
          ) : (
            <circle r={s.r * 0.6} fill={t.ink} opacity=".22" />
          )}
        </g>
      ))}
    </Svg>
  );
}

/* ---------------- Leer: a growing stack of books ---------------- */
const BOOK_COLORS = ['#d99bff', '#ff7aa8', '#ffd166', '#6fd3c1', '#8fa8ff', '#f7f1e3', '#ff9f5a'];
export function Books({ stack, p, t }) {
  const n = Math.min(11, stack);
  let y = 286;
  const books = Array.from({ length: n }, (_, i) => {
    const h = 14 + rnd(i + 2) * 8;
    const w = 120 + rnd(i + 7) * 50;
    y -= h;
    return { y, h, w, x: 120 - w / 2 + (rnd(i + 11) - 0.5) * 18, c: BOOK_COLORS[i % BOOK_COLORS.length] };
  });
  const topY = y - 8;
  return (
    <Svg label={`${n} libros en la pila`}>
      <g transform="translate(120 292) scale(1.3) translate(-120 -292)">
      <ellipse cx="120" cy="292" rx="88" ry="6" fill="#000" opacity=".35" />
      {books.map((b, i) => (
        <g key={i} className="drop" style={{ animationDelay: `${i * 40}ms` }}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h - 1} rx="3" fill={b.c} />
          <rect x={b.x + 10} y={b.y + 3} width="3" height={b.h - 7} fill="#000" opacity=".18" />
          <rect x={b.x + b.w - 26} y={b.y + 3} width="14" height={b.h - 7} rx="1" fill="#000" opacity=".12" />
        </g>
      ))}
      {/* today's open book */}
      <g transform={`translate(120 ${Math.max(70, topY - 24)})`}>
        <path d="M-70 10 Q-36 -6 0 6 Q36 -6 70 10 V30 Q36 16 0 28 Q-36 16 -70 30 Z" fill="#f7f1e3" />
        <path d="M0 6 V28" stroke="#000" strokeOpacity=".25" />
        <path d={`M-64 ${14} Q-34 ${1} -4 ${10}`} stroke={t.accent} strokeWidth="4" fill="none" strokeLinecap="round" pathLength="1" strokeDasharray={`${clamp(p)} 1`} />
        <path d={`M4 ${10} Q34 ${1} 64 ${14}`} stroke={t.accent} strokeWidth="4" fill="none" strokeLinecap="round" pathLength="1" strokeDasharray={`${clamp(p * 2 - 1)} 1`} opacity={p > 0.5 ? 1 : 0} />
      </g>
      </g>
    </Svg>
  );
}

/* ---------------- Meditar: a breathing orb ---------------- */
export function Orb({ running, p, t }) {
  const id = useId();
  return (
    <Svg label={running ? 'Respirando' : 'En pausa'}>
      <defs>
        <radialGradient id={id + 'g'} cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".9" />
          <stop offset=".35" stopColor={t.accent} />
          <stop offset="1" stopColor="#0a6b60" />
        </radialGradient>
      </defs>
      <g transform="translate(120 150)">
        {[108, 88, 68].map((r, i) => (
          <circle key={r} r={r} fill="none" stroke={t.accent} strokeOpacity={0.12 + i * 0.06} className={running ? 'ripple' : ''} style={{ animationDelay: `${i * 0.5}s` }} />
        ))}
        {p > 0.01 && <circle r="96" fill="none" stroke={t.accent} strokeWidth="3" strokeLinecap="round" pathLength="1" strokeDasharray={`${clamp(p)} 1`} transform="rotate(-90)" opacity=".9" />}
        <g className={running ? 'breathe' : 'rest'}>
          <circle r="60" fill={`url(#${id}g)`} />
        </g>
      </g>
    </Svg>
  );
}

/* ---------------- Skincare: sun for morning, moon for night ---------------- */
export function SunMoon({ am, pm, t }) {
  return (
    <Svg label={`Mañana ${am ? 'hecha' : 'pendiente'}, noche ${pm ? 'hecha' : 'pendiente'}`}>
      <g transform="translate(120 160) scale(1.22) translate(-120 -160)">
      <g transform="translate(78 150)" className={am ? 'glow' : ''} opacity={am ? 1 : 0.28}>
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x="-3" y="-66" width="6" height="16" rx="3" fill="#ffcf6b" transform={`rotate(${i * 30})`} />
        ))}
        <circle r="40" fill="#ffcf6b" />
        <circle r="40" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
      </g>
      <g transform="translate(168 150)" className={pm ? 'glow' : ''} opacity={pm ? 1 : 0.28}>
        <circle r="44" fill="#eef0ff" />
        <circle cx="20" cy="-14" r="40" fill={t.bg} />
        <circle cx="-22" cy="16" r="5" fill="#000" opacity=".08" />
        <circle cx="-8" cy="30" r="3" fill="#000" opacity=".08" />
      </g>
      <path d="M40 236 H200" stroke={t.ink} strokeOpacity=".15" strokeWidth="2" strokeDasharray="4 6" />
      </g>
    </Svg>
  );
}

/* ---------------- Caminar: footprints along a path ---------------- */
const pathPt = (u) => ({ x: 120 + Math.sin(u * Math.PI * 2.3) * 62, y: 280 - u * 250 });
function Foot({ x, y, a, right, c, delay }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${right ? -1 : 1} 1)`} className="pop" style={{ animationDelay: delay }}>
      <ellipse cx="0" cy="2" rx="5" ry="9" fill={c} />
      {[-4, -1.5, 1, 3.5].map((dx, i) => (
        <circle key={i} cx={dx} cy={-10 - (i === 0 ? 0 : 1)} r={i === 0 ? 1.9 : 1.3} fill={c} />
      ))}
    </g>
  );
}
export function Steps({ days, t }) {
  const n = Math.min(14, days);
  const pts = Array.from({ length: 61 }, (_, i) => pathPt(i / 60));
  return (
    <Svg label={`${n} días de caminata`}>
      <polyline points={pts.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={t.ink} strokeOpacity=".1" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={pts.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={t.ink} strokeOpacity=".22" strokeWidth="1.5" strokeDasharray="3 7" />
      <circle cx={pathPt(1).x} cy={pathPt(1).y} r="7" fill={t.accent} />
      {Array.from({ length: n }, (_, i) => {
        const u = (i + 0.5) / 14.5;
        const p = pathPt(u), q = pathPt(u + 0.01);
        const a = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 90;
        const nx = Math.cos(((a - 90) * Math.PI) / 180 + Math.PI / 2) * 6;
        const ny = Math.sin(((a - 90) * Math.PI) / 180 + Math.PI / 2) * 6;
        return (
          <g key={i}>
            <Foot x={p.x - nx} y={p.y - ny} a={a} c={t.accent} delay={`${i * 50}ms`} />
            <Foot x={p.x + nx} y={p.y + ny - 9} a={a} right c={t.accent} delay={`${i * 50 + 25}ms`} />
          </g>
        );
      })}
    </Svg>
  );
}

/* ---------------- Frutas: a bowl that fills ---------------- */
const FRUIT = [
  { x: 92, y: 196, r: 22, c: '#e5484d', leaf: true },
  { x: 140, y: 192, r: 24, c: '#ff9a3c' },
  { x: 118, y: 172, r: 18, c: '#7bd36a' },
  { x: 76, y: 172, r: 15, c: '#8b5cf6' },
  { x: 162, y: 166, r: 17, c: '#f5c518', leaf: true },
  { x: 120, y: 142, r: 16, c: '#ff5d8f' },
  { x: 96, y: 146, r: 12, c: '#3fb36b' },
  { x: 146, y: 140, r: 13, c: '#e5484d', leaf: true },
];
export function Bowl({ n, t }) {
  const shown = FRUIT.slice(0, Math.min(FRUIT.length, n));
  return (
    <Svg label={`${n} porciones en el tazón`}>
      <g transform="translate(120 282) scale(1.35) translate(-120 -282)">
      <ellipse cx="120" cy="280" rx="74" ry="6" fill="#000" opacity=".35" />
      {shown.map((f, i) => (
        <g key={i} className="pop" style={{ animationDelay: `${i * 40}ms` }}>
          <circle cx={f.x} cy={f.y} r={f.r} fill={f.c} />
          <circle cx={f.x - f.r * 0.35} cy={f.y - f.r * 0.35} r={f.r * 0.28} fill="#fff" opacity=".3" />
          {f.leaf && <path d={`M${f.x} ${f.y - f.r} q6 -10 14 -8 q-6 8 -14 8z`} fill="#3fb36b" />}
        </g>
      ))}
      <path d="M36 200 H204 Q200 266 120 272 Q40 266 36 200 Z" fill={t.accent} />
      <path d="M36 200 H204" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
      <path d="M58 222 Q120 236 182 222" stroke="#000" strokeOpacity=".12" strokeWidth="6" fill="none" strokeLinecap="round" />
      </g>
    </Svg>
  );
}
