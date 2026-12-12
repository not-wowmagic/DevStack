// PR3/T33 pre-paint theme init. External classic script loaded blocking in
// <head> so it stays valid under PR6 CSP `script-src 'self'` (no inline).
// Reads persisted theme, falls back to prefers-color-scheme. Never throws.
(function () {
    var theme = null;
    try {
        var raw = window.localStorage.getItem('devstack.v1');
        if (raw) {
            var parsed = JSON.parse(raw);
            if (
                parsed &&
                parsed.version === 1 &&
                (parsed.theme === 'light' || parsed.theme === 'dark')
            ) {
                theme = parsed.theme;
            }
        }
    } catch {
        theme = null;
    }
    if (!theme) {
        try {
            theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        } catch {
            theme = 'light';
        }
    }
    document.documentElement.dataset.theme = theme;
})();
