
/** Generic presentation state and reusable controls; independent of the editor. */
export const themes = ['light', 'dark', 'system'];
export function isTheme(value) {
    return typeof value === 'string' && themes.includes(value);
}
export function appearanceState(preference, systemDark) {
    const p = isTheme(preference) ? preference : 'light';
    return Object.freeze({ preference: p, effective: p === 'system' ? (systemDark ? 'dark' : 'light') : p });
}
export function createStore(initial, equal = Object.is) {
    let value = initial;
    const listeners = new Set();
    return {
        get: () => value,
        set(next) { if (equal(value, next))
            return; value = next; for (const fn of [...listeners])
            fn(value); },
        subscribe(fn) { listeners.add(fn); fn(value); return () => { listeners.delete(fn); }; }
    };
}
/** Accessible native radio controls. Browser implements keyboard and touch interaction. */
export function createChoiceControl(doc, options, label, onChange) {
    const group = doc.createElement('fieldset');
    group.className = 'pmg71-choice';
    const legend = doc.createElement('legend');
    legend.textContent = label;
    group.append(legend);
    const track = doc.createElement('div');
    track.className = 'pmg71-choice-track';
    group.append(track);
    const controls = new Map();
    const name = `pmg71-${++choiceSequence}`;
    for (const item of options) {
        const wrapper = doc.createElement('label');
        wrapper.className = 'pmg71-choice-option';
        const input = doc.createElement('input');
        input.type = 'radio';
        input.name = name;
        input.value = item.value;
        const text = doc.createElement('span');
        text.textContent = item.label;
        wrapper.append(input, text);
        track.append(wrapper);
        controls.set(item.value, input);
        input.addEventListener('change', () => { if (input.checked)
            onChange(item.value); });
    }
    return { element: group, set(value) { for (const [v, input] of controls)
            input.checked = v === value; } };
}
let choiceSequence = 0;
/** The legacy select remains the only writer of legacy preferences. */
export function mountAppearance(doc, media) {
    const select = doc.querySelector('#theme');
    const old = select?.closest('label');
    if (!select || !old || doc.querySelector('[data-pmg71-appearance]'))
        return;
    const store = createStore(appearanceState(select.value, media.matches), (a, b) => a.preference === b.preference && a.effective === b.effective);
    const container = doc.createElement('section');
    container.className = 'pmg71-appearance';
    container.dataset.pmg71Appearance = '';
    const control = createChoiceControl(doc, [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }], 'Appearance', value => {
        if (select.value !== value) {
            select.value = value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
        }
        sync();
    });
    const info = doc.createElement('div');
    info.className = 'pmg71-effective';
    container.append(control.element, info);
    old.after(container);
    old.hidden = true;
    function sync() { store.set(appearanceState(select.value, media.matches)); }
    const unsubscribe = store.subscribe(state => { control.set(state.preference); info.textContent = state.preference === 'system' ? `System · ${state.effective === 'dark' ? 'Dark' : 'Light'} appearance` : ' '; info.hidden = state.preference !== 'system'; });
    select.addEventListener('change', sync);
    media.addEventListener?.('change', sync);
    const observer = new MutationObserver(sync);
    observer.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    doc.documentElement.dataset.pmgUi = '7.1';
    return () => { unsubscribe(); observer.disconnect(); select.removeEventListener('change', sync); media.removeEventListener?.('change', sync); container.remove(); old.hidden = false; delete doc.documentElement.dataset.pmgUi; };
}
if (typeof window !== 'undefined') {
    const start = () => mountAppearance(document, matchMedia('(prefers-color-scheme: dark)'));
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start, { once: true });
    else
        start();
}

