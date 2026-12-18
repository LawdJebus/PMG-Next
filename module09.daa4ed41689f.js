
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
    function place() { const r = dock.getBoundingClientRect(); if(body.hasAttribute('data-touch61')){tray.style.left='';tray.style.top='';tray.style.bottom=Math.max(0,innerHeight-r.top+6)+'px';return;} const w=tray.offsetWidth,h=tray.offsetHeight,header=doc.querySelector('#header46').getBoundingClientRect().bottom;tray.style.bottom='auto';tray.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';tray.style.top=Math.max(header+8,Math.min(innerHeight-h-8,r.top-h-8>=header+8?r.top-h-8:r.bottom+8))+'px'; }
    function hide(focus = false) { if (tray.hidden)
        return; tray.hidden = true; trigger.setAttribute('aria-expanded', 'false'); if (focus)
        trigger.focus({ preventScroll: true }); }
    close.onclick = () => hide(true);
    const old = trigger.onclick;
    trigger.onclick = e => { if (!body.hasAttribute('data-touch61') && dock.dataset.mode !== 'Canvas')
        return old?.call(trigger, e); if (!tray.hidden) {
        hide();
        return;
    } const active = body.dataset.mobilePanel; if (body.hasAttribute('data-touch61') && active && active !== 'canvas')
        doc.querySelector('.mobilebar [data-mobile="' + active + '"]')?.click(); const colorClose = doc.querySelector('#t612Color:not([hidden]) [data-close]'); colorClose?.click(); refresh(); tray.hidden = false; place(); trigger.setAttribute('aria-expanded', 'true'); };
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
    new MutationObserver(() => { if ((!body.hasAttribute('data-touch61') && dock.dataset.mode !== 'Canvas') || (body.hasAttribute('data-touch61') && body.dataset.mobilePanel !== 'canvas'))
        hide(); if (body.hasAttribute('data-touch61') && body.dataset.mobilePanel === 'parts') {
        const tab = doc.querySelector('[data-sw45tab="create"]');
        if (tab?.getAttribute('aria-pressed') === 'true')
            doc.querySelector('[data-sw45tab="my"]')?.click();
        const title = doc.querySelector('main>aside:first-child .m3sheethead strong');
        if (title && title.textContent !== 'Library')
            title.textContent = 'Library';
    } }).observe(body, { attributes: true, attributeFilter: ['data-mobile-panel', 'data-touch61', 'data-workspace'] });
    new MutationObserver(()=>{if(!tray.hidden)place()}).observe(dock,{attributes:true,attributeFilter:['style','data-mode']});
}
/** Presentation-only craft pass: use existing profile sample pixels as dock swatches. */
function mountCraft(doc, dock) {
    const body = doc.body, ink = dock.querySelector('input[type=color]'), surface = dock.querySelector('.pmg-dock-style');
    const source = doc.querySelector('#sw45color'), profiles = Array.from(doc.querySelectorAll('#sw45profiles button'));
    if (!ink || !surface || !source)
        return;
    const ns = 'http://www.w3.org/2000/svg';
    const icons = Array.from(dock.querySelectorAll('.pmg-dock-shapes svg'));
    for (const [i, svg] of icons.entries()) {
        const defs = doc.createElementNS(ns, 'defs'), pattern = doc.createElementNS(ns, 'pattern'), img = doc.createElementNS(ns, 'image');
        pattern.id = 'pmg-tray-sample-' + i;
        pattern.setAttribute('width', '1');
        pattern.setAttribute('height', '1');
        pattern.setAttribute('patternContentUnits', 'objectBoundingBox');
        img.setAttribute('width', '1');
        img.setAttribute('height', '1');
        img.setAttribute('preserveAspectRatio', 'none');
        pattern.append(img);
        defs.append(pattern);
        svg.prepend(defs);
    }
    let last = '', queued = false;
    function refresh() {
        queued = false;
        const active = profiles.find(b => b.getAttribute('aria-pressed') === 'true');
        const label = active?.textContent?.trim() || 'Flat';
        const color = source.value, key = color + '|' + active?.dataset.p + '|' + doc.querySelector('#sw45angle')?.textContent;
        surface.setAttribute('aria-label', 'Surface: ' + label);
        surface.title = 'Surface: ' + label;
        dock.style.setProperty('--pmg-tray-ink', color);
        if (key === last)
            return;
        last = key;
        const c = active?.querySelector('canvas');
        let url = '';
        if (c) {
            try {
                const ctx = c.getContext('2d');
                const pixels = ctx?.getImageData(0, 0, c.width, c.height).data;
                if (pixels) {
                    let l = c.width, r = -1, t = c.height, b = -1;
                    for (let y = 0; y < c.height; y++)
                        for (let x = 0; x < c.width; x++)
                            if (pixels[(y * c.width + x) * 4 + 3] > 200) {
                                l = Math.min(l, x);
                                r = Math.max(r, x);
                                t = Math.min(t, y);
                                b = Math.max(b, y);
                            }
                    if (r >= l && b >= t) {
                        const crop = doc.createElement('canvas');
                        crop.width = r - l + 1;
                        crop.height = b - t + 1;
                        crop.getContext('2d')?.drawImage(c, l, t, crop.width, crop.height, 0, 0, crop.width, crop.height);
                        url = crop.toDataURL();
                    }
                }
            }
            catch { }
        }
        dock.style.setProperty('--pmg-surface-sample', url ? `url("${url}")` : 'none');
        for (const [i, svg] of icons.entries()) {
            const image = svg.querySelector('image'), path = svg.querySelector('path');
            if (url && image) {
                image.setAttribute('href', url);
                path?.setAttribute('data-sample-fill', `url(#pmg-tray-sample-${i})`);
                path?.style.setProperty('--pmg-shape-fill', `url(#pmg-tray-sample-${i})`);
            }
            else
                path?.style.setProperty('--pmg-shape-fill', color);
        }
    }
    function schedule() { if (!queued) {
        queued = true;
        requestAnimationFrame(refresh);
    } }
    source.addEventListener('input', schedule);
    ink.addEventListener('input', schedule);
    doc.addEventListener('click', schedule);
    const meta = doc.querySelector('#sw45meta');
    if (meta)
        new MutationObserver(schedule).observe(meta, { childList: true, subtree: true, characterData: true });
    for (const b of profiles)
        new MutationObserver(schedule).observe(b, { attributes: true, attributeFilter: ['aria-pressed'] });
    refresh();
    // Keep the existing accessible resize button and pointer listeners; place its geometry at the centered top edge.
    for (const header of Array.from(doc.querySelectorAll('.m3sheethead'))) {
        const grip = header.querySelector('.m3grip');
        if (grip) {
            header.prepend(grip);
            grip.setAttribute('aria-label', 'Resize panel');
        }
    }
    const nav = doc.querySelector('#touch61nav'), zoom = doc.querySelector('#touch61zoom');
    if (!nav || !zoom)
        return;
    const view = doc.createElement('button');
    view.type = 'button';
    view.id = 'pmgViewTrigger';
    view.setAttribute('aria-label', 'View options');
    view.setAttribute('aria-expanded', 'false');
    const chevron = doc.createElementNS(ns, 'svg');
    chevron.setAttribute('viewBox', '0 0 16 16');
    chevron.setAttribute('aria-hidden', 'true');
    chevron.innerHTML = '<path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>';
    view.append(zoom, chevron);
    const menu = doc.createElement('div');
    menu.id = 'pmgViewMenu';
    menu.hidden = true;
    menu.setAttribute('aria-label', 'View options');
    view.setAttribute('aria-controls', menu.id);
    const items = Array.from(nav.querySelectorAll('button'));
    for (const b of items) {
        const label = doc.createElement('span');
        label.textContent = b.id === 'touch61ruler' ? 'Rulers' : b.id === 'pmgTouchTools' ? 'Canvas tools' : 'Fit artwork';
        b.append(label);
        menu.append(b);
    }
    nav.append(view, menu);
    function hide(focus = false) { menu.hidden = true; view.setAttribute('aria-expanded', 'false'); if (focus)
        view.focus({ preventScroll: true }); }
    view.onclick = () => { if (menu.hidden) {
        menu.hidden = false;
        view.setAttribute('aria-expanded', 'true');
    }
    else
        hide(); };
    menu.addEventListener('click', () => hide());
    doc.addEventListener('pointerdown', e => { if (!menu.hidden && e.target instanceof Node && !nav.contains(e.target))
        hide(); }, true);
    doc.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) {
        e.preventDefault();
        hide(true);
    } });
    new MutationObserver(() => { if (!body.hasAttribute('data-touch61') || body.dataset.mobilePanel !== 'canvas')
        hide(); }).observe(body, { attributes: true, attributeFilter: ['data-touch61', 'data-mobile-panel'] });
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
    mountCraft(doc, dock);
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

