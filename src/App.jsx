import { useEffect, useRef, useState } from 'react';
import { HABITS } from './habits';
import Card from './Card';

export default function App() {
  const track = useRef(null);
  const [i, setI] = useState(() => Math.max(0, HABITS.findIndex((h) => h.id === localStorage.getItem('racha.last'))));

  // Start on the last habit you looked at
  useEffect(() => {
    const el = track.current;
    el.scrollTo({ left: i * el.clientWidth, behavior: 'instant' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onScroll = () => {
    const el = track.current;
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== i && HABITS[n]) {
      setI(n);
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
