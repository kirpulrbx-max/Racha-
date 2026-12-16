// Sends one reminder to the phone. Run by .github/workflows/recordatorios.yml.
// RACHA_PUSH is the code from the app (Recordatorios → Copiar código).
import webpush from 'web-push';

// Cron (UTC) → message. Venezuela is UTC−4 all year.
const MESSAGES = {
  '2 12 * * *': { title: '☀️ Skincare de mañana', body: 'Limpiador, hidratante y bloqueador. Enciende el sol.', h: 'skincare' },
  '2 14 * * *': { title: '💧 Agua', body: 'Toma un vaso de agua y súmalo a tu vaso.', h: 'agua' },
  '2 17 * * *': { title: '💧 Agua', body: 'Hora de otro vaso de agua.', h: 'agua' },
  '2 20 * * *': { title: '💧 Agua', body: 'Un vaso más. ¿Cómo va tu meta?', h: 'agua' },
  '2 22 * * *': { title: '💪 ¿Ya entrenaste?', body: 'Abre Racha y empieza el cronómetro.', h: 'entreno' },
  '2 23 * * *': { title: '💧 Agua', body: 'Último vaso de la tarde.', h: 'agua' },
  '2 1 * * *': { title: '🔥 Registra tu día', body: 'Frutas, lectura, caminata: anota lo que hiciste hoy.', h: 'frutas' },
  '32 1 * * *': { title: '🌙 Skincare de noche', body: 'Limpiador e hidratante. Enciende la luna.', h: 'skincare' },
  '32 2 * * *': { title: '😴 Hora de dormir', body: 'Ve apagando todo para dormir antes de las 11.', h: 'dormir' },
};

const raw = process.env.RACHA_PUSH;
if (!raw) {
  console.error('Falta el secreto RACHA_PUSH. Cópialo de la app: campana → Activar notificaciones.');
  process.exit(1);
}
let bundle;
try {
  bundle = JSON.parse(Buffer.from(raw.trim(), 'base64').toString('utf8'));
} catch {
  console.error('RACHA_PUSH no es un código válido. Cópialo otra vez desde la app.');
  process.exit(1);
}

const cron = process.env.CRON || '';
const msg = MESSAGES[cron] || {
  title: process.env.TITLE || '🔥 Racha',
  body: process.env.BODY || 'Prueba de recordatorio: si ves esto, todo funciona.',
  h: 'agua',
};

webpush.setVapidDetails('https://github.com', bundle.pub, bundle.priv);
try {
  const r = await webpush.sendNotification(bundle.sub, JSON.stringify(msg), { TTL: 3600, urgency: 'normal' });
  console.log('Enviado:', msg.title, '→', r.statusCode);
} catch (e) {
  if (e.statusCode === 404 || e.statusCode === 410) {
    console.error('El iPhone ya no acepta este código. En la app toca la campana → Activar notificaciones y reemplaza RACHA_PUSH.');
  } else {
    console.error('Error al enviar:', e.statusCode, e.body || e.message);
  }
  process.exit(1);
}
