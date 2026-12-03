/**
 * ============================================================================
 * PORTFOLIO CONFIGURATION & ENTRYPOINT (js/script.js)
 * ----------------------------------------------------------------------------
 * Tweak animation speed, preloader, cursor physics, theme defaults, and
 * localized clock settings from this top-level config object.
 * ============================================================================
 */

window.PORTFOLIO_CONFIG = {
    // [CONFIG] Global animation speed multiplier (1 = default, 0.7 = snappier, 1.4 = slower)
    motionScale: 1,

    // [CONFIG] Accent palette overrides (optional JS sync; primary tokens live in style/style.css)
    defaultTheme: 'dark', // 'dark' | 'light'

    // [CONFIG] Preloader settings
    preloaderEnabled: true,
    preloaderOnlyOncePerSession: true,

    // [CONFIG] Custom cursor follower smoothing (0.08 = floaty, 0.25 = snappy)
    cursorLerp: 0.16,

    // [CONFIG] Magnetic button pull strength (px)
    magneticStrength: 0.28,

    // [CONFIG] Rotating roles shown in Hero (derived from user's tagline)
    heroRoles: [
        'Full Stack Developer',
        'Tech Enthusiast',
        'Building the Future'
    ],
    roleIntervalMs: 2600,

    // [CONFIG] Footer live local clock timezone
    clockTimeZone: 'Asia/Kolkata',
    clockLabel: 'IST'
};

// Apply motionScale CSS variable immediately if customized
document.documentElement.style.setProperty(
    '--cfg-motion-scale',
    String(window.PORTFOLIO_CONFIG.motionScale || 1)
);

// Check user reduced-motion preference globally
window.PORTFOLIO_REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
