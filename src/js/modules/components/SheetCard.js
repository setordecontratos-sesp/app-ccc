import { createCardAnchor } from './cardUtils.js';

const SHEET_PATH = 'M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M8 3v18 M2 9h20 M2 15h20';

export class SheetCard extends HTMLElement {
    connectedCallback() {
        const label = this.getAttribute('label') || '';
        this.replaceChildren(createCardAnchor({
            href: this.getAttribute('href'),
            label,
            title: this.getAttribute('title') || label,
            className: 'sheet-card',
            path: SHEET_PATH,
        }));
    }
}
