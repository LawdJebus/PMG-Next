
/** Project navigation and presentation only; existing handlers remain authoritative. */
export const projectActions = ['new', 'import', 'save', 'snapshots', 'preferences', 'about'];
export function normalizedProjectName(name) { return name.trim().slice(0, 120) || 'Untitled project'; }
export function mountProjectMenu(doc) {
    const header = doc.querySelector('#header46');
    const root = doc.querySelector('#appMenu46');
    const menu = root?.querySelector('.menuPanel46');
    const summary = root?.querySelector('summary');
    const previous = header?.querySelector('.project46');
    const input = doc.querySelector('#projectName46');
    const status = doc.querySelector('#saveState46');
    const appearance = menu?.querySelector('[data-pmg71-appearance]'), interfaceEl = menu?.querySelector('[data-pmg-interface]'), profile = menu?.querySelector('[data-pmg-profile]'), release = menu?.querySelector('[data-pmg-release]');
    const newBtn = menu?.querySelector('[data-go="new"]'), openBtn = menu?.querySelector('[data-go="import"]');
    const save = doc.querySelector('#export'), snap = doc.querySelector('#studio60tools button[title="Snapshots"]');
    if (!header || !root || !menu || !summary || !previous || !input || !status || !appearance || !interfaceEl || !profile || !release || !newBtn || !openBtn || !save || !snap || !menu.querySelector('[data-pmg-menu-tabs]') || menu.hasAttribute('data-pmg-project-menu'))
        return;
    const icons = { new: 'M12 5v14M5 12h14', open: 'M3 7h7l2 2h9v10H3z', save: 'M5 3h12l3 3v15H4V3zM8 3v6h8V3M8 21v-8h8v8', history: 'M4 10a8 8 0 1 1 2 7M4 4v6h6M12 8v5l3 2', settings: 'M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4', info: 'M12 11v5M12 7h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20', back: 'm14 5-7 7 7 7', chevron: 'm9 10 3 3 3-3' };
    function icon(key) { const s = doc.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.65'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true'); const path = doc.createElementNS(s.namespaceURI, 'path'); path.setAttribute('d', icons[key]); s.append(path); return s; }
    const label = doc.createElement('span');
    label.className = 'pmg-project-name';
    summary.replaceChildren(label, icon('chevron'));
    summary.setAttribute('aria-label', 'Project menu');
    summary.title = 'Project menu';
    function sync() { label.textContent = normalizedProjectName(input.value); summary.setAttribute('aria-label', 'Project menu: ' + label.textContent); }
    input.addEventListener('input', sync);
    input.addEventListener('blur', sync);
    new MutationObserver(sync).observe(status, { childList: true, subtree: true, attributes: true, characterData: true });
    const original = Array.from(menu.children);
    const retained = doc.createElement('div');
    retained.hidden = true;
    retained.className = 'pmg-project-retained';
    menu.append(retained);
    for (const el of original)
        retained.append(el);
    const top = doc.createElement('div');
    top.className = 'pmg-project-top';
    const title = doc.createElement('strong');
    title.textContent = 'Project';
    const back = doc.createElement('button');
    back.type = 'button';
    back.className = 'pmg-project-back';
    back.setAttribute('aria-label', 'Back to project');
    back.append(icon('back'));
    top.append(back, title);
    menu.append(top);
    const pages = new Map();
    for (const name of ['project', 'preferences', 'about']) {
        const p = doc.createElement('section');
        p.className = 'pmg-project-page';
        p.dataset.projectPage = name;
        menu.append(p);
        pages.set(name, p);
    }
    const project = pages.get('project'), prefs = pages.get('preferences'), about = pages.get('about');
    function show(page) { for (const [id, p] of pages)
        p.hidden = id !== page; back.hidden = page === 'project'; title.textContent = page === 'project' ? 'Project' : page === 'preferences' ? 'Preferences' : 'About PMG'; menu.scrollTop = 0; }
    back.onclick = () => { show('project'); prefsBtn.focus(); };
    const identity = doc.createElement('div');
    identity.className = 'pmg-project-identity';
    const nameLabel = doc.createElement('label');
    nameLabel.htmlFor = input.id;
    nameLabel.textContent = 'Project name';
    identity.append(nameLabel, input, status);
    project.append(identity);
    previous.hidden = true;
    function styleRow(b, key, text, sub = false) { b.classList.add('pmg-project-action'); const t = doc.createElement('span'); t.textContent = text; b.replaceChildren(icon(key), t); if (sub)
        b.append(icon('chevron')); return b; }
    function action(key, text, fn, sub = false) { const b = doc.createElement('button'); b.type = 'button'; styleRow(b, key, text, sub); b.onclick = fn; return b; }
    const go = (b) => { root.open = false; b.click(); sync(); };
    const grid = doc.createElement('div');
    grid.className = 'pmg-project-grid';
    grid.append(styleRow(newBtn, 'new', 'New project'), styleRow(openBtn, 'open', 'Open project (XML)'), action('save', 'Save project (XML)', () => go(save)), action('history', 'Snapshots', () => go(snap)));
    project.append(grid);
    newBtn.addEventListener('click', sync);
    const links = doc.createElement('div');
    links.className = 'pmg-project-links';
    const prefsBtn = action('settings', 'Preferences', () => { show('preferences'); back.focus(); }, true);
    links.append(prefsBtn, action('info', 'About PMG', () => { show('about'); back.focus(); }, true));
    project.append(links);
    prefs.append(appearance, interfaceEl, profile);
    about.append(release);
    const help = retained.querySelector('#helpBtn');
    if (help)
        about.append(help);
    // Old theme selector and command proxies stay in the document for legacy code, but no longer compete for navigation.
    snap.hidden = true;
    header.dataset.pmgProject = '8.1';
    menu.dataset.pmgProjectMenu = '';
    root.addEventListener('toggle', () => { if (root.open) {
        sync();
        show('project');
    } });
    show('project');
    sync();
    // The Tools panel keeps canvas tools, selection and background, not duplicate global controls.
    const more = doc.querySelector('.m3more');
    if (more) {
        for (const section of Array.from(more.querySelectorAll('.m3section'))) {
            const name = section.textContent?.trim();
            if (name === 'Project') {
                section.hidden = true;
                const grid = section.nextElementSibling;
                if (grid instanceof HTMLElement)
                    grid.hidden = true;
            }
            if (name === 'Appearance')
                section.textContent = 'Canvas';
        }
        for (const b of Array.from(more.querySelectorAll('[data-mtheme], [data-mact="fit"], #touch61projects button[title="Snapshots"], #mSaveStatus')))
            b.hidden = true;
    }
}
if (typeof window !== 'undefined') {
    const start = () => { let observer; const attempt = () => { mountProjectMenu(document); if (document.querySelector('[data-pmg-project-menu]')) {
        observer?.disconnect();
        return true;
    } return false; }; if (!attempt()) {
        observer = new MutationObserver(attempt);
        observer.observe(document.body, { childList: true, subtree: true });
        setTimeout(() => observer?.disconnect(), 5000);
    } };
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start, { once: true });
    else
        start();
}

