const ALLOWED_CARD_HOSTS = new Set(['docs.google.com', 'drive.google.com']);
const SVG_NS = 'http://www.w3.org/2000/svg';

export function assertSafeCardHref(href) {
    if (href === '#') return href;

    let url;
    try {
        url = new URL(href);
    } catch {
        throw new TypeError('Card links must be an absolute HTTPS URL or the existing # placeholder.');
    }

    if (
        url.protocol !== 'https:'
        || !ALLOWED_CARD_HOSTS.has(url.hostname)
        || url.username
        || url.password
    ) {
        throw new TypeError(`Card link host or protocol is not allowed: ${url.origin}`);
    }

    return href;
}

export function resolveCardHref(href) {
    if (href === null || href === '') {
        console.warn('[Cards] Empty href; preserving the existing # placeholder behavior.');
        return '#';
    }

    return assertSafeCardHref(href);
}

export function createCardAnchor({ href, label, title, className, path }) {
    const safeHref = resolveCardHref(href);

    const anchor = document.createElement('a');
    anchor.setAttribute('href', safeHref);
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.className = className;
    anchor.title = title;

    const icon = document.createElementNS(SVG_NS, 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('fill', 'none');
    icon.setAttribute('stroke', 'currentColor');
    icon.setAttribute('stroke-width', '1.5');
    icon.setAttribute('stroke-linecap', 'round');
    icon.setAttribute('stroke-linejoin', 'round');
    icon.setAttribute('aria-hidden', 'true');

    const iconPath = document.createElementNS(SVG_NS, 'path');
    iconPath.setAttribute('d', path);
    icon.append(iconPath);

    const text = document.createElement('span');
    text.textContent = label;
    anchor.append(icon, text);

    return anchor;
}
