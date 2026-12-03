/**
 * ============================================================================
 * CARDS, 3D TILT, STACKING, SHARED-ELEMENT MODAL & FORM INTERACTIONS
 * (js/interactions.js)
 * ============================================================================
 */

(function initInteractions() {
    const reducedMotion = window.PORTFOLIO_REDUCED_MOTION;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const hasGSAP = typeof window.gsap !== 'undefined';
    const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== 'undefined';

    /* ------------------------------------------------------------------------
       1. 3D Tilt on Project & Certificate Cards
       ------------------------------------------------------------------------ */
    if (isFinePointer && !reducedMotion) {
        document.querySelectorAll('[data-tilt]').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                const rotateX = (-y * 7).toFixed(2);
                const rotateY = (x * 7).toFixed(2);
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, -4px, 0)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
            });
        });
    }

    /* ------------------------------------------------------------------------
       2. Pinned Stacking Cards on Projects Page (Desktop >= 960px)
       ------------------------------------------------------------------------ */
    const stackCards = document.querySelectorAll('[data-stack-card]');
    if (stackCards.length > 1 && hasGSAP && hasScrollTrigger && !reducedMotion) {
        const mm = window.gsap.matchMedia();
        mm.add('(min-width: 960px)', () => {
            stackCards.forEach((card, index) => {
                if (index === stackCards.length - 1) return;
                window.gsap.to(card, {
                    scale: 0.94,
                    opacity: 0.72,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 110px',
                        end: 'bottom 110px',
                        scrub: true,
                        pin: true,
                        pinSpacing: false
                    }
                });
            });
        });
    }

    /* ------------------------------------------------------------------------
       3. Shared-Element-Style Project Detail Modal & Certificate Lightbox
       ------------------------------------------------------------------------ */
    const modal = document.querySelector('[data-detail-modal]');
    const modalBody = document.querySelector('[data-detail-body]');
    const modalClose = document.querySelector('[data-detail-close]');
    let lastFocused = null;

    function openDetailModal(htmlContent, triggerEl) {
        if (!modal || !modalBody) return;
        lastFocused = triggerEl || document.activeElement;

        const openUI = () => {
            modalBody.innerHTML = htmlContent;
            modal.classList.add('is-open');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            if (modalClose) modalClose.focus();
        };

        if (document.startViewTransition && !reducedMotion) {
            document.startViewTransition(openUI);
        } else {
            openUI();
        }
    }

    function closeDetailModal() {
        if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (lastFocused && typeof lastFocused.focus === 'function') {
            lastFocused.focus();
        }
    }

    if (modal && modalClose) {
        modalClose.addEventListener('click', closeDetailModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeDetailModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('is-open')) {
                closeDetailModal();
            }
        });
    }

    // Project Card Click -> Shared-Element Detail View
    document.querySelectorAll('[data-project-card]').forEach((card) => {
        card.addEventListener('click', (e) => {
            // Do not hijack direct GitHub / Live Demo anchor clicks
            if (e.target.closest('a')) return;

            const title = card.querySelector('h2, h3')?.textContent.trim() || '';
            const desc = card.querySelector('.project-desc')?.textContent.trim() || '';
            const tech = card.querySelector('.tech-stack')?.innerHTML || '';
            const links = card.querySelector('.project-links')?.innerHTML || '';
            const badge = card.querySelector('.mockup-badge')?.textContent.trim() || 'Featured Project';

            const detailHTML = `
                <span class="section-kicker">${badge}</span>
                <h2 class="section-title" style="font-size: clamp(1.7rem, 3.5vw, 2.5rem); margin-bottom: 1rem;">${title}</h2>
                <p style="color: var(--text-secondary); font-size: 1.05rem; line-height: 1.75; margin-bottom: 1.5rem;">${desc}</p>
                <div class="tech-stack" style="margin-bottom: 1.75rem;">${tech}</div>
                <div class="project-links">${links}</div>
            `;
            openDetailModal(detailHTML, card);
        });

        // Keyboard Enter/Space activation for accessibility
        card.addEventListener('keydown', (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
                e.preventDefault();
                card.click();
            }
        });
    });

    // Certificate Card Click -> Lightbox Modal
    document.querySelectorAll('[data-cert-card]').forEach((card) => {
        card.addEventListener('click', () => {
            const img = card.querySelector('img');
            const caption = card.querySelector('p')?.textContent.trim() || '';
            if (!img) return;
            const src = img.currentSrc || img.getAttribute('src');
            const alt = img.getAttribute('alt') || caption;

            const lightboxHTML = `
                <span class="section-kicker">Verified Credential</span>
                <h2 style="font-size: clamp(1.3rem, 2.5vw, 1.85rem); margin-bottom: 1.25rem; color: var(--text-primary);">${caption}</h2>
                <div style="border-radius: var(--radius-md); overflow: hidden; border: 1px solid var(--border-subtle);">
                    <img src="${src}" alt="${alt}" style="width: 100%; height: auto; display: block;">
                </div>
            `;
            openDetailModal(lightboxHTML, card);
        });

        card.addEventListener('keydown', (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
                e.preventDefault();
                card.click();
            }
        });
    });

    /* ------------------------------------------------------------------------
       4. Contact Form Floating Labels + Animated Success State
       ------------------------------------------------------------------------ */
    document.querySelectorAll('[data-contact-form]').forEach((form) => {
        const card = form.closest('.contact-form-card');
        const successBox = card?.querySelector('[data-form-success]');
        const resetBtn = card?.querySelector('[data-form-reset]');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            if (successBox) {
                form.style.display = 'none';
                successBox.classList.add('is-visible');
            }
        });

        if (resetBtn && successBox) {
            resetBtn.addEventListener('click', () => {
                form.reset();
                successBox.classList.remove('is-visible');
                form.style.display = 'flex';
            });
        }
    });
})();
