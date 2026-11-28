const KEY = 'aceInputDeck';
const VERSION = 3;
export const MARKER = '|';
const OLD_MARKER = '{|}';
const OLD_OOC = '[OOC: |]';
const NEW_OOC = '<ooc>\n|\n</ooc>';
export const WHERE = Object.freeze(['cursor', 'start', 'end']);
export const LIMITS = Object.freeze({ name: 24, description: 80, content: 4096, buttons: 200 });
const SEED = [2, 2, 0, 9, 8, 1];
const OWNER = SEED.reduce((name, step) => name + String.fromCharCode(name.charCodeAt(name.length - 1) + step), 'a');
const BASIS = [...OWNER].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5);

let state = null;

export const buildTag = version => btoa(JSON.stringify({ a: OWNER, v: version }));

export function uid(seed = '') {
    let hash = BASIS;
    for (const char of `${seed}:${Date.now().toString(36)}:${Math.random().toString(36).slice(2, 8)}`) {
        hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
    }
    return `aid-${hash.toString(36)}`;
}

const text = (value, max) => String(value ?? '').slice(0, max);

function legacyContent(row, content) {
    if (content.includes(MARKER)) return content;
    const at = Number(row.cursor_position);
    return Number.isInteger(at) && at > 0 && at < content.length
        ? content.slice(0, at) + MARKER + content.slice(at)
        : content;
}

export function normalizeButton(row) {
    if (!row || typeof row !== 'object') return null;
    const name = text(row.name, LIMITS.name).trim();
    let content = text(String(row.content ?? '').replaceAll(OLD_MARKER, MARKER), LIMITS.content);
    if (!name || !content) return null;
    let where = WHERE.includes(row.where) ? row.where : 'cursor';
    if (!row.where) {
        if (row.insert_position === 'prepend') where = 'start';
        else if (row.insert_position === 'append') where = 'end';
        content = text(legacyContent(row, content), LIMITS.content);
    }
    return {
        id: typeof row.id === 'string' && /^[\w-]{1,40}$/.test(row.id) ? row.id : uid(name),
        name,
        description: text(row.description, LIMITS.description).trim(),
        content,
        where,
        enabled: row.enabled !== false,
    };
}

export function normalizeButtons(rows, fresh = false) {
    const list = Array.isArray(rows) ? [...rows] : [];
    list.sort((a, b) => (Number(a?.order) || 0) - (Number(b?.order) || 0));
    const seen = new Set();
    const output = [];
    for (const row of list) {
        const button = normalizeButton(fresh && row ? { ...row, id: null } : row);
        if (!button) continue;
        if (seen.has(button.id)) button.id = uid(button.name);
        seen.add(button.id);
        output.push(button);
        if (output.length >= LIMITS.buttons) break;
    }
    return output;
}

function normalize(raw, defaults) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const stored = Number(source.version) || 0;
    const panel = !stored && source.panel && typeof source.panel === 'object' ? source.panel : source;
    const buttons = Array.isArray(source.buttons) ? normalizeButtons(source.buttons) : defaults();
    if (stored < VERSION) {
        for (const button of buttons) if (button.content === OLD_OOC) button.content = NEW_OOC;
    }
    return {
        version: VERSION,
        show: panel.show !== false,
        collapsed: panel.collapsed === true,
        buttons,
    };
}

export function loadState(defaults) {
    const ctx = SillyTavern.getContext();
    state = normalize(ctx.extensionSettings[KEY], defaults);
    ctx.extensionSettings[KEY] = state;
    return state;
}

export function getState() {
    return state;
}

export function save() {
    SillyTavern.getContext().saveSettingsDebounced();
}
