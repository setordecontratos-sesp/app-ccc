const MAIN_TAB_SELECTOR = '.tab-btn';
const MAIN_PANEL_SELECTOR = '.tab-content';
const SUBTAB_SELECTOR = '.subtab-btn';
const SUBPANEL_SELECTOR = '.subtab-content';

function isEnabled(button) {
    return button.dataset.enabled !== 'false' && !button.disabled;
}

function configureTabGroup(nav, buttons, panels, getPanelId, buttonSelector) {
    const panelByButton = new Map();
    const buttonByPanel = new Map();

    buttons.forEach(button => {
        const panelId = getPanelId(button);
        const matches = panels.filter(panel => panel.id === panelId);
        const panel = matches.length === 1 ? matches[0] : null;

        if (!panelId || !panel) {
            console.error(`[Tabs] Expected exactly one panel for tab "${panelId || '(missing id)'}".`);
            button.hidden = true;
            return;
        }

        if (buttonByPanel.has(panel)) {
            console.error(`[Tabs] More than one tab targets panel "${panelId}".`);
            button.hidden = true;
            return;
        }

        panelByButton.set(button, panel);
        buttonByPanel.set(panel, button);
        button.setAttribute('role', 'tab');
        button.setAttribute('aria-controls', panel.id);
        button.setAttribute('aria-selected', 'false');
        button.tabIndex = -1;

        if (!button.id) button.id = `tab-btn-${panel.id}`;

        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('tabindex', '0');
        panel.setAttribute('aria-labelledby', button.id);
    });

    panels.forEach(panel => {
        if (!buttonByPanel.has(panel)) {
            console.error(`[Tabs] Panel "${panel.id || '(missing id)'}" has no tab button.`);
            panel.hidden = true;
        }
    });

    buttons.forEach(button => {
        const panel = panelByButton.get(button);
        const enabled = isEnabled(button) && Boolean(panel);
        button.hidden = !enabled;
        if (panel) panel.hidden = !enabled;
    });

    const enabledButtons = buttons.filter(button => !button.hidden);
    if (enabledButtons.length === 0) {
        buttons.forEach(button => button.classList.remove('active'));
        panels.forEach(panel => {
            panel.classList.remove('active');
            panel.hidden = true;
        });
        console.error('[Tabs] A tab group must contain at least one enabled tab.');
        return null;
    }

    const initialButton = enabledButtons.find(button => button.classList.contains('active'))
        || enabledButtons[0];

    function activate(button) {
        if (!enabledButtons.includes(button)) return;

        buttons.forEach(candidate => {
            const active = candidate === button;
            candidate.classList.toggle('active', active);
            candidate.setAttribute('aria-selected', active ? 'true' : 'false');
            candidate.tabIndex = active ? 0 : -1;

            const panel = panelByButton.get(candidate);
            if (panel) {
                panel.classList.toggle('active', active);
                panel.hidden = !active;
            }
        });
    }

    activate(initialButton);

    nav.addEventListener('click', event => {
        const target = event.target instanceof Element
            ? event.target.closest(buttonSelector)
            : null;
        if (!target || !nav.contains(target)) return;
        activate(target);
    });

    nav.addEventListener('keydown', event => {
        const current = event.target instanceof Element
            ? event.target.closest(buttonSelector)
            : null;
        const index = enabledButtons.indexOf(current);
        if (index < 0) return;

        let nextIndex = -1;
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % enabledButtons.length;
        if (event.key === 'ArrowLeft') nextIndex = (index - 1 + enabledButtons.length) % enabledButtons.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = enabledButtons.length - 1;
        if (nextIndex < 0) return;

        event.preventDefault();
        const nextButton = enabledButtons[nextIndex];
        nextButton.focus();
        nextButton.click();
    });

    return { activate, panelByButton };
}

function findSubtabPanelContainer(nav, ownerPanel) {
    let ancestor = nav;

    while (ancestor && ancestor !== ownerPanel) {
        let sibling = ancestor.nextElementSibling;
        while (sibling) {
            if (sibling.matches('.subtab-contents')) return sibling;
            sibling = sibling.nextElementSibling;
        }
        ancestor = ancestor.parentElement;
    }

    return null;
}

export function initTabs() {
    const mainTabNav = document.getElementById('main-tab-nav');
    const mobileDetails = document.getElementById('mobile-tab-details');

    if (mainTabNav) {
        const mainScope = mainTabNav.closest('.card') || document;
        const mainPanels = Array.from(mainScope.querySelectorAll(MAIN_PANEL_SELECTOR));
        const mainButtons = Array.from(mainTabNav.querySelectorAll(MAIN_TAB_SELECTOR));

        mainTabNav.setAttribute('role', 'tablist');
        const mainGroup = configureTabGroup(
            mainTabNav,
            mainButtons,
            mainPanels,
            button => button.dataset.tab,
            MAIN_TAB_SELECTOR
        );
        if (mainGroup) {
            mainTabNav.addEventListener('click', event => {
                const button = event.target instanceof Element
                    ? event.target.closest(MAIN_TAB_SELECTOR)
                    : null;
                if (button && mainTabNav.contains(button) && !button.hidden) {
                    mobileDetails?.removeAttribute('open');
                }
            });
        }
    }

    document.querySelectorAll('.subtab-nav').forEach(nav => {
        const ownerPanel = nav.closest(MAIN_PANEL_SELECTOR);
        const panelContainer = ownerPanel && findSubtabPanelContainer(nav, ownerPanel);

        if (!ownerPanel || !panelContainer) {
            console.error('[Tabs] Subtab navigation requires a parent tab panel and .subtab-contents.');
            return;
        }

        const panels = Array.from(panelContainer.querySelectorAll(SUBPANEL_SELECTOR));
        const buttons = Array.from(nav.querySelectorAll(SUBTAB_SELECTOR));
        const group = configureTabGroup(
            nav,
            buttons,
            panels,
            button => button.dataset.subtab,
            SUBTAB_SELECTOR
        );

        if (group) {
            nav.addEventListener('click', event => {
                const button = event.target instanceof Element
                    ? event.target.closest(SUBTAB_SELECTOR)
                    : null;
                if (!button || !nav.contains(button) || button.hidden) return;

                const panel = group.panelByButton.get(button);
                const firstInput = panel?.querySelector('input, select, textarea, button');
                if (firstInput) firstInput.focus();
            });
        }
    });
}

