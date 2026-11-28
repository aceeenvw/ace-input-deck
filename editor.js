import { MARKER } from './store.js';

const PAIRS = new Set(['«»', '»«', '[]', '()', '<>', '{}', '„“', '„"', '“”', '⟨⟩']);
// Single characters Draft Upgrader's auto-close would pair if inserted as typed text.
const PAIRED_KEYS = new Set(['"', '“', '„', '«', '*', '`', '[', '(', '{', '<']);

function wrapParts(content) {
    if (PAIRS.has(content)) return [content[0], content[1]];
    if (content.length % 2) return null;
    const half = content.length / 2;
    const open = content.slice(0, half);
    const close = content.slice(half);
    return close === [...open].reverse().join('') ? [open, close] : null;
}

function plan(button, value, start, end) {
    const { content, where } = button;
    const from = where === 'start' ? 0 : where === 'end' ? value.length : start;
    const to = where === 'cursor' ? end : from;
    const selected = value.slice(from, to);
    const at = content.indexOf(MARKER);
    const parts = at >= 0
        ? [content.slice(0, at), content.slice(at + MARKER.length)]
        : selected ? wrapParts(content) : null;
    if (!parts) return { from, to, text: content, start: from + content.length, end: from + content.length };
    const caret = from + parts[0].length;
    return { from, to, text: parts[0] + selected + parts[1], start: caret, end: caret + selected.length };
}

export function insertButton(textarea, button) {
    const before = textarea.value;
    const edit = plan(button, before, textarea.selectionStart ?? before.length, textarea.selectionEnd ?? before.length);
    const expected = before.slice(0, edit.from) + edit.text + before.slice(edit.to);
    if (document.activeElement !== textarea) textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(edit.from, edit.to);
    if (!(edit.text.length === 1 && PAIRED_KEYS.has(edit.text))) {
        // The native edit command keeps the browser's undo history.
        try { document.execCommand('insertText', false, edit.text); } catch {}
    }
    if (textarea.value === before) {
        textarea.setRangeText(edit.text, edit.from, edit.to, 'end');
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (textarea.value === expected) textarea.setSelectionRange(edit.start, edit.end);
}
