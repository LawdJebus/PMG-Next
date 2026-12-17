/** Independent compact surface picker for the six existing neutral profiles. */
function mountSurfacePicker(doc, dock) {
    const body = doc.body, trigger = dock.querySelector('.pmg-dock-style');
    const profiles = Array.from(doc.querySelectorAll('#sw45profiles button'));
    if (!trigger || profiles.length !== 6)
        return;
    const tray = doc.createElement('section');
    tray.id = 'pmgSurfaceTray';
    tray.hidden = true;
    tray.setAttribute('aria-label', 'Surface');
    const head = doc.createElement('div');
    head.className = 'pmg-surface-head';
    const title = doc.createElement('strong');
    title.textContent = 'Surface';
    const close = doc.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Close surface picker');
    head.append(title, close);
    tray.append(head);
    const grid = doc.createElement('div');
    grid.className = 'pmg-surface-grid';
    tray.append(grid);
    const choices = profiles.map(source => { const b = doc.createElement('button'); b.type = 'button'; b.dataset.profile = source.dataset.p; const img = doc.createElement('canvas'); const label = doc.createElement('span'); label.textContent = source.textContent?.trim() || ''; b.append(img, label); b.setAttribute('aria-label', label.textContent); b.onclick = () => { source.click(); hide(true); }; grid.append(b); return { source, b, img }; });
    body.append(tray);
    trigger.setAttribute('aria-controls', tray.id);
    trigger.setAttribute('aria-expanded', 'false');
    function refresh() { for (const { source, b, img } of choices) {
        const c = source.querySelector('canvas');
        if (c) {
            img.width = c.width;
            img.height = c.height;
            img.getContext('2d')?.drawImage(c, 0, 0);
        }
        b.setAttribute('aria-pressed', String(source.getAttribute('aria-pressed') === 'true'));
    } }
    function place() { const r = dock.getBoundingClientRect(); tray.style.bottom = Math.max(0, innerHeight - r.top + 6) + 'px'; }
    function hide(focus = false) { if (tray.hidden)
        return; tray.hidden = true; trigger.setAttribute('aria-expanded', 'false'); if (focus)
        trigger.focus({ preventScroll: true }); }
    close.onclick = () => hide(true);
    const old = trigger.onclick;
    trigger.onclick = e => { if (!body.hasAttribute('data-touch61'))
        return old?.call(trigger, e); if (!tray.hidden) {
        hide();
        return;
    } const active = body.dataset.mobilePanel; if (active && active !== 'canvas')
        doc.querySelector('.mobilebar [data-mobile="' + active + '"]')?.click(); const colorClose = doc.querySelector('#t612Color:not([hidden]) [data-close]'); colorClose?.click(); refresh(); place(); tray.hidden = false; trigger.setAttribute('aria-expanded', 'true'); };
    doc.addEventListener('pointerdown', e => { if (!tray.hidden && e.target instanceof Node && !tray.contains(e.target) && !trigger.contains(e.target))
        hide(); }, true);
    doc.addEventListener('keydown', e => { if (e.key === 'Escape' && !tray.hidden) {
        e.preventDefault();
        hide(true);
    } });
    new ResizeObserver(() => { if (!tray.hidden)
        place(); }).observe(dock);
    window.addEventListener('resize', () => { if (!tray.hidden)
        place(); });
    new MutationObserver(() => { if (!body.hasAttribute('data-touch61') || body.dataset.mobilePanel !== 'canvas')
        hide(); if (body.hasAttribute('data-touch61') && body.dataset.mobilePanel === 'parts') {
        const tab = doc.querySelector('[data-sw45tab="create"]');
        if (tab?.getAttribute('aria-pressed') === 'true')
            doc.querySelector('[data-sw45tab="my"]')?.click();
        const title = doc.querySelector('main>aside:first-child .m3sheethead strong');
        if (title && title.textContent !== 'Library')
            title.textContent = 'Library';
    } }).observe(body, { attributes: true, attributeFilter: ['data-mobile-panel', 'data-touch61'] });
}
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
    mountSurfacePicker(doc, dock);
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
