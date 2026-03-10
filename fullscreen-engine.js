/**
 * Elite Immersive Fullscreen Engine
 * Provides a high-end, animated toggle for immersive browsing.
 */
(function() {
    function init() {
        // 1. Create UI Elements
        const toggle = document.createElement('div');
        toggle.className = 'fs-toggle-trigger';
        toggle.id = 'elite-fs-toggle';
        toggle.innerHTML = '<i class="fas fa-expand"></i>';
        toggle.title = "Elite Immersive Mode";

        const indicator = document.createElement('div');
        indicator.className = 'fs-indicator';
        indicator.id = 'elite-fs-indicator';

        document.body.appendChild(toggle);
        document.body.appendChild(indicator);

        // 2. Logic
        toggle.addEventListener('click', () => {
            if (!document.fullscreenElement) {
                enterEliteFS();
            } else {
                exitEliteFS();
            }
        });

        // 3. Listeners
        document.addEventListener('fullscreenchange', () => {
            if (!document.fullscreenElement) {
                document.body.classList.remove('fs-active');
            }
        });
    }

    async function enterEliteFS() {
        try {
            document.body.classList.add('fs-active');
            // Slight delay for the "ripple" animation to start
            setTimeout(async () => {
                await document.documentElement.requestFullscreen();
            }, 300);
        } catch (err) {
            console.warn("Fullscreen Protocol Blocked:", err);
            document.body.classList.remove('fs-active');
        }
    }

    function exitEliteFS() {
        document.exitFullscreen();
        document.body.classList.remove('fs-active');
    }

    // Initialize on Load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
