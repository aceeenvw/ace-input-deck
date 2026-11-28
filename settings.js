import { renderDeck } from './deck.js';
import { t } from './i18n.js';
import { defaultButtons } from './defaults.js';
import { LIMITS, MARKER, WHERE, getState, normalizeButtons, save, uid } from './store.js';

const MAX_FILE = 1024 * 1024;
const SCHEMA = 'ace-input-deck/v1';
const LEGACY_WHERE = { cursor: 'as_is', start: 'prepend', end: 'append' };
const WHERE_LABEL = { cursor: 'whereCursor', start: 'whereStart', end: 'whereEnd' };

let list = null;
let count = null;
let form = null;
let editingId = null;

function h(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
        if (key === 'class') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children.filter(Boolean));
    return node;
}

const iconButton = (icon, label, onclick, extra = '') => h('button', {
    type: 'button', class: `menu_button aid-icon ${extra}`.trim(), title: label, 'aria-label': label, onclick,
}, h('i', { class: `fa-solid ${icon}`, 'aria-hidden': 'true' }));

function commit() {
    save();
    renderDeck();
    renderList();
}

async function confirm(text) {
    const ctx = SillyTavern.getContext();
    return await ctx.callGenericPopup(h('p', { text }), ctx.POPUP_TYPE.CONFIRM) === ctx.POPUP_RESULT.AFFIRMATIVE;
}

function move(index, step) {
    const { buttons } = getState();
    const target = index + step;
    if (target < 0 || target >= buttons.length) return;
    [buttons[index], buttons[target]] = [buttons[target], buttons[index]];
    commit();
    list.querySelectorAll('.aid-item')[target]?.querySelector(step < 0 ? '.aid-up' : '.aid-down')?.focus();
}

function renderList() {
    const { buttons } = getState();
    count.textContent = t('count', { count: buttons.length });
    if (!buttons.length) {
        list.replaceChildren(h('p', { class: 'aid-hint', text: t('listEmpty') }));
        return;
    }
    list.replaceChildren(...buttons.map((button, index) => h('li', { class: 'aid-item' },
        h('input', {
            type: 'checkbox', title: t('visible'), 'aria-label': `${t('visible')}: ${button.name}`,
            ...(button.enabled ? { checked: true } : {}),
            onchange: event => { button.enabled = event.target.checked; save(); renderDeck(); },
        }),
        h('span', { class: 'aid-item-name', text: button.name, title: button.description || button.content }),
        h('span', { class: 'aid-item-preview', text: button.content.replaceAll('\n', '⏎') }),
        iconButton('fa-arrow-up', t('moveUp'), () => move(index, -1), 'aid-up'),
        iconButton('fa-arrow-down', t('moveDown'), () => move(index, 1), 'aid-down'),
        iconButton('fa-pen', t('edit'), () => openForm(button)),
        iconButton('fa-trash-can', t('remove'), async () => {
            if (!await confirm(t('deleteConfirm', { name: button.name }))) return;
            const at = getState().buttons.indexOf(button);
            if (at >= 0) getState().buttons.splice(at, 1);
            if (editingId === button.id) closeForm();
            commit();
        }, 'aid-danger'),
    )));
}

function openForm(button = null) {
    editingId = button?.id || null;
    form.elements.name.value = button?.name || '';
    form.elements.description.value = button?.description || '';
    form.elements.content.value = button?.content || '';
    form.elements.where.value = button?.where || 'cursor';
    form.querySelector('.aid-error').textContent = '';
    form.hidden = false;
    form.elements.name.focus({ preventScroll: true });
    form.scrollIntoView({ block: 'nearest' });
}

function closeForm() {
    editingId = null;
    form.hidden = true;
    form.reset();
}

function onSubmit(event) {
    event.preventDefault();
    const fields = form.elements;
    const name = fields.name.value.trim();
    const content = fields.content.value;
    if (!name || !content) {
        form.querySelector('.aid-error').textContent = t('required');
        return;
    }
    const { buttons } = getState();
    const current = buttons.find(button => button.id === editingId);
    const data = {
        name, content,
        description: fields.description.value.trim(),
        where: WHERE.includes(fields.where.value) ? fields.where.value : 'cursor',
    };
    if (current) Object.assign(current, data);
    else if (buttons.length < LIMITS.buttons) buttons.push({ id: uid(name), enabled: true, ...data });
    closeForm();
    commit();
}

