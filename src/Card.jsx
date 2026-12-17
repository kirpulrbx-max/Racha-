import { useState } from 'react';
import { Plus, Minus, Play, Square, SlidersHorizontal, Check, X, Sun, Moon } from 'lucide-react';
import { useStore, setState, useNow, dayKey, daysAgo, weekLetter, streak, bestStreak, split, pad, human, fmt, msOnDay } from './store';
import { MILESTONES } from './habits';
import { Soda, Jar, Plant, Barbell, Water, Sky, Books, Orb, SunMoon, Steps, Bowl, PLATE_HOURS } from './viz';
import { play } from './sound';
import Sheet from './Sheet';

const DAY = 864e5;

export default function Card({ h, active }) {
  const [sheet, setSheet] = useState(null);
  const t = h.theme;
  const Body = { since: Since, timer: Timer, count: Count, check: CheckDay, routine: Routine }[h.kind];
  return (
    <article
      className="card"
      aria-roledescription="hábito"
      aria-label={h.n}
      style={{ '--bg': t.bg, '--ink': t.ink, '--soft': t.soft, '--accent': t.accent }}
    >
      <header className="card-h">
        <h2>{h.n}</h2>
        <button className="ghost-btn" aria-label={`Ajustes de ${h.n}`} onClick={() => setSheet('settings')}>
          <SlidersHorizontal size={20} />
        </button>
      </header>
      <Body h={h} t={t} active={active} sheet={sheet} setSheet={setSheet} />
    </article>
  );
}

/* ------------------------------------------------------------ since */
function Since({ h, t, active, sheet, setSheet }) {
  const start = useStore((s) => s.since[h.id]);
  const attempts = useStore((s) => s.attempts[h.id]) || [];
  const now = useNow(active && !!start);
  const el = start ? now - start : 0;
  const days = el / DAY;
  const next = MILESTONES.find((m) => m > days) ?? MILESTONES.at(-1);
  const prev = [...MILESTONES].reverse().find((m) => m <= days) ?? 0;
  const p = start ? (days - prev) / (next - prev || 1) : 0;
  const best = Math.max(el, ...attempts.map((a) => a.end - a.start));
  const { d, h: hh, m, s } = split(el);

  const begin = (ts = Date.now()) => {
    play('begin');
    setState((st) => ({ ...st, since: { ...st.since, [h.id]: ts } }));
  };
  const relapse = () => {
    play('reset');
    setState((st) => ({
      ...st,
      attempts: { ...st.attempts, [h.id]: [...(st.attempts[h.id] || []), { start, end: Date.now() }] },
      since: { ...st.since, [h.id]: Date.now() },
    }));
    setSheet(null);
  };

  return (
    <>
      <div className="viz">{h.viz === 'soda' ? <Soda days={days} t={t} /> : h.viz === 'jar' ? <Jar days={days} t={t} /> : <Plant days={days} t={t} />}</div>
      {start ? (
        <div className="readout">
          <p className="big num">
            {d > 0 ? <>{d}<span className="unit">{d === 1 ? 'día' : 'días'}</span></> : hh > 0 ? <>{hh}<span className="unit">h</span>{pad(m)}<span className="unit">min</span></> : <>{m}<span className="unit">min</span>{pad(s)}<span className="unit">s</span></>}
          </p>
          <p className="sub num">{d > 0 ? `${pad(hh)}:${pad(m)}:${pad(s)} · ` : ''}siguiente meta {next} {next === 1 ? 'día' : 'días'}</p>
        </div>
      ) : (
        <div className="readout">
          <p className="big small">Empieza hoy</p>
          <p className="sub">{h.lead}</p>
        </div>
      )}
      <div className="actions">
        {start ? (
          <button className="btn quiet" onClick={() => setSheet('relapse')}>{h.relapse}</button>
        ) : (
          <>
            <button className="btn" onClick={() => begin()}><Play size={18} /> Empezar ahora</button>
            <button className="btn quiet" onClick={() => setSheet('settings')}>Ya llevaba tiempo</button>
          </>
        )}
      </div>
      <dl className="meta">
        <div><dt>Récord</dt><dd className="num">{best > 0 ? human(best) : '—'}</dd></div>
        <div><dt>Intentos</dt><dd className="num">{attempts.length + (start ? 1 : 0)}</dd></div>
        <div><dt>Meta</dt><dd className="num">{Math.round(p * 100)} %</dd></div>
      </dl>

      <Sheet open={sheet === 'relapse'} onClose={() => setSheet(null)} title="¿Reiniciar el contador?" t={t}>
        <p className="sheet-p">Llevabas <b>{human(el)}</b>. Se guarda en tu historial y el contador vuelve a cero. Un tropiezo no borra lo que ya lograste.</p>
        <div className="row2">
          <button className="btn quiet" onClick={() => setSheet(null)}>Cancelar</button>
          <button className="btn" onClick={relapse}>Reiniciar</button>
        </div>
      </Sheet>
      <Sheet open={sheet === 'settings'} onClose={() => setSheet(null)} title={h.n} t={t}>
        <StartPicker start={start} onSave={(ts) => { begin(ts); setSheet(null); }} />
        <Reset h={h} onDone={() => setSheet(null)} />
      </Sheet>
    </>
  );
}

