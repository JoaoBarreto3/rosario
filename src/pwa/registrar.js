// App instalável / offline (só no build final, não no modo dev).
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('sw.js');
}
