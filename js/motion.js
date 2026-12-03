/**
 * ============================================================================
 * GLOBAL MOTION ENGINE: PRELOADER, LENIS, GSAP + SCROLLTRIGGER, MENU & TRANSITIONS
 * (js/motion.js)
 * ============================================================================
 */

(function initMotionEngine() {
    const cfg = window.PORTFOLIO_CONFIG || {};
    const reducedMotion = window.PORTFOLIO_REDUCED_MOTION;
    const speed = cfg.motionScale || 1;
    const hasGSAP = typeof window.gsap !== 'undefined';
    const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== 'undefined';

    if (hasGSAP && hasScrollTrigger) {
        window.gsap.registerPlugin(window.ScrollTrigger);
    }

    /* ------------------------------------------------------------------------
       1. Preloader & Curtain Reveal
       ------------------------------------------------------------------------ */
    const preloader = document.querySelector('[data-preloader]');
    const preloaderSeenKey = 'lokesh-preloader-seen';
    const shouldShowPreloader =
        preloader &&
        cfg.preloaderEnabled !== false &&
        !reducedMotion &&
        (!cfg.preloaderOnlyOncePerSession || !sessionStorage.getItem(preloaderSeenKey));

    if (preloader) {
        if (!shouldShowPreloader) {
            preloader.classList.add('is-hidden');
            runHeroEntrance();
        } else {
            sessionStorage.setItem(preloaderSeenKey, '1');
            const chars = preloader.querySelectorAll('.preloader-char');
            const bar = preloader.querySelector('.preloader-bar-fill');

            if (hasGSAP) {
                const tl = window.gsap.timeline({
                    onComplete: () => {
                        preloader.classList.add('is-hidden');
                        runHeroEntrance();
                    }
                });
                tl.to(chars, {
                    y: '0%',
                    opacity: 1,
                    duration: 0.65 * speed,
                    stagger: 0.05 * speed,
                    ease: 'power4.out'
                })
                .to(bar, {
                    scaleX: 1,
                    duration: 0.7 * speed,
                    ease: 'power3.inOut'
                }, '-=0.35')
                .to(preloader, {
                    clipPath: 'inset(0 0 100% 0)',
                    duration: 0.75 * speed,
                    ease: 'power4.inOut'
                }, '+=0.1');
            } else {
                setTimeout(() => {
                    preloader.classList.add('is-hidden');
                    runHeroEntrance();
                }, 650);
            }
        }
    } else {
        runHeroEntrance();
    }

    /* ------------------------------------------------------------------------
       2. Lenis Smooth Scrolling + Scroll Progress Bar
       ------------------------------------------------------------------------ */
    const progressEl = document.querySelector('.scroll-progress');

    function updateProgressBar() {
        if (!progressEl) return;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        progressEl.style.transform = `scaleX(${ratio})`;
    }

    if (!reducedMotion && typeof window.Lenis !== 'undefined') {
        const lenis = new window.Lenis({
            duration: 1.15 * speed,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true
        });
        window.__lenisInstance = lenis;

        lenis.on('scroll', () => {
            updateProgressBar();
            if (hasScrollTrigger) window.ScrollTrigger.update();
        });

        if (hasGSAP) {
            window.gsap.ticker.add((time) => {
                lenis.raf(time * 1000);
            });
            window.gsap.ticker.lagSmoothing(0);
        } else {
            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);
        }
    } else {
        window.addEventListener('scroll', updateProgressBar, { passive: true });
    }
    updateProgressBar();

    /* ------------------------------------------------------------------------
       3. Hero Staggered Letter Reveal, Rotating Role Text & 3D Parallax
       ------------------------------------------------------------------------ */
    function runHeroEntrance() {
        const nameEl = document.querySelector('[data-hero-name]');
        if (nameEl && !nameEl.dataset.splitDone) {
            const text = nameEl.textContent.trim();
            nameEl.dataset.splitDone = '1';
            nameEl.setAttribute('aria-label', text);
            nameEl.innerHTML = text
                .split('')
                .map((ch) => `<span class="hero-letter" aria-hidden="true">${ch === ' ' ? '&nbsp;' : ch}</span>`)
                .join('');

            if (hasGSAP && !reducedMotion) {
                window.gsap.from(nameEl.querySelectorAll('.hero-letter'), {
                    yPercent: 95,
                    opacity: 0,
                    rotateX: -45,
                    duration: 0.85 * speed,
                    stagger: 0.045 * speed,
                    ease: 'power4.out',
                    clearProps: 'transform'
                });
            }
        }

        const heroVisual = document.querySelector('.hero-3d-stage');
        if (heroVisual && !reducedMotion) {
            if (hasGSAP) {
                window.gsap.from(heroVisual, {
                    scale: 0.86,
                    opacity: 0,
                    duration: 1 * speed,
                    ease: 'power3.out'
                });
            }

            if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                window.addEventListener('mousemove', (e) => {
                    const rx = ((e.clientY / window.innerHeight) - 0.5) * -18;
                    const ry = ((e.clientX / window.innerWidth) - 0.5) * 18;
                    heroVisual.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
                }, { passive: true });
            }
        }
    }

    // Rotating role ticker
    const roleEl = document.querySelector('[data-rotating-role]');
    const roles = cfg.heroRoles || ['Full Stack Developer', 'Tech Enthusiast', 'Building the Future'];
    if (roleEl && roles.length > 1 && !reducedMotion) {
        let idx = 0;
        setInterval(() => {
            idx = (idx + 1) % roles.length;
            if (hasGSAP) {
                window.gsap.to(roleEl, {
                    y: -8,
                    opacity: 0,
                    duration: 0.25 * speed,
                    ease: 'power2.in',
                    onComplete: () => {
                        roleEl.textContent = roles[idx];
                        window.gsap.fromTo(
                            roleEl,
                            { y: 8, opacity: 0 },
                            { y: 0, opacity: 1, duration: 0.35 * speed, ease: 'power3.out' }
                        );
                    }
                });
            } else {
                roleEl.textContent = roles[idx];
            }
        }, cfg.roleIntervalMs || 2600);
    }

    /* ------------------------------------------------------------------------
       4. Scroll Reveals (Fade + Translate + Blur-to-Sharp) & Photo Mask
       ------------------------------------------------------------------------ */
    const revealEls = document.querySelectorAll('.reveal-blur, .reveal-mask');
    if (revealEls.length) {
        if (reducedMotion) {
            revealEls.forEach((el) => el.classList.add('is-visible'));
        } else {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-visible');
                            observer.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
            );
            revealEls.forEach((el) => observer.observe(el));
        }
    }

    // Parallax About Photo
    const parallaxImg = document.querySelector('[data-parallax-img]');
    if (parallaxImg && hasGSAP && hasScrollTrigger && !reducedMotion) {
        window.gsap.fromTo(
            parallaxImg,
            { yPercent: -7, scale: 1.08 },
            {
                yPercent: 7,
                scale: 1.02,
                ease: 'none',
                scrollTrigger: {
                    trigger: parallaxImg.closest('.about-photo-wrap') || parallaxImg,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true
                }
            }
        );
    }

    /* ------------------------------------------------------------------------
       5. Word-by-Word Scroll Highlight (About Bio)
       ------------------------------------------------------------------------ */
    document.querySelectorAll('[data-word-highlight]').forEach((el) => {
        const rawText = el.textContent.trim();
        const words = rawText.split(/\s+/);
        el.innerHTML = words.map((w) => `<span class="word-span">${w}</span>`).join(' ');

        const spans = el.querySelectorAll('.word-span');
        if (reducedMotion) {
            spans.forEach((s) => s.classList.add('is-lit'));
            return;
        }

        if (hasGSAP && hasScrollTrigger) {
            window.ScrollTrigger.create({
                trigger: el,
                start: 'top 84%',
                end: 'bottom 45%',
                scrub: true,
                onUpdate: (self) => {
                    const litCount = Math.round(self.progress * spans.length);
                    spans.forEach((span, i) => {
                        span.classList.toggle('is-lit', i <= litCount);
                    });
                }
            });
        } else {
            spans.forEach((s) => s.classList.add('is-lit'));
        }
    });

    /* ------------------------------------------------------------------------
       6. Animated Stat Counters
       ------------------------------------------------------------------------ */
    document.querySelectorAll('[data-counter]').forEach((el) => {
        const target = parseFloat(el.getAttribute('data-counter'));
        const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        const suffix = el.getAttribute('data-suffix') || '';

        if (reducedMotion) {
            el.textContent = target.toFixed(decimals) + suffix;
            return;
        }

        const animateCount = () => {
            const state = { val: 0 };
            if (hasGSAP) {
                window.gsap.to(state, {
                    val: target,
                    duration: 1.4 * speed,
                    ease: 'power3.out',
                    onUpdate: () => {
                        el.textContent = state.val.toFixed(decimals) + suffix;
                    }
                });
            } else {
                el.textContent = target.toFixed(decimals) + suffix;
            }
        };

        const obs = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                animateCount();
                obs.disconnect();
            }
        }, { threshold: 0.4 });
        obs.observe(el);
    });

    /* ------------------------------------------------------------------------
       7. Timeline Self-Drawing Line on Scroll
       ------------------------------------------------------------------------ */
    document.querySelectorAll('.timeline').forEach((tlEl) => {
        const fill = tlEl.querySelector('.timeline-fill');
        if (!fill) return;
        if (reducedMotion) {
            fill.style.transform = 'scaleY(1)';
            return;
        }
        if (hasGSAP && hasScrollTrigger) {
            window.gsap.to(fill, {
                scaleY: 1,
                ease: 'none',
                scrollTrigger: {
                    trigger: tlEl,
                    start: 'top 78%',
                    end: 'bottom 68%',
                    scrub: 0.4
                }
            });
        } else {
            fill.style.transform = 'scaleY(1)';
        }
    });

    /* ------------------------------------------------------------------------
       8. Full-Screen Animated Menu Overlay (Staggered Links)
       ------------------------------------------------------------------------ */
    const menuOverlay = document.querySelector('[data-fullscreen-menu]');
    const menuOpenBtn = document.querySelector('[data-menu-open]');
    const menuCloseBtn = document.querySelector('[data-menu-close]');

    if (menuOverlay && menuOpenBtn && menuCloseBtn) {
        const navLinks = menuOverlay.querySelectorAll('.fullscreen-nav-link');
        navLinks.forEach((link, idx) => {
            link.style.transitionDelay = `${0.06 * idx}s`;
        });

        const openMenu = () => {
            menuOverlay.classList.add('is-open');
            menuOverlay.setAttribute('aria-hidden', 'false');
            menuOpenBtn.setAttribute('aria-expanded', 'true');
            document.body.style.overflow = 'hidden';
            menuCloseBtn.focus();
        };

        const closeMenu = () => {
            menuOverlay.classList.remove('is-open');
            menuOverlay.setAttribute('aria-hidden', 'true');
            menuOpenBtn.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
            menuOpenBtn.focus();
        };

        menuOpenBtn.addEventListener('click', openMenu);
        menuCloseBtn.addEventListener('click', closeMenu);

        menuOverlay.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                menuOverlay.classList.remove('is-open');
                document.body.style.overflow = '';
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && menuOverlay.classList.contains('is-open')) {
                closeMenu();
            }
        });
    }

    /* ------------------------------------------------------------------------
       9. View Transitions Fallback (Clip-Path Curtain Wipe on Navigation)
       ------------------------------------------------------------------------ */
    const supportsMPAViewTransitions = 'onpagereveal' in window || CSS.supports('view-transition-name', 'root');
    if (!supportsMPAViewTransitions && !reducedMotion) {
        const wipe = document.createElement('div');
        wipe.className = 'page-wipe';
        document.body.appendChild(wipe);

        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[href]');
            if (!link) return;
            const href = link.getAttribute('href');
            if (
                !href ||
                href.startsWith('#') ||
                href.startsWith('mailto:') ||
                href.startsWith('tel:') ||
                link.target === '_blank' ||
                link.hasAttribute('download')
            ) {
                return;
            }
            const url = new URL(href, window.location.href);
            if (url.origin === window.location.origin && url.pathname !== window.location.pathname) {
                e.preventDefault();
                wipe.classList.add('is-entering');
                setTimeout(() => {
                    window.location.href = url.href;
                }, 360 * speed);
            }
        });
    }
})();
