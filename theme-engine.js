/**
 * Royal Hybrid Theme Engine
 * Optimized for Binary Toggle (Light/Dark) with Constant Violet Accents.
 */
(function() {
    function applyGlobalTheme(isDark) {
        if (isDark) {
            document.body.classList.add('dark-theme');
            document.documentElement.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
            document.documentElement.classList.remove('dark-theme');
        }
        localStorage.setItem('darkProtocol', isDark);
    }

    // 1. Initial State
    const savedMode = localStorage.getItem('darkProtocol');
    if (savedMode === 'true') {
        applyGlobalTheme(true);
    }

    // 2. Hybrid Broadcast Listener (from Master Command)
    window.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'HYBRID_THEME') {
            applyGlobalTheme(event.data.dark);
        }
    });

    // 3. System Listener (Cross-Tab Sync)
    window.addEventListener('storage', (e) => {
        if (e.key === 'darkProtocol') {
            applyGlobalTheme(e.newValue === 'true');
        }
    });
})();
