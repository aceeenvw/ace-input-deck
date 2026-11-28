const STRINGS = {
    en: {
        deck: 'Input deck',
        toggle: 'Show or hide the input deck',
        deckEmpty: 'No buttons yet. Add some in Extensions.',
        intro: 'Tap a button to insert its text into the chat input. Select text first to wrap it.',
        showDeck: 'Show input deck',
        showDeckDesc: 'A slim scrolling row of buttons above the chat input.',
        sectionButtons: 'Buttons',
        count: '{count} buttons',
        listEmpty: 'No buttons yet. Add one or restore the defaults.',
        visible: 'Show on deck',
        moveUp: 'Move up',
        moveDown: 'Move down',
        edit: 'Edit',
        remove: 'Delete',
        add: 'Add button',
        fieldName: 'Label',
        fieldDesc: 'Tooltip',
        fieldContent: 'Text to insert',
        contentHint: 'Put | where you want to type next. Selected text goes there too. Only the first | counts.',
        fieldWhere: 'Insert at',
        whereCursor: 'Cursor',
        whereStart: 'Start',
        whereEnd: 'End',
        save: 'Save',
        cancel: 'Cancel',
        required: 'Add a label and text to insert.',
        deleteConfirm: 'Delete “{name}”?',
        restore: 'Restore defaults',
        restoreConfirm: 'Replace all buttons with the default set?',
        importAdd: 'Add',
        importReplace: 'Replace',
        added: 'Added {count} buttons.',
        exportJson: 'Export',
        importJson: 'Import',
        importAsk: 'Add {count} imported buttons to your deck, or replace the current ones?',
        importInvalid: 'This file has no Input Deck buttons.',
        importTooLarge: 'This file is too large.',
    },
    ru: {
        deck: 'Панель вставки',
        toggle: 'Показать или скрыть панель вставки',
        deckEmpty: 'Кнопок пока нет. Добавьте их в Расширениях.',
        intro: 'Нажмите кнопку, чтобы вставить её текст в поле ввода. Выделите текст, чтобы обернуть его.',
        showDeck: 'Показывать панель',
        showDeckDesc: 'Узкая прокручиваемая строка кнопок над полем ввода.',
        sectionButtons: 'Кнопки',
        count: 'Кнопок: {count}',
        listEmpty: 'Кнопок пока нет. Добавьте свою или верните стандартные.',
        visible: 'Показывать на панели',
        moveUp: 'Выше',
        moveDown: 'Ниже',
        edit: 'Изменить',
        remove: 'Удалить',
        add: 'Добавить кнопку',
        fieldName: 'Надпись',
        fieldDesc: 'Подсказка',
        fieldContent: 'Текст для вставки',
        contentHint: 'Поставьте | там, где продолжите печатать. Выделенный текст тоже попадёт туда. Считается только первая |.',
        fieldWhere: 'Куда вставлять',
        whereCursor: 'К курсору',
        whereStart: 'В начало',
        whereEnd: 'В конец',
        save: 'Сохранить',
        cancel: 'Отмена',
        required: 'Добавьте надпись и текст для вставки.',
        deleteConfirm: 'Удалить «{name}»?',
        restore: 'Вернуть стандартные',
        restoreConfirm: 'Заменить все кнопки стандартным набором?',
        importAdd: 'Добавить',
        importReplace: 'Заменить',
        added: 'Добавлено кнопок: {count}.',
        exportJson: 'Экспорт',
        importJson: 'Импорт',
        importAsk: 'Добавить импортированные кнопки ({count}) к текущим или заменить их?',
        importInvalid: 'В этом файле нет кнопок Input Deck.',
        importTooLarge: 'Файл слишком большой.',
    },
};

const language = (() => {
    try {
        const locale = SillyTavern.getContext().getCurrentLocale?.() || navigator.language || 'en';
        return String(locale).toLowerCase().startsWith('ru') ? 'ru' : 'en';
    } catch {
        return 'en';
    }
})();

export function t(key, vars = {}) {
    let value = STRINGS[language][key] || STRINGS.en[key] || key;
    for (const [name, replacement] of Object.entries(vars)) {
        value = value.replaceAll(`{${name}}`, String(replacement));
    }
    return value;
}
