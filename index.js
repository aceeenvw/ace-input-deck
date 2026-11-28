import { mountDeck, unmountDeck } from './deck.js';
import { defaultButtons } from './defaults.js';
import { mountSettings } from './settings.js';
import { loadState } from './store.js';

const VERSION = '2.0.0';

jQuery(() => {
    loadState(defaultButtons);
    mountDeck(VERSION);
    mountSettings();
    window.addEventListener('pagehide', unmountDeck, { once: true });
});