function StartPicker({ start, onSave }) {
  const toLocal = (ts) => {
    const d = new Date(ts - new Date(ts).getTimezoneOffset() * 6e4);
    return d.toISOString().slice(0, 16);
  };
  const [v, setV] = useState(toLocal(start || Date.now()));
  const ts = Date.parse(v);
  const bad = !ts || ts > Date.now();
  return (
    <div>
      <label className="field">
        <span>¿Desde cuándo?</span>
        <input type="datetime-local" value={v} max={toLocal(Date.now())} onChange={(e) => setV(e.target.value)} />
      </label>
      {bad && <p className="err">Elige una fecha que ya pasó.</p>}
      <button className="btn block" disabled={bad} onClick={() => onSave(ts)}>Guardar inicio</button>
    </div>
  );
}

/* ------------------------------------------------------------ timer */
function Timer({ h, t, active, sheet, setSheet }) {
  const running = useStore((s) => s.running[h.id]);
  const log = useStore((s) => s.log[h.id]) || [];
  const now = useNow(active && !!running);
  const today = dayKey();
  const todayMs = msOnDay(log, today, running);
  const totalMs = log.reduce((a, x) => a + (x.end - x.start), 0) + (running ? now - running : 0);
  const weekMs = Array.from({ length: 7 }, (_, i) => msOnDay(log, daysAgo(i), running)).reduce((a, b) => a + b, 0);
  const keys = log.map((x) => dayKey(x.start)).concat(running ? [today] : []);
  const st = streak((k) => keys.includes(k));
  const cur = running ? split(now - running) : null;
  const breathIn = running ? Math.floor((now - running) / 4000) % 2 === 0 : true;

  const toggle = () => {
    play(running ? 'stop' : 'start');
    setState((s) => {
      const r = s.running[h.id];
      if (!r) return { ...s, running: { ...s.running, [h.id]: Date.now() } };
      const entry = { start: r, end: Date.now() };
      return {
        ...s,
        running: { ...s.running, [h.id]: null },
        log: { ...s.log, [h.id]: entry.end - entry.start > 30000 ? [...(s.log[h.id] || []), entry] : s.log[h.id] || [] },
      };
    });
  };

  const goal = (h.goalMin || 0) * 6e4;
  return (
    <>
      <div className="viz">
        {h.viz === 'barbell' ? <Barbell hours={totalMs / 36e5} running={!!running} t={t} /> : <Orb running={!!running} p={goal ? todayMs / goal : 0} t={t} />}
        {h.viz === 'orb' && running && <p className="breath" aria-live="polite">{breathIn ? 'Inhala' : 'Exhala'}</p>}
      </div>
      <div className="readout">
        {running ? (
          <>
            <p className="big num">{cur.h ? `${cur.h}:${pad(cur.m)}` : cur.m}<span className="unit">{cur.h ? 'h' : 'min'}</span>{pad(cur.s)}<span className="unit">s</span></p>
            <p className="sub">Sesión en curso · hoy {human(todayMs)}</p>
          </>
        ) : (
          <>
            <p className="big num">
              {totalMs >= 36e5 && <>{fmt(Math.floor(totalMs / 36e5))}<span className="unit">h</span></>}
              {Math.floor((totalMs % 36e5) / 6e4)}<span className="unit">min</span>
            </p>
            <p className="sub">{h.viz === 'barbell' ? `en total · ${totalMs < 6 * PLATE_HOURS * 36e5 ? `siguiente disco en ${human(PLATE_HOURS * 36e5 - (totalMs % (PLATE_HOURS * 36e5)))}` : 'barra completa'}` : `en total · hoy ${human(todayMs)} de ${h.goalMin} min`}</p>
          </>
        )}
      </div>
      <div className="actions">
        <button className={`btn ${running ? 'stop' : ''}`} onClick={toggle} aria-pressed={!!running}>
          {running ? <><Square size={16} /> Terminar</> : <><Play size={18} /> {h.viz === 'barbell' ? 'Empezar entreno' : 'Empezar a meditar'}</>}
        </button>
      </div>
      <dl className="meta">
        <div><dt>Racha</dt><dd className="num">{st} {st === 1 ? 'día' : 'días'}</dd></div>
        <div><dt>Esta semana</dt><dd className="num">{human(weekMs)}</dd></div>
        <div><dt>Sesiones</dt><dd className="num">{log.length}</dd></div>
      </dl>
      <Sheet open={sheet === 'settings'} onClose={() => setSheet(null)} title={h.n} t={t}>
        <ManualTime onAdd={(min) => {
          const end = Date.now();
          setState((s) => ({ ...s, log: { ...s.log, [h.id]: [...(s.log[h.id] || []), { start: end - min * 6e4, end, manual: true }] } }));
          setSheet(null);
        }} />
        <Reset h={h} onDone={() => setSheet(null)} />
      </Sheet>
    </>
  );
}

