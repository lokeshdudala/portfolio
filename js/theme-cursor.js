/**
 * ============================================================================
 * THEME TOGGLE, CUSTOM CURSOR, MAGNETIC BUTTONS & FOOTER CLOCK (js/theme-cursor.js)
 * ============================================================================
 */

(function initThemeAndCursor() {
    const cfg = window.PORTFOLIO_CONFIG || {};
    const reducedMotion = window.PORTFOLIO_REDUCED_MOTION;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* ------------------------------------------------------------------------
       1. Dark / Light Theme Persistence
       ------------------------------------------------------------------------ */
    const STORAGE_KEY = 'lokesh-portfolio-theme';
    const root = document.documentElement;

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        const toggles = document.querySelectorAll('[data-theme-toggle]');
        toggles.forEach((btn) => {
            btn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
            btn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
        });
    }

    const savedTheme = localStorage.getItem(STORAGE_KEY) || cfg.defaultTheme || 'dark';
    applyTheme(savedTheme);

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            const next = current === 'light' ? 'dark' : 'light';
            applyTheme(next);
            localStorage.setItem(STORAGE_KEY, next);
        });
    });

    /* ------------------------------------------------------------------------
       2. Custom Cursor + Trailing Follower ("View" Bubble on Cards)
       ------------------------------------------------------------------------ */
    if (isFinePointer && !reducedMotion) {
        const dot = document.createElement('div');
        dot.className = 'cursor-dot';
        dot.setAttribute('aria-hidden', 'true');

        const follower = document.createElement('div');
        follower.className = 'cursor-follower';
        follower.setAttribute('aria-hidden', 'true');
        follower.innerHTML = '<span class="cursor-label">View</span>';

        document.body.appendChild(dot);
        document.body.appendChild(follower);

        let mouseX = -100;
        let mouseY = -100;
        let followerX = -100;
        let followerY = -100;
        let visible = false;
        const lerpFactor = cfg.cursorLerp || 0.16;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            if (!visible) {
                visible = true;
                followerX = mouseX;
                followerY = mouseY;
                dot.classList.add('is-active');
                follower.classList.add('is-active');
            }
            dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        }, { passive: true });

        document.addEventListener('mouseleave', () => {
            visible = false;
            dot.classList.remove('is-active');
            follower.classList.remove('is-active');
        });

        function renderCursor() {
            followerX += (mouseX - followerX) * lerpFactor;
            followerY += (mouseY - followerY) * lerpFactor;
            follower.style.transform = `translate3d(${followerX}px, ${followerY}px, 0)`;
            requestAnimationFrame(renderCursor);
        }
        requestAnimationFrame(renderCursor);

        // Hover states for interactive elements vs "View" bubble cards
        document.addEventListener('mouseover', (e) => {
            const viewTarget = e.target.closest('[data-cursor="view"]');
            const interactiveTarget = e.target.closest('a, button, input, textarea, [data-magnetic]');

            if (viewTarget && !e.target.closest('a, button')) {
                follower.classList.add('is-view');
                follower.classList.remove('is-pointer');
            } else if (interactiveTarget) {
                follower.classList.add('is-pointer');
                follower.classList.remove('is-view');
            } else {
                follower.classList.remove('is-pointer', 'is-view');
            }
        });
    }

    /* ------------------------------------------------------------------------
       3. Magnetic Buttons (Fine Pointer + Motion Allowed)
       ------------------------------------------------------------------------ */
    if (isFinePointer && !reducedMotion) {
        const strength = cfg.magneticStrength || 0.28;
        document.querySelectorAll('[data-magnetic]').forEach((el) => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
                const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
                el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            });

            el.addEventListener('mouseleave', () => {
                el.style.transform = 'translate3d(0, 0, 0)';
            });
        });
    }

    /* ------------------------------------------------------------------------
       4. Glow Card Radial Cursor Tracking
       ------------------------------------------------------------------------ */
    if (isFinePointer) {
        document.querySelectorAll('.glow-card').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            }, { passive: true });
        });
    }

    /* ------------------------------------------------------------------------
       5. Live Local Time & Back-to-Top
       ------------------------------------------------------------------------ */
    const clockNodes = document.querySelectorAll('[data-live-clock]');
    if (clockNodes.length) {
        const updateClock = () => {
            try {
                const now = new Date();
                const formatted = new Intl.DateTimeFormat('en-IN', {
                    timeZone: cfg.clockTimeZone || 'Asia/Kolkata',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true
                }).format(now);
                clockNodes.forEach((node) => {
                    node.textContent = `${formatted} ${cfg.clockLabel || 'IST'}`;
                });
            } catch {
                clockNodes.forEach((node) => {
                    node.textContent = new Date().toLocaleTimeString();
                });
            }
        };
        updateClock();
        setInterval(updateClock, 1000);
    }

    document.querySelectorAll('[data-back-to-top]').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (window.__lenisInstance) {
                window.__lenisInstance.scrollTo(0, { duration: 1.1 });
            } else {
                window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
            }
        });
    });
})();
