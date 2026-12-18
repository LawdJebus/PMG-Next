
/** UI-only preference model. Never reads or writes artwork, camera or editor state. */
export const motionChoices = ['system', 'full', 'reduced'];
export const preferenceKey = 'pmg.interface.preferences.v1';
export function motionPreference(value) { return typeof value === 'string' && motionChoices.includes(value) ? value : 'system'; }
export function interfaceState(value, systemReduced) { const motion = motionPreference(value); return Object.freeze({ motion, systemReduced, reduced: motion === 'reduced' || systemReduced }); }
export function loadMotion(storage) { try {
    return motionPreference(JSON.parse(storage?.getItem(preferenceKey) ?? 'null')?.motion);
}
catch {
    return 'system';
} }
export function saveMotion(storage, motion) { try {
    if (!storage)
        return false;
    storage.setItem(preferenceKey, JSON.stringify({ motion }));
    return true;
}
catch {
    return false;
} }
export function mountInterface(doc, win, media) {
    const menu = doc.querySelector('#appMenu46 .menuPanel46');
    if (!menu || doc.querySelector('[data-pmg-interface]'))
        return () => { };
    let storage;
    try {
        storage = win.localStorage;
    }
    catch { }
    let motion = loadMotion(storage);
    const section = doc.createElement('section');
    section.className = 'pmg-interface';
    section.dataset.pmgInterface = '';
    const title = doc.createElement('h3');
    title.textContent = 'Interface';
    const label = doc.createElement('label');
    label.className = 'pmg-interface-row';
    const text = doc.createElement('span');
    text.textContent = 'Panel motion';
    const select = doc.createElement('select');
    select.setAttribute('aria-label', 'Panel motion');
    for (const [value, name] of [['system', 'System'], ['full', 'Standard'], ['reduced', 'Reduced']]) {
        const opt = doc.createElement('option');
        opt.value = value;
        opt.textContent = name;
        select.append(opt);
    }
    const note = doc.createElement('p');
    note.setAttribute('role', 'status');
    const reset = doc.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Reset interface preference';
    label.append(text, select);
    section.append(title, label, note, reset);
    const release = menu.querySelector('[data-pmg-release]');
    menu.insertBefore(section, release);
    let volatile = false;
    function sync() { const s = interfaceState(motion, media.matches); doc.documentElement.dataset.pmgMotion = s.reduced ? 'reduced' : 'full'; select.value = s.motion; note.textContent = (s.reduced ? 'Panel animations reduced.' : 'Standard panel animations.') + (s.motion === 'full' && s.systemReduced ? ' System motion setting takes priority.' : '') + (volatile ? ' Saved for this session only.' : ''); reset.disabled = motion === 'system'; }
    function change(value) { motion = motionPreference(value); volatile = !saveMotion(storage, motion); sync(); }
    const selected = () => change(select.value);
    const defaults = () => change('system');
    const otherTab = (event) => { if (event.key === preferenceKey || event.key === null) {
        motion = loadMotion(storage);
        volatile = false;
        sync();
    } };
    select.addEventListener('change', selected);
    reset.addEventListener('click', defaults);
    media.addEventListener('change', sync);
    win.addEventListener('storage', otherTab);
    sync();
    return () => { select.removeEventListener('change', selected); reset.removeEventListener('click', defaults); media.removeEventListener('change', sync); win.removeEventListener('storage', otherTab); section.remove(); delete doc.documentElement.dataset.pmgMotion; };
}
if (typeof window !== 'undefined') {
    const start = () => mountInterface(document, window, matchMedia('(prefers-reduced-motion: reduce)'));
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start, { once: true });
    else
        start();
}

