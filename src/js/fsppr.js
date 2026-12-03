import { initTabs } from './modules/tabs.js';
import { registerFspprComponents } from './modules/components/fsppr-components.js';
import { initUIControls } from './uiControls.js';

registerFspprComponents();

document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initUIControls();

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('../sw.js').catch(error => {
            console.error('[FSPPR] Service worker registration failed:', error);
        });
    }
});