function ManualTime({ onAdd }) {
  const [v, setV] = useState('30');
  const n = Number(v);
  const ok = n > 0 && n <= 600;
  return (
    <div>
      <label className="field">
        <span>¿Se te olvidó el cronómetro? Agrega minutos de hoy</span>
        <input inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, ''))} />
      </label>
      {!ok && <p className="err">Entre 1 y 600 minutos.</p>}
      <button className="btn block" disabled={!ok} onClick={() => onAdd(n)}>Agregar {ok ? n : ''} min</button>
    </div>
  );
}

/* ------------------------------------------------------------ count */
function Count({ h, t, sheet, setSheet }) {
  const counts = useStore((s) => s.counts[h.id]) || {};
  const goal = useStore((s) => s.goals[h.id]) || h.goal;
  const today = dayKey();
  const n = counts[today] || 0;
  const met = (k) => (counts[k] || 0) >= goal;
  const st = streak(met);
  const metKeys = Object.keys(counts).filter(met);
  const add = (dv) => {
    play(dv < 0 ? 'down' : n + dv >= goal && n < goal ? 'goal' : h.viz === 'water' ? 'water' : 'tap');
    setState((s) => {
      const c = s.counts[h.id] || {};
      return { ...s, counts: { ...s.counts, [h.id]: { ...c, [today]: Math.max(0, (c[today] || 0) + dv) } } };
    });
  };

  const viz = h.viz === 'water' ? <Water p={n / goal} t={t} /> : h.viz === 'books' ? <Books stack={metKeys.length} p={n / goal} t={t} /> : <Bowl n={n} t={t} />;
  return (
    <>
      <div className="viz">{viz}</div>
      <div className="readout">
        <p className="big num">{fmt(n)}<span className="unit">/ {goal} {goal === 1 ? h.unit1 : h.unit}</span></p>
        <p className="sub">{n >= goal ? '¡Meta de hoy cumplida!' : `Te ${goal - n === 1 ? 'falta' : 'faltan'} ${goal - n} ${goal - n === 1 ? h.unit1 : h.unit} · ${h.lead}`}</p>
      </div>
      <div className="actions">
        <button className="btn round quiet" aria-label={`Quitar ${h.step} ${h.step === 1 ? h.unit1 : h.unit}`} disabled={!n} onClick={() => add(-h.step)}><Minus size={22} /></button>
        <button className="btn grow" onClick={() => add(h.step)}><Plus size={20} /> {h.step} {h.step === 1 ? h.unit1 : h.unit}</button>
      </div>
      <Week value={(k) => Math.min(1, (counts[k] || 0) / goal)} label={`Racha ${st} ${st === 1 ? 'día' : 'días'} · mejor ${bestStreak(metKeys)}`} />
      <Sheet open={sheet === 'settings'} onClose={() => setSheet(null)} title={h.n} t={t}>
        <div className="field">
          <span>Meta diaria</span>
          <div className="stepper">
            <button className="btn round quiet" aria-label="Bajar meta" disabled={goal <= h.step} onClick={() => setState((s) => ({ ...s, goals: { ...s.goals, [h.id]: Math.max(h.step, goal - h.step) } }))}><Minus size={20} /></button>
            <b className="num">{goal} {h.unit}</b>
            <button className="btn round quiet" aria-label="Subir meta" onClick={() => setState((s) => ({ ...s, goals: { ...s.goals, [h.id]: goal + h.step } }))}><Plus size={20} /></button>
          </div>
        </div>
        <Reset h={h} onDone={() => setSheet(null)} />
      </Sheet>
    </>
  );
}

