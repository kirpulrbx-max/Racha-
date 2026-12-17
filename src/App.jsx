import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { HABITS } from './habits';
import Card from './Card';
import Notify from './Notify';
import { play } from './sound';

export default function App() {
  const track = useRef(null);
  // ?h=agua (from a notification) wins over the last habit you looked at
  const [i, setI] = useState(() => {
    const want = new URLSearchParams(location.search).get('h') || localStorage.getItem('racha.last');
    return Math.max(0, HABITS.findIndex((h) => h.id === want));
  });
  const [bell, setBell] = useState(false);

  // Start on the last habit you looked at
  useEffect(() => {
    const el = track.current;
    el.scrollTo({ left: i * el.clientWidth, behavior: 'instant' });
    if (location.search) history.replaceState(null, '', location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onScroll = () => {
    const el = track.current;
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== i && HABITS[n]) {
      setI(n);
      play('tick');
      localStorage.setItem('racha.last', HABITS[n].id);
    }
  };

  useEffect(() => {
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', HABITS[i].theme.bg);
    document.documentElement.style.background = HABITS[i].theme.bg;
  }, [i]);

  const go = (n) => {
    const el = track.current;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: n * el.clientWidth, behavior: reduce ? 'instant' : 'smooth' });
  };

  const onKey = (e) => {
    if (e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') go(Math.min(HABITS.length - 1, i + 1));
    if (e.key === 'ArrowLeft') go(Math.max(0, i - 1));
  };

  return (
    <main className="app" onKeyDown={onKey}>
      <p className="brand" aria-hidden="true">
        Racha <span className="num">{i + 1}/{HABITS.length}</span>
      </p>
      <button className="bell ghost-btn" aria-label="Ajustes y recordatorios" onClick={() => setBell(true)} style={{ '--soft': HABITS[i].theme.soft, '--ink': HABITS[i].theme.ink }}>
        <Bell size={20} />
      </button>
      <Notify open={bell} onClose={() => setBell(false)} t={HABITS[i].theme} />
      <div className="track" ref={track} onScroll={onScroll} aria-label="Hábitos. Desliza a los lados">
        {HABITS.map((h, n) => (
          <Card key={h.id} h={h} active={Math.abs(n - i) <= 1} />
        ))}
      </div>
      <nav className="dots" aria-label="Ir a un hábito">
        {HABITS.map((h, n) => (
          <button
            key={h.id}
            aria-label={h.n}
            aria-current={n === i ? 'true' : undefined}
            style={{ '--c': h.theme.accent }}
            onClick={() => go(n)}
          />
        ))}
      </nav>
    </main>
  );
}
