import { insertButton } from './editor.js';
import { t } from './i18n.js';
import { buildTag, getState, save } from './store.js';

let root = null;
let row = null;
let toggle = null;
let controller = null;

function keepFocus(event) {
    if (event.button === 0 && event.target.closest('.aid-key')) event.preventDefault();
}

function onClick(event) {
    const key = event.target.closest('.aid-key');
    const textarea = document.getElementById('send_textarea');
    if (!key || !textarea || textarea.disabled || textarea.readOnly) return;
    const button = getState().buttons.find(item => item.id === key.dataset.id);
    if (button) insertButton(textarea, button);
}

function onWheel(event) {
    if (!event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (row.scrollWidth <= row.clientWidth) return;
    row.scrollLeft += event.deltaY;
    event.preventDefault();
}

function setCollapsed(collapsed) {
    root.classList.toggle('aid-collapsed', collapsed);
    toggle.setAttribute('aria-expanded', String(!collapsed));
}

export function renderDeck() {
    if (!root) return;
    const state = getState();
    root.hidden = !state.show;
    setCollapsed(state.collapsed);
    const keys = state.buttons.filter(button => button.enabled).map(button => {
        const key = document.createElement('button');
        key.type = 'button';
        key.className = 'aid-key';
        key.dataset.id = button.id;
        key.textContent = button.name;
        if (button.description) key.title = button.description;
        return key;
    });
    if (!keys.length) {
        const empty = document.createElement('span');
        empty.className = 'aid-empty';
        empty.textContent = t('deckEmpty');
        keys.push(empty);
    }
    row.replaceChildren(...keys);
}

export function mountDeck(version) {
    const form = document.getElementById('send_form');
    if (root || !form) return;
    controller = new AbortController();
    const { signal } = controller;

    root = document.createElement('div');
    root.id = 'ace_input_deck';
    root.dataset.build = buildTag(version);
    root.setAttribute('role', 'toolbar');
    root.setAttribute('aria-label', t('deck'));

    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'aid-toggle';
    toggle.title = t('toggle');
    toggle.setAttribute('aria-label', t('toggle'));
    toggle.innerHTML = '<span class="aid-label" aria-hidden="true">⊹ INPUT DECK ⊹</span><i class="fa-solid fa-chevron-left" aria-hidden="true"></i>';

    row = document.createElement('div');
    row.className = 'aid-row';

    root.append(toggle, row);
    form.insertBefore(root, document.getElementById('nonQRFormItems'));

    toggle.addEventListener('mousedown', event => event.preventDefault(), { signal });
    toggle.addEventListener('click', () => {
        const state = getState();
        state.collapsed = !state.collapsed;
        setCollapsed(state.collapsed);
        save();
    }, { signal });
    row.addEventListener('mousedown', keepFocus, { signal });
    row.addEventListener('click', onClick, { signal });
    row.addEventListener('wheel', onWheel, { passive: false, signal });
    renderDeck();
}

export function unmountDeck() {
    controller?.abort();
    root?.remove();
    root = row = toggle = controller = null;
}