/* ------------------------------------------------------------ check */
function CheckDay({ h, t, sheet, setSheet }) {
  const checks = useStore((s) => s.checks[h.id]) || {};
  const today = dayKey();
  const v = checks[today];
  const yes = (k) => checks[k] === true;
  const st = streak(yes);
  const recent = Array.from({ length: 30 }, (_, i) => daysAgo(i)).filter(yes).length;
  const goal = useStore((s) => s.goals[h.id]) || h.goal;
  const q = h.goal ? `¿Hoy caminaste ${fmt(goal)} pasos?` : h.q;
  const set = (k, val) => {
    if (k === today && val === true) play(st + 1 >= 7 && (st + 1) % 7 === 0 ? 'goal' : 'yes');
    else if (k === today && val === false) play('no');
    else play('tick');
    setState((s) => ({ ...s, checks: { ...s.checks, [h.id]: { ...(s.checks[h.id] || {}), [k]: val } } }));
  };
  const unit = h.viz === 'sky' ? ['noche', 'noches'] : ['día', 'días'];
  const seguidas = h.viz === 'sky' ? ['noche seguida', 'noches seguidas'] : ['día seguido', 'días seguidos'];
  return (
    <>
      <div className="viz">{h.viz === 'sky' ? <Sky lit={recent} t={t} /> : <Steps days={Math.min(14, Array.from({ length: 14 }, (_, i) => daysAgo(i)).filter(yes).length)} t={t} />}</div>
      <div className="readout">
        <p className="big num">{st}<span className="unit">{st === 1 ? seguidas[0] : seguidas[1]}</span></p>
        <p className="sub">{v === undefined ? q : v ? '¡Registrado! Sigue así.' : 'Registrado. Mañana es otra oportunidad.'}</p>
      </div>
      <div className="actions">
        <button className={`btn grow ${v === false ? 'on-quiet' : 'quiet'}`} aria-pressed={v === false} onClick={() => set(today, v === false ? undefined : false)}><X size={18} /> No</button>
        <button className={`btn grow ${v === true ? '' : 'outline'}`} aria-pressed={v === true} onClick={() => set(today, v === true ? undefined : true)}><Check size={18} /> Sí</button>
      </div>
      <Week value={(k) => (checks[k] === true ? 1 : 0)} label={`${recent} ${recent === 1 ? unit[0] : unit[1]} en los últimos 30 días`} />
      <Sheet open={sheet === 'settings'} onClose={() => setSheet(null)} title={h.n} t={t}>
        {h.goal && (
          <div className="field" style={{ marginBottom: 20 }}>
            <span>Meta de pasos al día</span>
            <div className="stepper">
              <button className="btn round quiet" aria-label="Bajar meta" disabled={goal <= 1000} onClick={() => { play('down'); setState((s) => ({ ...s, goals: { ...s.goals, [h.id]: Math.max(1000, goal - h.step) } })); }}><Minus size={20} /></button>
              <b className="num">{fmt(goal)} pasos</b>
              <button className="btn round quiet" aria-label="Subir meta" disabled={goal >= 30000} onClick={() => { play('tap'); setState((s) => ({ ...s, goals: { ...s.goals, [h.id]: Math.min(30000, goal + h.step) } })); }}><Plus size={20} /></button>
            </div>
          </div>
        )}
        <p className="sheet-p">Toca un día para corregirlo.</p>
        <div className="days">
          {Array.from({ length: 7 }, (_, i) => 6 - i).map((i) => {
            const k = daysAgo(i);
            return (
              <button key={k} className="day" aria-pressed={yes(k)} onClick={() => set(k, yes(k) ? undefined : true)}>
                <span>{weekLetter(i)}</span>
                <i>{yes(k) && <Check size={16} />}</i>
              </button>
            );
          })}
        </div>
        <Reset h={h} onDone={() => setSheet(null)} />
      </Sheet>
    </>
  );
}

