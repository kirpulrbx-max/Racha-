import { useState } from 'react';
import { BellRing, Copy, Check, Download, Upload } from 'lucide-react';
import { exportData, importData } from './store';
import { soundOn, setSoundOn, play } from './sound';
import Sheet from './Sheet';
import { isStandalone, pushSupported, enablePush, testNotification } from './push';

const SCHEDULE = [
  ['10:00 · 13:00 · 16:00 · 19:00', 'Toma un vaso de agua'],
  ['18:00', '¿Ya entrenaste?'],
  ['21:00', 'Registra tu día'],
  ['22:30', 'Hora de dormir'],
];

export default function Notify({ open, onClose, t }) {
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const ready = pushSupported() && isStandalone();

  const enable = async () => {
    setErr('');
    setBusy(true);
    try {
      setCode(await enablePush());
    } catch (e) {
      setErr(e.message === 'denied'
        ? 'Las notificaciones están bloqueadas. Actívalas en Configuración → Notificaciones → Racha y vuelve a intentar.'
        : 'No se pudo activar. Cierra la app por completo, ábrela de nuevo e intenta otra vez.');
    }
    setBusy(false);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErr('No se pudo copiar. Mantén presionado el código y elige Copiar.');
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title="Ajustes" t={t}>
      <SoundToggle />
      <h4 className="sec">Recordatorios</h4>
      <ul className="sched">
        {SCHEDULE.map(([h, m]) => (
          <li key={m}><b className="num">{h}</b><span>{m}</span></li>
        ))}
      </ul>
      <p className="sheet-p small">Hora de Venezuela. Pueden llegar unos minutos tarde.</p>

      {!ready ? (
        <p className="sheet-p">
          {pushSupported() || /iPhone|iPad/.test(navigator.userAgent)
            ? 'Para recibir notificaciones en iPhone, primero agrega Racha a tu pantalla de inicio: en Safari toca Compartir → Agregar a pantalla de inicio, y abre la app desde ese ícono.'
            : 'Este navegador no permite notificaciones.'}
        </p>
      ) : !code ? (
        <>
          <button className="btn block" onClick={enable} disabled={busy}><BellRing size={18} /> {busy ? 'Activando…' : 'Activar notificaciones'}</button>
          {err && <p className="err">{err}</p>}
        </>
      ) : (
        <>
          <p className="sheet-p">Listo en este iPhone. Último paso, una sola vez: pega este código en GitHub para que mande los recordatorios.</p>
          <textarea className="code" readOnly value={code} onFocus={(e) => e.target.select()} rows={3} aria-label="Código de notificaciones" />
          <button className="btn block" onClick={copy}>{copied ? <><Check size={18} /> Copiado</> : <><Copy size={18} /> Copiar código</>}</button>
          {err && <p className="err">{err}</p>}
          <ol className="howto">
            <li>En GitHub abre tu repositorio <b>Racha-</b> → <b>Settings</b>.</li>
            <li><b>Secrets and variables</b> → <b>Actions</b> → <b>New repository secret</b>.</li>
            <li>Name: <b>RACHA_PUSH</b>. Secret: pega el código. <b>Add secret</b>.</li>
          </ol>
          <p className="sheet-p small">Este código es privado: no lo compartas con nadie. Si vuelves a tocar Activar, se crea uno nuevo y hay que reemplazarlo en GitHub.</p>
          <button className="btn quiet block" onClick={() => testNotification()}>Probar notificación aquí</button>
        </>
      )}
      <Backup />
    </Sheet>
  );
}

function Backup() {
  const [msg, setMsg] = useState('');
  const [paste, setPaste] = useState('');
  const [bad, setBad] = useState(false);
  const save = async () => {
    try {
      await navigator.clipboard.writeText(exportData());
      setMsg('Respaldo copiado. Pégalo en Notas para guardarlo.');
    } catch {
      setPaste(exportData());
      setMsg('Copia el código de abajo manualmente (mantén presionado → Seleccionar todo → Copiar).');
    }
  };
  const restore = () => {
    try {
      importData(paste);
      setBad(false);
      setPaste('');
      setMsg('¡Listo! Tus rachas están de vuelta.');
    } catch {
      setBad(true);
    }
  };
  return (
    <section className="backup">
      <h4>Respaldo de tus datos</h4>
      <p className="sheet-p small">Tus rachas viven solo en este iPhone. Antes de borrar la app, copia el respaldo; después pégalo aquí.</p>
      <button className="btn quiet block" onClick={save}><Download size={18} /> Copiar respaldo</button>
      <textarea className="code" rows={3} value={paste} placeholder="Pega aquí tu respaldo para restaurarlo" onChange={(e) => { setPaste(e.target.value); setBad(false); }} aria-label="Código de respaldo" />
      {bad && <p className="err">Ese código no es un respaldo de Racha. Cópialo completo otra vez.</p>}
      <button className="btn block" disabled={!paste.trim()} onClick={restore}><Upload size={18} /> Restaurar</button>
      {msg && <p className="sheet-p small" role="status">{msg}</p>}
    </section>
  );
}

function SoundToggle() {
  const [on, setOn] = useState(soundOn());
  const flip = () => {
    setSoundOn(!on);
    setOn(!on);
    if (!on) play('yes');
  };
  return (
    <button className="toggle" role="switch" aria-checked={on} onClick={flip}>
      <span>
        <b>Sonidos</b>
        <small>Con el iPhone en silencio no suenan.</small>
      </span>
      <i aria-hidden="true" />
    </button>
  );
}
