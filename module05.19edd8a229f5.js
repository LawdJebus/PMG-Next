
const themes = ['light', 'dark', 'system'];
const motions = ['system', 'full', 'reduced'];
export function parseProfile(value) {
    if (!value || typeof value !== 'object')
        throw Error('Invalid profile');
    const p = value;
    if (p.schema !== 1 || typeof p.theme !== 'string' || !themes.includes(p.theme) || typeof p.motion !== 'string' || !motions.includes(p.motion) || typeof p.savedAt !== 'string' || !Number.isFinite(Date.parse(p.savedAt)))
        throw Error('Unsupported or invalid profile');
    return Object.freeze({ schema: 1, theme: p.theme, motion: p.motion, savedAt: new Date(p.savedAt).toISOString() });
}
export function makeProfile(theme, motion, now = new Date()) { return parseProfile({ schema: 1, theme, motion, savedAt: now.toISOString() }); }
export const databaseName = 'pmg-ui-profile-v1';
export function openProfileStore(factory, name = databaseName) {
    return new Promise((resolve, reject) => {
        let done = false;
        const request = factory.open(name, 1);
        const fail = (message) => { if (!done) {
            done = true;
            clearTimeout(timer);
            reject(Error(message));
        } };
        const timer = setTimeout(() => fail('Local storage timed out'), 4000);
        request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains('preferences'))
            request.result.createObjectStore('preferences'); };
        request.onblocked = () => fail('Close other app tabs and try again');
        request.onerror = () => fail('Local storage unavailable');
        request.onsuccess = () => {
            const db = request.result;
            if (done) {
                db.close();
                return;
            }
            done = true;
            clearTimeout(timer);
            db.onversionchange = () => db.close();
            function transaction(mode, action) {
                return new Promise((ok, no) => {
                    const tx = db.transaction('preferences', mode);
                    const req = action(tx.objectStore('preferences'));
                    tx.oncomplete = () => ok(req.result);
                    tx.onerror = () => no(tx.error ?? Error('Storage transaction failed'));
                    tx.onabort = () => no(tx.error ?? Error('Storage transaction aborted'));
                });
            }
            resolve({ async read() { const p = await transaction('readonly', s => s.get('current')); return p === undefined ? undefined : parseProfile(p); }, async save(p) { await transaction('readwrite', s => s.put(parseProfile(p), 'current')); }, async clear() { await transaction('readwrite', s => s.delete('current')); }, close() { db.close(); } });
        };
    });
}
export function mountProfile(doc, win) {
    const menu = doc.querySelector('#appMenu46 .menuPanel46');
    if (!menu || doc.querySelector('[data-pmg-profile]'))
        return () => { };
    const details = doc.createElement('details');
    details.className = 'pmg-profile';
    details.dataset.pmgProfile = '';
    const summary = doc.createElement('summary');
    summary.textContent = 'Local profile';
    const info = doc.createElement('p');
    info.textContent = 'Back up appearance and panel motion on this device. Artwork is not included.';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const row = doc.createElement('div');
    row.className = 'pmg-profile-actions';
    const button = (label) => { const b = doc.createElement('button'); b.type = 'button'; b.textContent = label; return b; };
    const save = button('Save profile'), restore = button('Restore'), clear = button('Remove backup');
    row.append(save, restore, clear);
    details.append(summary, info, status, row);
    menu.append(details);
    let store, backup, busy = false, closed = false;
    function sync(message) { if (closed)
        return; save.disabled = busy || !store; restore.disabled = busy || !store || !backup; clear.disabled = restore.disabled; status.textContent = message ?? (backup ? 'Backup saved · ' + new Date(backup.savedAt).toLocaleString() : 'No local backup yet.'); }
    function controls() { const theme = doc.querySelector('#theme'); const motion = doc.querySelector('[data-pmg-interface] select'); if (!theme || !motion)
        throw Error('Preference controls not available'); return { theme, motion }; }
    async function run(action) { if (busy || closed || !store)
        return; busy = true; sync('Working…'); let message; try {
        await action();
    }
    catch (e) {
        message = e instanceof Error ? e.message : 'Local operation failed';
    }
    finally {
        busy = false;
        sync(message);
    } }
    const onSave = () => void run(async () => { const c = controls(); const p = makeProfile(c.theme.value, c.motion.value); await store.save(p); backup = p; });
    const onRestore = () => void run(async () => { const p = await store.read(); if (!p)
        throw Error('No backup available'); const c = controls(); for (const [el, value] of [[c.theme, p.theme], [c.motion, p.motion]]) {
        el.value = value;
        el.dispatchEvent(new Event('change', { bubbles: true }));
    } backup = p; });
    const onClear = () => void run(async () => { await store.clear(); backup = undefined; });
    save.addEventListener('click', onSave);
    restore.addEventListener('click', onRestore);
    clear.addEventListener('click', onClear);
    let attempted = false;
    const onToggle = () => { if (!details.open || attempted || closed)
        return; attempted = true; busy = true; sync('Opening local storage…'); void (async () => { try {
        const s = await openProfileStore(win.indexedDB);
        if (closed) {
            s.close();
            return;
        }
        store = s;
        backup = await s.read();
        busy = false;
        sync();
    }
    catch (e) {
        store?.close();
        store = undefined;
        busy = false;
        attempted = false;
        sync(e instanceof Error ? e.message : 'Local storage unavailable');
    } })(); };
    details.addEventListener('toggle', onToggle);
    sync('Open to check local storage.');
    return () => { closed = true; store?.close(); details.remove(); };
}
if (typeof window !== 'undefined') {
    const start = () => mountProfile(document, window);
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start, { once: true });
    else
        start();
}