/* ------------------------------------------------------------ routine */
function Routine({ h, t, sheet, setSheet }) {
  const checks = useStore((s) => s.checks[h.id]) || {};
  const today = dayKey();
  const v = checks[today] || {};
  const full = (k) => checks[k]?.am && checks[k]?.pm;
  const st = streak(full);
  const set = (part) =>
    setState((s) => {
      const c = s.checks[h.id] || {};
      return { ...s, checks: { ...s.checks, [h.id]: { ...c, [today]: { ...(c[today] || {}), [part]: !(c[today] || {})[part] } } } };
    });
  return (
    <>
      <div className="viz"><SunMoon am={!!v.am} pm={!!v.pm} t={t} /></div>
      <div className="readout">
        <p className="big num">{st}<span className="unit">{st === 1 ? 'día completo' : 'días completos'}</span></p>
        <p className="sub">{v.am && v.pm ? 'Rutina de hoy completa.' : h.lead}</p>
      </div>
      <div className="actions">
        <button className={`btn grow ${v.am ? '' : 'outline'}`} aria-pressed={!!v.am} onClick={() => set('am')}><Sun size={18} /> Mañana</button>
        <button className={`btn grow ${v.pm ? '' : 'outline'}`} aria-pressed={!!v.pm} onClick={() => set('pm')}><Moon size={18} /> Noche</button>
      </div>
      <Week value={(k) => ((checks[k]?.am ? 0.5 : 0) + (checks[k]?.pm ? 0.5 : 0))} label={`Mejor racha ${bestStreak(Object.keys(checks).filter(full))} días`} />
      <Sheet open={sheet === 'settings'} onClose={() => setSheet(null)} title={h.n} t={t}>
        <p className="sheet-p">Mañana: limpiador, hidratante y bloqueador. Noche: limpiador e hidratante.</p>
        <Reset h={h} onDone={() => setSheet(null)} />
      </Sheet>
    </>
  );
}

/* ------------------------------------------------------------ shared */
function Week({ value, label }) {
  return (
    <div className="week">
      <ol aria-label="Últimos 7 días">
        {Array.from({ length: 7 }, (_, i) => 6 - i).map((i) => {
          const f = value(daysAgo(i));
          return (
            <li key={i} className={i === 0 ? 'today' : ''}>
              <span className="bar"><i style={{ transform: `scaleY(${f})` }} /></span>
              <span className="l">{weekLetter(i)}</span>
            </li>
          );
        })}
      </ol>
      <p>{label}</p>
    </div>
  );
}

function Reset({ h, onDone }) {
  const [sure, setSure] = useState(false);
  const wipe = () => {
    setState((s) => {
      const out = { ...s };
      for (const k of ['since', 'attempts', 'running', 'log', 'counts', 'checks', 'goals']) {
        out[k] = { ...s[k] };
        delete out[k][h.id];
      }
      return out;
    });
    onDone();
  };
  return (
    <div className="reset">
      {sure ? (
        <div className="row2">
          <button className="btn quiet" onClick={() => setSure(false)}>Cancelar</button>
          <button className="btn danger" onClick={wipe}>Sí, borrar todo</button>
        </div>
      ) : (
        <button className="link" onClick={() => setSure(true)}>Borrar los datos de {h.n.toLowerCase()}</button>
      )}
    </div>
  );
}
