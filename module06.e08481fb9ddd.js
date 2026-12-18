
/** Application chrome only: existing DOM controls retain their identity and handlers. */
export const menuViews = ['commands', 'settings', 'about'];
export function nextMenuView(current, key) {
    const i = menuViews.indexOf(current);
    if (key === 'Home')
        return 'commands';
    if (key === 'End')
        return 'about';
    if (key === 'ArrowLeft')
        return menuViews[(i + 2) % 3];
    if (key === 'ArrowRight')
        return menuViews[(i + 1) % 3];
    return current;
}
export function menuGroup(kind) {
    if (['appearance', 'interface', 'profile', 'legacy-theme'].includes(kind))
        return 'settings';
    return kind === 'release' ? 'about' : 'commands';
}
export function mountMenu(doc) {
    const root = doc.querySelector('#appMenu46');
    const menu = root?.querySelector('.menuPanel46');
    const title = menu?.querySelector('.menuTitle46');
    if (!root || !menu || !title || menu.querySelector('[data-pmg-menu-tabs]'))
        return () => { };
    // Do not reorganize a partly mounted menu; keep the old UI as fallback.
    const appearance = menu.querySelector('[data-pmg71-appearance]'), interfaceEl = menu.querySelector('[data-pmg-interface]'), profile = menu.querySelector('[data-pmg-profile]'), release = menu.querySelector('[data-pmg-release]');
    if (!appearance || !interfaceEl || !profile || !release)
        return () => { };
    const original = Array.from(menu.children);
    const tabs = doc.createElement('div');
    tabs.className = 'pmg-menu-tabs';
    tabs.dataset.pmgMenuTabs = '';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Application menu sections');
    const panels = new Map();
    const buttons = new Map();
    const labels = { commands: 'Commands', settings: 'Settings', about: 'About' };
    let current = 'commands';
    function select(view, focus = false) { current = view; for (const id of menuViews) {
        const selected = id === view;
        const button = buttons.get(id);
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
        panels.get(id).hidden = !selected;
    } if (menu)
        menu.scrollTop = 0; if (focus)
        buttons.get(view)?.focus(); }
    for (const id of menuViews) {
        const b = doc.createElement('button');
        b.type = 'button';
        b.id = 'pmg-menu-tab-' + id;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-controls', 'pmg-menu-panel-' + id);
        b.textContent = labels[id];
        b.addEventListener('click', () => select(id));
        b.addEventListener('keydown', e => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
            e.preventDefault();
            e.stopPropagation();
            select(nextMenuView(current, e.key), true);
        } });
        tabs.append(b);
        buttons.set(id, b);
        const p = doc.createElement('div');
        p.className = 'pmg-menu-view';
        p.id = 'pmg-menu-panel-' + id;
        p.setAttribute('role', 'tabpanel');
        p.setAttribute('aria-labelledby', b.id);
        panels.set(id, p);
    }
    title.after(tabs);
    for (const p of panels.values())
        menu.append(p);
    for (const el of original) {
        if (el === title)
            continue;
        const kind = el === appearance ? 'appearance' : el === interfaceEl ? 'interface' : el === profile ? 'profile' : el === release ? 'release' : el.matches('.menuSetting46') ? 'legacy-theme' : 'command';
        panels.get(menuGroup(kind)).append(el);
    }
    // Every opening starts with commands; settings no longer push commands offscreen.
    const onToggle = () => { if (root.open)
        select('commands'); };
    root.addEventListener('toggle', onToggle);
    menu.dataset.pmgMenu = '7.5';
    select('commands');
    return () => { root.removeEventListener('toggle', onToggle); for (const node of original)
        menu.append(node); for (const p of panels.values())
        p.remove(); tabs.remove(); delete menu.dataset.pmgMenu; };
}
if (typeof window !== 'undefined') {
    const start = () => mountMenu(document);
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start, { once: true });
    else
        start();
}

