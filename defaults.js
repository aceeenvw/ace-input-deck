import { normalizeButtons } from './store.js';

const row = (name, description, content, where = 'cursor') => ({ name, description, content, where });

const ROWS = [
    row('""', 'Dialogue', '"|"'),
    row('**', 'Thoughts / italics', '*|*'),
    row('****', 'Bold', '**|**'),
    row('«»', 'Guillemets', '«|»'),
    row('***', 'Bold italics', '***|***'),
    row('[ ]', 'Action / stage', '[|]'),
    row('( )', 'Aside', '(|)'),
    row('—', 'Em dash', '—'),
    row('…', 'Ellipsis', '…'),
    row('OOC', 'Out-of-character note', '<ooc>\n|\n</ooc>'),
    row('⏎', 'New line at the end', '\n', 'end'),
    row('<user>', 'User tag', '<user>', 'end'),
];

export const defaultButtons = () => normalizeButtons(ROWS, true);
