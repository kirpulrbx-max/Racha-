// Web push without a server: the phone makes its own VAPID key pair, subscribes,
// and hands back one bundle that the GitHub Action uses to send reminders.

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

export const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export async function enablePush() {
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('denied');
  const reg = await navigator.serviceWorker.ready;
  // a new key pair each time, so any old subscription is replaced
  const old = await reg.pushManager.getSubscription();
  if (old) await old.unsubscribe();
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
  const pubRaw = await crypto.subtle.exportKey('raw', kp.publicKey);
  const { d } = await crypto.subtle.exportKey('jwk', kp.privateKey);
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: fromB64u(b64u(pubRaw)) });
  const bundle = { sub: sub.toJSON(), pub: b64u(pubRaw), priv: d };
  return btoa(JSON.stringify(bundle));
}

export async function testNotification() {
  const reg = await navigator.serviceWorker.ready;
  await reg.showNotification('Racha', { body: 'Así se verán tus recordatorios.', icon: './icon-192.png', data: { h: 'agua' } });
}
