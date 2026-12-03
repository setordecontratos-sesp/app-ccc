import { createCardAnchor } from './cardUtils.js';

const FOLDER_PATH = 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z';

export class FolderCard extends HTMLElement {
    connectedCallback() {
        const label = this.getAttribute('label') || '';
        this.replaceChildren(createCardAnchor({
            href: this.getAttribute('href'),
            label,
            title: this.getAttribute('title') || label,
            className: 'folder-card',
            path: FOLDER_PATH,
        }));
    }
}
