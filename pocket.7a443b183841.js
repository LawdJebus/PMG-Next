/** Pocket presentation: rearrange existing generic color and navigation controls.
 * No editing commands, scene data, or asset changes. */
export function mountPocket(doc) {
    const body = doc.body, dock = doc.querySelector('#pmgShapeDock');
    const tray = doc.querySelector('#t612Color');
    const head = tray?.querySelector('.t612Head');
    const expand = doc.querySelector('#t612Expand');
    const pick = doc.querySelector('#t612Pick');
    const row = tray?.querySelector('.t612ColorRow');
    const sample = doc.querySelector('#t612Sample');
    if (!dock || !tray || !head || !expand || !pick || !row || !sample)
        return false;
    if (body.dataset.pmgPocket)
        return true;
    body.dataset.pmgPocket = '8.3';
    // Move the existing eyedropper button, preserving its original handler.
    head.insertBefore(pick, head.querySelector('[data-dockbtn]'));
    row.setAttribute('aria-label', 'Custom color value');
    sample.setAttribute('aria-label', 'Current color preview');
    const sync = () => {
        const on = tray.dataset.expanded === 'true';
        const label = on ? 'Palette' : 'Custom';
        if (expand.textContent !== label)
            expand.textContent = label;
        expand.setAttribute('aria-label', on ? 'Show quick palette' : 'Show custom color picker');
        expand.setAttribute('aria-expanded', String(on));
    };
    new MutationObserver(sync).observe(tray, { attributes: true, attributeFilter: ['data-expanded', 'hidden'] });
    sync();
    const ink = dock.querySelector('input[type=color]');
    if (ink) {
        ink.title = 'Color for new elements';
        ink.setAttribute('aria-label', 'Color for new elements');
    }
    return true;
}
if (typeof window !== 'undefined') {
    const start = () => { if (mountPocket(document))
        return; const ob = new MutationObserver(() => { if (mountPocket(document))
        ob.disconnect(); }); ob.observe(document.body, { childList: true, subtree: true }); setTimeout(() => ob.disconnect(), 5000); };
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start, { once: true });
    else
        start();
}
