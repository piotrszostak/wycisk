import { mount } from 'svelte';
import '@fontsource-variable/space-grotesk';
import './app.css';
import App from './App.svelte';

const miejsce = document.getElementById('app');
if (!miejsce) throw new Error('Brak elementu #app w index.html');

mount(App, { target: miejsce });

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js')
    .catch((e: unknown) => console.warn('Aplikacja nie zadziała bez internetu:', e));
}
