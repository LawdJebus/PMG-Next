
/** Hosted distribution only. The original editor is independent of this module. */
export function canRegisterOfflineWorker(protocol, secure, enabled) {
    return secure && enabled && (protocol === 'https:' || protocol === 'http:');
}
export async function registerOfflineWorker() {
    if (!canRegisterOfflineWorker(location.protocol, isSecureContext, 'serviceWorker' in navigator))
        return;
    if (new URLSearchParams(location.search).has('selftest'))
        return;
    try {
        await navigator.serviceWorker.register('./sw.js', { scope: './' });
        document.documentElement.dataset.offlineWorker = 'registered';
    }
    catch (error) {
        document.documentElement.dataset.offlineWorker = 'unavailable';
        console.warn('Offline support is unavailable; the editor remains usable.', error);
    }
}
if (typeof window !== 'undefined')
    void registerOfflineWorker();

