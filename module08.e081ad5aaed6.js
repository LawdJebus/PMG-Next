
/** Presentation-only bridge to the existing six neutral geometry controls. */
export const primitiveNames = ['Square', 'Rectangle', 'Long rectangle', 'Circle', 'Right triangle', 'Triangle'];
export const primitivePaths = ['M12 5h24v24H12z', 'M5 10h38v14H5z', 'M3 14h42v6H3z', 'M24 4a13 13 0 1 0 0 26 13 13 0 0 0 0-26', 'M11 4v26h26z', 'M24 4 38 30H10z'];
// Rounded polygon fillets are explicitly drawn, rather than a font or rounded strokes.
export const wordmarkPaths = [
    "M726 249H773A3 3 0 0 1 776 252V294A3 3 0 0 1 773 297H726A3 3 0 0 1 723 294V252A3 3 0 0 1 726 249Z",
    "M726 356 H773 A3 3 0 0 1 776 359 V399 A3 3 0 0 1 773 402 H760 A3 3 0 0 0 757 405 V422 A16 18 0 0 0 773 440 A3 3 0 0 1 776 443 V467 A3 3 0 0 1 773 470 A50 44 0 0 1 723 426 V359 A3 3 0 0 1 726 356 Z",
    "M806 249 H854 A80 77 0 0 1 854 403 H806 A3 3 0 0 1 803 400 V359 A3 3 0 0 1 806 356 H854 A30 29.5 0 0 0 854 297 H806 A3 3 0 0 1 803 294 V252 A3 3 0 0 1 806 249 Z",
    "M960 252 A3 3 0 0 1 962.955 249 L1014.64803 249 A3 3 0 0 1 1017.03054 250.22534 L1080.24998 337.70327 A3 3 0 0 0 1085.01502 337.70327 L1148.23446 250.22534 A3 3 0 0 1 1150.61697 249 L1202.31 249 A3 3 0 0 1 1205.265 252 V459 A3 3 0 0 1 1202.31 462 H1157 A3 3 0 0 1 1154.045 459 V330.85849 A3 3 0 0 0 1148.74307 329.03561 L1092.38456 402.82288 A3 3 0 0 1 1090.03763 404 H1075.22737 A3 3 0 0 1 1072.88044 402.82288 L1016.52193 329.03561 A3 3 0 0 0 1011.22 330.85849 V459 A3 3 0 0 1 1008.265 462 H962.955 A3 3 0 0 1 960 459 Z",
    "M1343 247 A109 109 0 0 1 1439.111852 304.584906 A3 3 0 0 1 1436.466572 309 H1387.533119 A3 3 0 0 1 1385.616206 308.307692 A62 62 0 1 0 1346 418 C1353.77778 418 1362.04527 416.83769 1370.11111 415.05708 C1378.17695 413.27647 1385.58025 410.62782 1389.90123 406.2878 C1394.22222 401.94779 1395 395.66667 1395 389 A3 3 0 0 0 1392 386 H1345 A3 3 0 0 1 1342 383 V343 A3 3 0 0 1 1345 340 H1442 A3 3 0 0 1 1445 343 V393 C1445 408.55556 1443.26337 423.42026 1433.96296 434.28546 C1424.66255 445.15067 1408.85185 452.44385 1392.06173 457.29932 C1375.2716 462.15478 1358.55556 465 1343 465 A109 109 0 0 1 1343 247 Z"
];
export function workspaceName(touch, stored) { return touch ? 'Touch' : stored === 'studio' ? 'Studio' : 'Canvas'; }
export function movedEnough(x, y, ox, oy) { return Math.hypot(x - ox, y - oy) >= 7; }
export function inRect(x, y, r) { return x >= r.left && x < r.right && y >= r.top && y < r.bottom; }
export function mountIdentityDock(doc) {
    const body = doc.body, brand = doc.querySelector('#header46 .brand46'), stage = doc.querySelector('#stage'), view = doc.querySelector('#view'), preview = doc.querySelector('#sw45preview'), insert = doc.querySelector('#sw45insert'), source = Array.from(doc.querySelectorAll('#sw45geo button')), color = doc.querySelector('#sw45color'), nav = doc.querySelector('.mobilebar');
    if (!brand || !stage || !view || !preview || !insert || source.length !== 6 || !color || !nav)
        return false;
    if (doc.querySelector('#pmgShapeDock'))
        return true;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = (vb, paths) => { const s = doc.createElementNS(svgNS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true'); for (const d of paths) {
        const p = doc.createElementNS(svgNS, 'path');
        p.setAttribute('d', d);
        p.setAttribute('fill', 'currentColor');
        p.setAttribute('fill-rule', 'evenodd');
        s.append(p);
    } return s; };
    const mark = svg('723 247 722 223', wordmarkPaths);
    mark.classList.add('pmg-wordmark');
    brand.replaceChildren(mark);
    brand.setAttribute('aria-label', 'PMG');
    const dock = doc.createElement('section');
    dock.id = 'pmgShapeDock';
    dock.setAttribute('aria-label', 'Shape Dock');
    const grip = doc.createElement('div');
    grip.className = 'pmg-dock-head';
    const label = doc.createElement('span');
    label.textContent = 'SHAPES';
    const workspace = doc.createElement('span');
    workspace.className = 'pmg-dock-mode';
    const ink = doc.createElement('input');
    ink.type = 'color';
    ink.setAttribute('aria-label', 'New shape color');
    ink.title = 'New shape color';
    ink.value = color.value;
    const surface = doc.createElement('button');
    surface.type = 'button';
    surface.className = 'pmg-dock-style';
    surface.textContent = 'Style';
    surface.title = 'Shape surface and style';
    surface.onclick = () => { const parts = nav.querySelector('[data-mobile="parts"]'); if (body.hasAttribute('data-touch61')) {
        if (body.dataset.mobilePanel !== 'parts')
            parts?.click();
        doc.querySelector('[data-sw45tab="create"]')?.click();
    }
    else {
        const win = doc.querySelector('[data-window48="parts"]');
        if (win?.dataset.open48 === '0')
            doc.querySelector('[data-ws48="parts"]')?.click();
        if (win?.dataset.fold48 === '1')
            win.querySelector('.focus48head button[title*="Expand"]')?.click();
        doc.querySelector('[data-sw45tab="create"]')?.click();
        color.scrollIntoView({ block: 'nearest' });
    } };
    // The mobile workspace uses the dock header as its only persistent navigation row.
    const touchLink = (name, mode) => { const b = doc.createElement('button'); b.type = 'button'; b.className = 'pmg-dock-link'; b.textContent = name; b.dataset.panel = mode; b.setAttribute('aria-label', name); b.onclick = () => nav.querySelector('[data-mobile="' + mode + '"]')?.click(); return b; };
    const library = touchLink('Library', 'parts'), layers = touchLink('Layers', 'layers');
    const tools = touchLink('View tools', 'more');
    tools.id = 'pmgTouchTools';
    tools.textContent = '⋯';
    tools.title = 'Canvas tools';
    doc.querySelector('#touch61nav')?.append(tools);
    const advanced = touchLink('Selection tools', 'inspect');
    advanced.className = 'pmg-advanced-link';
    doc.querySelector('.m3more')?.append(advanced);
    const move = doc.createElement('button');
    move.type = 'button';
    move.className = 'pmg-dock-move';
    move.textContent = '⠿';
    move.title = 'Move Shape Dock';
    move.setAttribute('aria-label', 'Move Shape Dock with arrow keys or drag');
    grip.append(move, label, workspace, library, layers, ink, surface);
    dock.append(grip);
    const row = doc.createElement('div');
    row.className = 'pmg-dock-shapes';
    dock.append(row);
    ink.addEventListener('input', () => { color.value = ink.value; color.dispatchEvent(new Event('input', { bubbles: true })); });
    const syncInk = () => { if (ink.value !== color.value)
        ink.value = color.value; const meta = doc.querySelector('#sw45meta')?.textContent?.split(' · ')[1]; if (meta && surface.textContent !== meta)
        surface.textContent = meta; };
    const meta = doc.querySelector('#sw45meta');
    if (meta)
        new MutationObserver(syncInk).observe(meta, { childList: true, subtree: true, characterData: true });
    // Keep the existing builder controls as action endpoints, not duplicate visible controls.
    source[0].parentElement?.parentElement?.classList.add('pmg-legacy-geometry');
    insert.classList.add('pmg-legacy-insert');
    body.dataset.pmgIdentity = '8.2';
    const createTab = doc.querySelector('[data-sw45tab="create"]');
    if (createTab)
        createTab.textContent = 'Style';
    doc.addEventListener('click', syncInk);
    color.addEventListener('input', syncInk);
    color.addEventListener('change', syncInk);
    function dragEvent(target, type, x, y, data) { const e = new Event(type, { bubbles: true, cancelable: true }); Object.defineProperties(e, { clientX: { value: x }, clientY: { value: y }, dataTransfer: { value: data }, relatedTarget: { value: null } }); target.dispatchEvent(e); }
    // A drag image belongs to the viewport, not to the clipped stage or dock.
    const ghost = doc.createElement('div');
    ghost.id = 'pmgDockGhost';
    ghost.hidden = true;
    ghost.setAttribute('aria-hidden', 'true');
    body.append(ghost);
    let ghostSize = { w: 72, h: 52 };
    function prepareGhost(index, data) {
        body.dataset.pmgDockDragging = '';
        ghost.replaceChildren();
        const r = view.getBoundingClientRect(), legacy = doc.querySelector('#dropPreview');
        // Capture the existing neutral primitive preview at the visible center once.
        // Only presentation pixels are copied; the scene and drop operation are unchanged.
        try {
            if (!legacy || r.width < 1 || r.height < 1)
                throw new Error('No preview');
            dragEvent(stage, 'dragover', r.left + r.width / 2, r.top + r.height / 2, data);
            const sample = doc.createElement('canvas');
            sample.width = Math.max(1, Math.round(r.width));
            sample.height = Math.max(1, Math.round(r.height));
            const c = sample.getContext('2d', { willReadFrequently: true });
            if (!c)
                throw new Error('No preview context');
            c.drawImage(legacy, 0, 0, sample.width, sample.height);
            const { data: pix } = c.getImageData(0, 0, sample.width, sample.height);
            let x0 = sample.width, y0 = sample.height, x1 = -1, y1 = -1;
            for (let y = 0; y < sample.height; y++)
                for (let x = 0; x < sample.width; x++) {
                    if (pix[(y * sample.width + x) * 4 + 3] > 16) {
                        if (x < x0)
                            x0 = x;
                        if (x > x1)
                            x1 = x;
                        if (y < y0)
                            y0 = y;
                        if (y > y1)
                            y1 = y;
                    }
                }
            if (x1 < x0 || y1 < y0 || x0 === 0 || y0 === 0 || x1 === sample.width - 1 || y1 === sample.height - 1)
                throw new Error('Preview clipped');
            const img = doc.createElement('canvas');
            img.width = x1 - x0 + 1;
            img.height = y1 - y0 + 1;
            img.getContext('2d').drawImage(sample, x0, y0, img.width, img.height, 0, 0, img.width, img.height);
            ghostSize = { w: img.width, h: img.height };
            ghost.append(img);
        }
        catch {
            const icon = svg('0 0 48 34', [primitivePaths[index]]);
            icon.style.color = color.value;
            ghostSize = { w: 82, h: 58 };
            ghost.append(icon);
        }
        ghost.style.width = ghostSize.w + 'px';
        ghost.style.height = ghostSize.h + 'px';
        ghost.hidden = false;
    }
    function moveGhost(x, y, over) { ghost.style.transform = `translate3d(${x - ghostSize.w / 2}px,${y - ghostSize.h / 2}px,0)`; ghost.dataset.over = String(over); }
    function hideGhost() { ghost.hidden = true; ghost.replaceChildren(); delete body.dataset.pmgDockDragging; }
    let lastPointerEnd = -Infinity;
    let active = null;
    function overCanvas(x, y) { return inRect(x, y, view.getBoundingClientRect()) && doc.elementFromPoint(x, y) === view; }
    function cancel() { if (!active)
        return; const a = active; active = null; lastPointerEnd = performance.now(); if (a.drag)
        dragEvent(preview, 'dragend', a.x, a.y, a.data); hideGhost(); a.button.classList.remove('pmg-dragging'); if (a.button.hasPointerCapture(a.id))
        a.button.releasePointerCapture(a.id); }
    for (let i = 0; i < 6; i++) {
        const b = doc.createElement('button');
        b.type = 'button';
        b.dataset.primitive = String(i);
        b.title = primitiveNames[i] + ' · Tap or drag';
        b.setAttribute('aria-label', 'Add ' + primitiveNames[i]);
        b.append(svg('0 0 48 34', [primitivePaths[i]]));
        row.append(b);
        b.addEventListener('pointerdown', e => { if (active || !e.isPrimary || e.button !== 0)
            return; e.preventDefault(); b.focus({ preventScroll: true }); b.setPointerCapture(e.pointerId); active = { id: e.pointerId, x: e.clientX, y: e.clientY, button: b, index: i, drag: false, over: false, data: { effectAllowed: 'copy', dropEffect: 'copy', setData() { } } }; });
        b.addEventListener('pointermove', e => { const a = active; if (!a || a.id !== e.pointerId)
            return; if (!a.drag && movedEnough(e.clientX, e.clientY, a.x, a.y)) {
            a.drag = true;
            source[i].click();
            syncInk();
            b.classList.add('pmg-dragging');
            dragEvent(preview, 'dragstart', e.clientX, e.clientY, a.data);
            if (body.hasAttribute('data-touch61'))
                prepareGhost(i, a.data);
        } if (a.drag) {
            const over = overCanvas(e.clientX, e.clientY);
            if (body.hasAttribute('data-touch61'))
                moveGhost(e.clientX, e.clientY, over);
            else if (over)
                dragEvent(stage, 'dragover', e.clientX, e.clientY, a.data);
            else if (a.over)
                dragEvent(stage, 'dragleave', e.clientX, e.clientY, a.data);
            a.over = over;
        } });
        b.addEventListener('pointerup', e => { const a = active; if (!a || a.id !== e.pointerId)
            return; lastPointerEnd = performance.now(); if (a.drag) {
            if (overCanvas(e.clientX, e.clientY))
                dragEvent(stage, 'drop', e.clientX, e.clientY, a.data);
        }
        else if (inRect(e.clientX, e.clientY, b.getBoundingClientRect())) {
            source[i].click();
            insert.click();
        } cancel(); });
        b.addEventListener('pointercancel', cancel);
        b.addEventListener('lostpointercapture', cancel);
        b.addEventListener('click', e => { if (e.detail === 0 && performance.now() - lastPointerEnd > 500) {
            source[i].click();
            insert.click();
        } }); // keyboard / assistive activation
    }
    window.addEventListener('blur', cancel);
    doc.addEventListener('keydown', e => { if (e.key === 'Escape' && active) {
        e.preventDefault();
        cancel();
    } });
    doc.addEventListener('visibilitychange', () => { if (doc.hidden)
        cancel(); });
    // Canvas: one movable dock, kept clear of the top and left navigation rails.
    let position = null;
    try {
        const p = JSON.parse(localStorage.getItem('pmg82.dock') || 'null');
        if (p && Number.isFinite(p.x) && Number.isFinite(p.y))
            position = p;
    }
    catch { }
    function place(x, y) { const r = stage.getBoundingClientRect(); const w = dock.offsetWidth, h = dock.offsetHeight; const maxX = Math.max(0, r.width - w - 8), maxY = Math.max(0, r.height - h - 8); const left = Math.max(Math.min(104, maxX), Math.min(x, maxX)); const top = Math.max(Math.min(48, maxY), Math.min(y, maxY)); position = { x: left, y: top }; if (dock.dataset.mode === 'Canvas') {
        Object.assign(dock.style, { left: left + 'px', top: top + 'px', bottom: 'auto', transform: 'none' });
    } }
    function savePosition() { try {
        if (position)
            localStorage.setItem('pmg82.dock', JSON.stringify(position));
    }
    catch { } }
    let moving = null;
    move.addEventListener('pointerdown', e => { if (dock.dataset.mode !== 'Canvas' || e.button !== 0)
        return; e.preventDefault(); const r = dock.getBoundingClientRect(), s = stage.getBoundingClientRect(); moving = { id: e.pointerId, x: e.clientX, y: e.clientY, left: r.left - s.left, top: r.top - s.top }; move.setPointerCapture(e.pointerId); });
    move.addEventListener('pointermove', e => { if (moving?.id === e.pointerId)
        place(moving.left + e.clientX - moving.x, moving.top + e.clientY - moving.y); });
    const endMove = () => { if (moving) {
        moving = null;
        savePosition();
    } };
    move.addEventListener('pointerup', endMove);
    move.addEventListener('pointercancel', endMove);
    move.addEventListener('lostpointercapture', endMove);
    move.addEventListener('keydown', e => { const delta = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }; if (dock.dataset.mode !== 'Canvas' || !delta[e.key])
        return; e.preventDefault(); e.stopPropagation(); const r = dock.getBoundingClientRect(), s = stage.getBoundingClientRect(); place(r.left - s.left + delta[e.key][0], r.top - s.top + delta[e.key][1]); savePosition(); });
    move.addEventListener('dblclick', () => { position = null; try {
        localStorage.removeItem('pmg82.dock');
    }
    catch { } ; dock.style.cssText = ''; });
    new ResizeObserver(() => { if (position && dock.dataset.mode === 'Canvas')
        place(position.x, position.y); }).observe(stage);
    function sync() { const mode = workspaceName(body.hasAttribute('data-touch61'), body.dataset.workspace); if (workspace.textContent !== mode)
        workspace.textContent = mode; if (mode === 'Touch') {
        const parts = nav.querySelector('[data-mobile="parts"]');
        if (parts && parts.lastChild?.textContent !== 'Library') {
            if (parts.lastChild)
                parts.lastChild.textContent = 'Library';
            parts.setAttribute('aria-label', 'Library');
        }
        if (body.dataset.mobilePanel === 'parts') {
            const title = doc.querySelector('main>aside:first-child .m3sheethead strong');
            if (title && title.textContent !== 'Library')
                title.textContent = 'Library';
        }
    } const target = mode === 'Touch' ? body : stage; if (dock.parentElement !== target) {
        cancel();
        if (mode === 'Touch')
            body.insertBefore(dock, nav);
        else
            target.append(dock);
    } if (dock.dataset.mode !== mode) {
        dock.dataset.mode = mode;
        dock.style.cssText = '';
        if (position && mode === 'Canvas')
            place(position.x, position.y);
    } for (const btn of [library, layers, tools, advanced])
        btn.setAttribute('aria-pressed', String(body.dataset.mobilePanel === btn.dataset.panel)); const opt = doc.querySelector('#workspace option[value=focus]'); if (opt && opt.textContent !== 'Canvas')
        opt.textContent = 'Canvas'; const sw = doc.querySelector('#togglePanels'); if (sw && sw.title.includes('Focus')) {
        sw.title = sw.title.replace('Focus', 'Canvas');
        sw.setAttribute('aria-label', sw.title);
    } syncInk(); }
    new MutationObserver(sync).observe(body, { attributes: true, attributeFilter: ['data-touch61', 'data-workspace', 'data-mobile-panel'] });
    const switcher = doc.querySelector('#togglePanels');
    if (switcher)
        new MutationObserver(sync).observe(switcher, { attributes: true, attributeFilter: ['title'] });
    sync();
    return true;
}
if (typeof window !== 'undefined') {
    const start = () => { if (mountIdentityDock(document))
        return; const ob = new MutationObserver(() => { if (mountIdentityDock(document))
        ob.disconnect(); }); ob.observe(document.body, { childList: true, subtree: true }); setTimeout(() => ob.disconnect(), 5000); };
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start, { once: true });
    else
        start();
}