function buildForm() {
    const field = (label, control, hint) => h('label', { class: 'aid-field' },
        h('span', { text: label }), control, hint && h('small', { class: 'aid-hint', text: hint }));
    return h('form', { class: 'aid-form', hidden: true, onsubmit: onSubmit },
        field(t('fieldName'), h('input', { name: 'name', class: 'text_pole', maxlength: LIMITS.name, required: true })),
        field(t('fieldDesc'), h('input', { name: 'description', class: 'text_pole', maxlength: LIMITS.description })),
        field(t('fieldContent'), h('textarea', {
            name: 'content', class: 'text_pole', rows: 3, maxlength: LIMITS.content, required: true, placeholder: `<ooc>\n${MARKER}\n</ooc>`,
        }), t('contentHint')),
        field(t('fieldWhere'), h('select', { name: 'where', class: 'text_pole' },
            ...WHERE.map(where => h('option', { value: where, text: t(WHERE_LABEL[where]) })))),
        h('p', { class: 'aid-error', role: 'alert' }),
        h('div', { class: 'aid-actions' },
            h('button', { type: 'submit', class: 'menu_button', text: t('save') }),
            h('button', { type: 'button', class: 'menu_button', text: t('cancel'), onclick: closeForm }),
        ),
    );
}

function addButtons(incoming, replace) {
    const state = getState();
    state.buttons = replace ? incoming : [...state.buttons, ...incoming].slice(0, LIMITS.buttons);
    closeForm();
    commit();
    toastr.success(t('added', { count: incoming.length }));
}

async function restoreDefaults() {
    if (await confirm(t('restoreConfirm'))) addButtons(defaultButtons(), true);
}

function exportButtons() {
    const payload = {
        $schema: SCHEMA,
        buttons: getState().buttons.map((button, order) => ({
            name: button.name,
            description: button.description,
            content: button.content,
            where: button.where,
            cursor_position: button.content.length,
            insert_position: LEGACY_WHERE[button.where],
            enabled: button.enabled,
            order,
        })),
    };
    const link = h('a', {
        href: URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })),
        download: `ace-input-deck-${new Date().toISOString().slice(0, 10)}.json`,
    });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 0);
}

async function importButtons(file) {
    if (!file) return;
    if (file.size > MAX_FILE) return toastr.error(t('importTooLarge'));
    let rows = null;
    try {
        const parsed = JSON.parse(await file.text());
        rows = Array.isArray(parsed) ? parsed : parsed?.buttons;
    } catch {}
    const buttons = normalizeButtons(rows, true);
    if (!buttons.length) return toastr.error(t('importInvalid'));
    const ctx = SillyTavern.getContext();
    const result = await ctx.callGenericPopup(h('p', { text: t('importAsk', { count: buttons.length }) }), ctx.POPUP_TYPE.TEXT, '', {
        okButton: t('importAdd'),
        cancelButton: t('cancel'),
        customButtons: [{ text: t('importReplace'), result: ctx.POPUP_RESULT.CUSTOM1 }],
    });
    if (result === ctx.POPUP_RESULT.AFFIRMATIVE) addButtons(buttons, false);
    else if (result === ctx.POPUP_RESULT.CUSTOM1) addButtons(buttons, true);
}

export function mountSettings() {
    if (document.querySelector('.ace-input-deck-settings')) return;
    const host = document.getElementById('extensions_settings') || document.getElementById('extensions_settings2');
    if (!host) return;
    const state = getState();

    list = h('ol', { class: 'aid-list' });
    count = h('span', { class: 'aid-count' });
    form = buildForm();
    const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true });
    file.addEventListener('change', () => {
        importButtons(file.files[0]);
        file.value = '';
    });

    host.append(h('div', { class: 'ace-input-deck-settings' },
        h('div', { class: 'inline-drawer' },
            h('div', { class: 'inline-drawer-toggle inline-drawer-header' },
                h('b', { text: '⊹ ACE INPUT DECK ⊹' }),
                h('div', { class: 'inline-drawer-icon fa-solid fa-circle-chevron-down down' })),
            h('div', { class: 'inline-drawer-content' },
                h('div', { class: 'aid-card' },
                    h('p', { class: 'aid-hint', text: t('intro') }),
                    h('label', { class: 'aid-block aid-switch' },
                        h('span', {}, h('b', { text: t('showDeck') }), h('small', { class: 'aid-hint', text: t('showDeckDesc') })),
                        h('input', {
                            type: 'checkbox', ...(state.show ? { checked: true } : {}),
                            onchange: event => { getState().show = event.target.checked; save(); renderDeck(); },
                        })),
                    h('section', {},
                        h('div', { class: 'aid-heading' }, h('h4', { text: t('sectionButtons') }), count),
                        list,
                        form,
                        h('div', { class: 'aid-actions' },
                            h('button', { type: 'button', class: 'menu_button', onclick: () => openForm() },
                                h('i', { class: 'fa-solid fa-plus', 'aria-hidden': 'true' }), t('add')),
                            h('button', { type: 'button', class: 'menu_button', onclick: exportButtons },
                                h('i', { class: 'fa-solid fa-file-export', 'aria-hidden': 'true' }), t('exportJson')),
                            h('button', { type: 'button', class: 'menu_button', onclick: () => file.click() },
                                h('i', { class: 'fa-solid fa-file-import', 'aria-hidden': 'true' }), t('importJson')),
                            h('button', { type: 'button', class: 'menu_button', onclick: restoreDefaults },
                                h('i', { class: 'fa-solid fa-rotate-left', 'aria-hidden': 'true' }), t('restore')),
                            file)),
                )))));
    renderList();
}
