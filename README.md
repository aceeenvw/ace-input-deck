# ⊹ ACE INPUT DECK ⊹

A slim row of insert buttons above the SillyTavern chat input. Tap a button to drop in quotes, asterisks, dashes or any snippet you use often.

## Installation

In SillyTavern **1.18.0+**, open **Extensions → Install Extension** and paste:

```text
https://github.com/aceeenvw/ace-input-deck
```

## Using the deck

- Tap a button to insert its text at the cursor. The keyboard stays open, and **Ctrl/Cmd+Z** undoes the insert.
- Select text first to wrap it: `word` becomes `*word*`, `"word"` or `«word»`.
- Swipe the row sideways when it's longer than the screen. With a mouse, the wheel scrolls it too.
- Tap the chevron on the left to fold the deck into a small **⊹ INPUT DECK ⊹** tab.

## Buttons

Open **Extensions → ⊹ ACE INPUT DECK ⊹** to manage the deck:

- **Show input deck** turns the row on or off.
- Each button can be shown or hidden, moved up or down to set its place on the deck, edited or deleted.
- **Add button** asks for a **Label**, an optional **Tooltip**, the **Text to insert** and **Insert at**: **Cursor**, **Start** or **End** of the input.
- Put `|` in the text where you want to type next, for example `"|"` or `<ooc>|</ooc>`. Selected text goes there too. Only the first `|` counts, so any later ones are inserted as written.
- **Export** and **Import** save and load your buttons as JSON. Files from 1.x work.
- **Restore defaults** brings back the starter set: quotes, asterisks, guillemets, brackets, dashes, an `<ooc>` block and more.

English and Russian are supported. Inspired by 输入助手.

## License & Credit

Licensed under [AGPL-3.0-or-later](./LICENSE). Forks and redistributions must keep the copyright, license and credit notices. A link back to this project is appreciated.

> [Ace Input Deck](https://github.com/aceeenvw/ace-input-deck) by **aceenvw**.
