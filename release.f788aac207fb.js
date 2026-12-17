export const releaseVersion = '8.3.0-preview.1';
export function reduceRelease(s, a) {
    const next = a.type === 'network' ? { ...s, online: a.online } : { ...s, phase: a.phase };
    return next.online === s.online && next.phase === s.phase ? s : Object.freeze(next);
}
export function releasePresentation(s) {
    const messages = { starting: 'Preparing offline support…', ready: 'Offline cache ready', checking: 'Checking for updates…', waiting: 'Update ready. Save your work, close all app tabs, then reopen.', error: 'Update check unavailable. Try again when online.', unsupported: 'Offline updates unavailable in this browser.' };
    return { message: s.phase === 'waiting' ? messages.waiting : !s.online ? 'Offline · reconnect to check for updates.' : messages[s.phase], canCheck: s.online && (s.phase === 'ready' || s.phase === 'error') };
}
export function makeReleaseStore(initial) {
    let value = Object.freeze({ ...initial });
    const listeners = new Set();
    return { get: () => value, dispatch(a) { const next = reduceRelease(value, a); if (next === value)
            return; value = next; for (const listener of [...listeners])
            listener(value); }, subscribe(listener) { listeners.add(listener); listener(value); return () => { listeners.delete(listener); }; } };
}
export function mountRelease(doc, win) {
    const menu = doc.querySelector('#appMenu46 .menuPanel46');
    if (!menu || doc.querySelector('[data-pmg-release]'))
        return () => { };
    const nav = win.navigator;
    const supported = win.isSecureContext && 'serviceWorker' in nav && /^https?:$/.test(win.location.protocol);
    const store = makeReleaseStore({ phase: supported ? 'starting' : 'unsupported', online: nav.onLine });
    const section = doc.createElement('section');
    section.className = 'pmg-release';
    section.dataset.pmgRelease = '';
    const heading = doc.createElement('div');
    heading.className = 'pmg-release-heading';
    heading.textContent = 'App · ' + releaseVersion;
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = 'Check for updates';
    section.append(heading, status, button);
    menu.append(section);
    const off = store.subscribe(s => { const p = releasePresentation(s); status.textContent = p.message; button.disabled = !p.canCheck; button.hidden = s.phase === 'unsupported'; });
    const network = () => store.dispatch({ type: 'network', online: nav.onLine });
    win.addEventListener('online', network);
    win.addEventListener('offline', network);
    let reg;
    let disposed = false;
    let observed;
    const setPhase = (phase) => { if (!disposed)
        store.dispatch({ type: 'phase', phase }); };
    const sync = () => { if (!reg)
        return; if (reg.waiting) {
        setPhase('waiting');
        return;
    } if (reg.installing) {
        watch(reg.installing);
        return;
    } setPhase(reg.active ? 'ready' : 'starting'); };
    function watch(worker) { if (observed !== worker) {
        observed?.removeEventListener('statechange', changed);
        observed = worker;
        worker.addEventListener('statechange', changed);
    } if (worker.state === 'redundant')
        setPhase('error');
    else if (worker.state === 'installed' && nav.serviceWorker.controller)
        setPhase('waiting');
    else if (worker.state === 'activated')
        setPhase('ready');
    else
        setPhase(nav.serviceWorker.controller ? 'checking' : 'starting'); }
    function changed() { if (observed?.state === 'redundant') {
        setPhase('error');
        return;
    } sync(); }
    const onFound = () => sync();
    const attach = (r) => { if (disposed || reg === r)
        return; reg?.removeEventListener('updatefound', onFound); reg = r; r.addEventListener('updatefound', onFound); sync(); };
    const monitor = new MutationObserver(() => { if (doc.documentElement.dataset.offlineWorker === 'unavailable')
        setPhase('error'); });
    if (supported) {
        monitor.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-offline-worker'] });
        if (doc.documentElement.dataset.offlineWorker === 'unavailable')
            setPhase('error');
        void nav.serviceWorker.getRegistration().then(r => { if (r)
            attach(r); }).catch(() => setPhase('error'));
        void nav.serviceWorker.ready.then(attach).catch(() => setPhase('error'));
        nav.serviceWorker.addEventListener('controllerchange', sync);
    }
    const check = async () => { if (!releasePresentation(store.get()).canCheck || !supported)
        return; setPhase('checking'); try {
        const current = await nav.serviceWorker.getRegistration() ?? await nav.serviceWorker.register('./sw.js', { scope: './' });
        attach(current);
        await current.update();
        sync();
    }
    catch {
        setPhase('error');
    } };
    button.addEventListener('click', check);
    return () => { disposed = true; off(); monitor.disconnect(); reg?.removeEventListener('updatefound', onFound); observed?.removeEventListener('statechange', changed); if (supported)
        nav.serviceWorker.removeEventListener('controllerchange', sync); win.removeEventListener('online', network); win.removeEventListener('offline', network); button.removeEventListener('click', check); section.remove(); };
}
if (typeof window !== 'undefined') {
    const start = () => mountRelease(document, window);
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start, { once: true });
    else
        start();
}
