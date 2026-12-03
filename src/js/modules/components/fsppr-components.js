import { FolderCard } from './FolderCard.js';
import { SheetCard } from './SheetCard.js';

export function registerFspprComponents() {
    if (!customElements.get('sheet-card')) {
        customElements.define('sheet-card', SheetCard);
    }
    if (!customElements.get('folder-card')) {
        customElements.define('folder-card', FolderCard);
    }
}
