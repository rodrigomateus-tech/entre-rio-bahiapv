(() => {
    'use strict';

    // Data alvo no fuso de Brasília (-03:00). Altere aqui para uma nova contagem regressiva.
    const TARGET_DATE = '2025-11-15T16:00:00-03:00';
    const SUBTITLE_TEXT = 'Não é nada ainda do que sinto por você!';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.addEventListener('DOMContentLoaded', () => {
        initReadingProgressAndBackToTop();
        initTypewriter();
        initFloatingQuote();
        initEasterEgg();
        initCountdown();
        initCarouselAndLightbox();
        initInteractiveMessage();
        initScrollReveal();
    });

    /* --- 1. Progresso de leitura e botão voltar ao topo --- */
    function initReadingProgressAndBackToTop() {
        const progressBar = document.getElementById('readingProgressBar');
        const backToTopBtn = document.getElementById('backToTopBtn');
        if (!progressBar && !backToTopBtn) return;

        let ticking = false;

        function updateOnScroll() {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

            if (progressBar && maxScroll > 0) {
                const progress = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
                progressBar.style.width = `${progress}%`;
            }

            if (backToTopBtn) {
                backToTopBtn.classList.toggle('is-visible', scrollTop > 480);
            }

            ticking = false;
        }

        window.addEventListener(
            'scroll',
            () => {
                if (!ticking) {
                    requestAnimationFrame(updateOnScroll);
                    ticking = true;
                }
            },
            { passive: true }
        );

        if (backToTopBtn) {
            backToTopBtn.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            });
        }

        updateOnScroll();
    }

    /* --- 2. Efeito de digitação no subtítulo --- */
    function initTypewriter() {
        const subtitle = document.getElementById('subtitle');
        if (!subtitle) return;

        if (prefersReducedMotion) {
            subtitle.textContent = SUBTITLE_TEXT;
            return;
        }

        let index = 0;
        function typeNextChar() {
            if (index < SUBTITLE_TEXT.length) {
                subtitle.textContent += SUBTITLE_TEXT.charAt(index);
                index++;
                setTimeout(typeNextChar, 80);
            } else {
                subtitle.classList.add('blinking-cursor');
            }
        }

        typeNextChar();
    }

    /* --- 3. Dica flutuante dispensável --- */
    function initFloatingQuote() {
        const quote = document.getElementById('floatingQuote');
        const closeBtn = document.getElementById('closeQuoteBtn');
        if (!quote || !closeBtn) return;

        closeBtn.addEventListener('click', () => {
            quote.classList.add('is-dismissed');
            setTimeout(() => quote.classList.add('hidden'), 300);
        });
    }

    /* --- 4. Easter Egg (3 cliques no 💙 do título + chuva suave de corações) --- */
    function spawnHeartRain() {
        if (prefersReducedMotion) return;

        const layer = document.createElement('div');
        layer.className = 'heart-rain-layer';
        layer.setAttribute('aria-hidden', 'true');

        const heartCount = 18;
        for (let i = 0; i < heartCount; i++) {
            const heart = document.createElement('span');
            heart.className = 'floating-heart';
            heart.textContent = '💙';
            heart.style.setProperty('--heart-left', `${6 + Math.random() * 88}%`);
            heart.style.setProperty('--heart-size', `${1.1 + Math.random() * 1.1}rem`);
            heart.style.setProperty('--heart-duration', `${2.6 + Math.random() * 1.6}s`);
            heart.style.setProperty('--heart-delay', `${Math.random() * 0.85}s`);
            heart.style.setProperty('--heart-drift', `${(Math.random() - 0.5) * 90}px`);
            heart.style.setProperty('--heart-rotate', `${(Math.random() - 0.5) * 44}deg`);
            layer.appendChild(heart);
        }

        document.body.appendChild(layer);
        setTimeout(() => layer.remove(), 5200);
    }

    function initEasterEgg() {
        const titleTarget = document.getElementById('main-title');
        const backdrop = document.getElementById('easter-egg');
        const closeBtn = document.getElementById('closeEasterEgg');
        const floatingQuote = document.getElementById('floatingQuote');
        if (!titleTarget || !backdrop) return;

        let clickCount = 0;
        let resetClickTimer = null;
        let autoHideTimer = null;
        let fadeCleanupTimer = null;

        function closeEasterEgg() {
            clearTimeout(autoHideTimer);
            clearTimeout(fadeCleanupTimer);
            backdrop.classList.remove('is-open');
            fadeCleanupTimer = setTimeout(() => {
                backdrop.classList.add('hidden');
            }, 350);
        }

        function openEasterEgg() {
            clearTimeout(autoHideTimer);
            clearTimeout(fadeCleanupTimer);

            backdrop.classList.remove('hidden');
            requestAnimationFrame(() => {
                backdrop.classList.add('is-open');
            });

            spawnHeartRain();

            if (floatingQuote && !floatingQuote.classList.contains('hidden')) {
                floatingQuote.classList.add('is-dismissed');
                setTimeout(() => floatingQuote.classList.add('hidden'), 300);
            }

            autoHideTimer = setTimeout(closeEasterEgg, 4800);
        }

        titleTarget.addEventListener('click', () => {
            clickCount++;
            clearTimeout(resetClickTimer);

            if (clickCount >= 3) {
                clickCount = 0;
                openEasterEgg();
                return;
            }

            resetClickTimer = setTimeout(() => {
                clickCount = 0;
            }, 1500);
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', closeEasterEgg);
        }

        backdrop.addEventListener('click', (event) => {
            if (event.target === backdrop) {
                closeEasterEgg();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !backdrop.classList.contains('hidden')) {
                closeEasterEgg();
            }
        });
    }

    /* --- 5. Contador Regressivo (ou tempo desde o reencontro) --- */
    function initCountdown() {
        const targetTimestamp = new Date(TARGET_DATE).getTime();
        if (Number.isNaN(targetTimestamp)) return;

        const headingEl = document.getElementById('countdown-heading');
        const zeroEl = document.getElementById('mensagem-zero');

        const formatTwoDigits = (num) => String(num).padStart(2, '0');

        function updateNumber(elementId, value) {
            const el = document.getElementById(elementId);
            if (!el || el.textContent === value) return;

            el.textContent = value;
            if (!prefersReducedMotion) {
                el.classList.remove('jump');
                void el.offsetWidth;
                el.classList.add('jump');
            }
        }

        function renderTime(ms) {
            const totalSeconds = Math.floor(ms / 1000);
            const days = Math.floor(totalSeconds / 86400);
            const hours = Math.floor((totalSeconds % 86400) / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;

            updateNumber('dias', formatTwoDigits(days));
            updateNumber('horas', formatTwoDigits(hours));
            updateNumber('minutos', formatTwoDigits(minutes));
            updateNumber('segundos', formatTwoDigits(seconds));
        }

        function tick() {
            const distance = targetTimestamp - Date.now();

            if (distance <= 0) {
                if (headingEl) {
                    headingEl.textContent = 'Nosso abraço chegou 💙';
                }
                if (zeroEl) {
                    zeroEl.classList.remove('hidden');
                }
                renderTime(Math.abs(distance));
                return;
            }

            if (zeroEl) {
                zeroEl.classList.add('hidden');
            }
            renderTime(distance);
        }

        // Atualiza imediatamente para evitar flash de "00"
        tick();
        setInterval(tick, 1000);
    }

    /* --- 6. Galeria / Carrossel (clique, teclado, swipe e lightbox) --- */
    function initCarouselAndLightbox() {
        const carousel = document.getElementById('carousel');
        const track = document.getElementById('slider');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const dotsContainer = document.getElementById('carouselDots');
        const counterEl = document.getElementById('carouselCounter');

        if (!carousel || !track) return;

        const slides = Array.from(track.children);
        const totalSlides = slides.length;
        if (totalSlides === 0) return;

        let currentIndex = 0;
        const dots = [];

        if (dotsContainer) {
            slides.forEach((_, idx) => {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'carousel-dot';
                dot.setAttribute('aria-label', `Ir para a foto ${idx + 1} de ${totalSlides}`);
                dot.addEventListener('click', () => goToSlide(idx));
                dotsContainer.appendChild(dot);
                dots.push(dot);
            });
        }

        function goToSlide(index) {
            currentIndex = (index + totalSlides) % totalSlides;
            track.style.transform = `translateX(-${currentIndex * 100}%)`;

            dots.forEach((dot, idx) => {
                if (idx === currentIndex) {
                    dot.setAttribute('aria-current', 'true');
                } else {
                    dot.removeAttribute('aria-current');
                }
            });

            if (counterEl) {
                counterEl.textContent = `${currentIndex + 1} / ${totalSlides}`;
            }
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));
        }

        carousel.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                goToSlide(currentIndex - 1);
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                goToSlide(currentIndex + 1);
            }
        });

        let touchStartX = 0;
        let touchStartY = 0;

        track.addEventListener(
            'touchstart',
            (event) => {
                if (event.touches.length !== 1) return;
                touchStartX = event.touches[0].clientX;
                touchStartY = event.touches[0].clientY;
            },
            { passive: true }
        );

        track.addEventListener(
            'touchend',
            (event) => {
                if (event.changedTouches.length !== 1) return;
                const deltaX = event.changedTouches[0].clientX - touchStartX;
                const deltaY = event.changedTouches[0].clientY - touchStartY;

                if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
                    goToSlide(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
                }
            },
            { passive: true }
        );

        goToSlide(0);

        // Lightbox para ver a foto inteira sem cortes
        const lightbox = document.getElementById('lightbox');
        const lightboxImg = document.getElementById('lightboxImg');
        const lightboxCaption = document.getElementById('lightboxCaption');
        const lightboxClose = document.getElementById('lightboxClose');
        if (!lightbox || !lightboxImg || !lightboxCaption) return;

        let lastTrigger = null;
        let lightboxCloseTimer = null;

        function closeLightbox() {
            clearTimeout(lightboxCloseTimer);
            lightbox.classList.remove('is-open');
            lightboxCloseTimer = setTimeout(() => {
                lightbox.classList.add('hidden');
                lightboxImg.removeAttribute('src');
                if (lastTrigger) {
                    lastTrigger.focus({ preventScroll: true });
                    lastTrigger = null;
                }
            }, 250);
        }

        function openLightbox(triggerBtn, imgEl, captionText) {
            clearTimeout(lightboxCloseTimer);
            lastTrigger = triggerBtn;
            lightboxImg.src = imgEl.currentSrc || imgEl.src;
            lightboxImg.alt = imgEl.alt;
            lightboxCaption.textContent = captionText;

            lightbox.classList.remove('hidden');
            requestAnimationFrame(() => {
                lightbox.classList.add('is-open');
                if (lightboxClose) lightboxClose.focus({ preventScroll: true });
            });
        }

        slides.forEach((slide) => {
            const triggerBtn = slide.querySelector('.carousel-media-btn');
            const imgEl = slide.querySelector('img');
            const captionEl = slide.querySelector('figcaption');
            if (!triggerBtn || !imgEl) return;

            triggerBtn.addEventListener('click', () => {
                openLightbox(triggerBtn, imgEl, captionEl ? captionEl.textContent : '');
            });
        });

        if (lightboxClose) {
            lightboxClose.addEventListener('click', closeLightbox);
        }

        lightbox.addEventListener('click', (event) => {
            if (event.target === lightbox) {
                closeLightbox();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !lightbox.classList.contains('hidden')) {
                closeLightbox();
            }
        });
    }

    /* --- 7. Mensagem Interativa (colapso suave sem espaço fantasma) --- */
    function initInteractiveMessage() {
        const showBtn = document.getElementById('showBtn');
        const hideBtn = document.getElementById('hideBtn');
        const messageContent = document.getElementById('messageContent');
        if (!showBtn || !hideBtn || !messageContent) return;

        hideBtn.tabIndex = -1;

        showBtn.addEventListener('click', () => {
            messageContent.classList.add('is-visible');
            messageContent.setAttribute('aria-hidden', 'false');
            hideBtn.tabIndex = 0;
            showBtn.setAttribute('aria-expanded', 'true');
            showBtn.classList.add('hidden');
            hideBtn.focus({ preventScroll: true });
        });

        hideBtn.addEventListener('click', () => {
            messageContent.classList.remove('is-visible');
            messageContent.setAttribute('aria-hidden', 'true');
            hideBtn.tabIndex = -1;
            showBtn.setAttribute('aria-expanded', 'false');
            showBtn.classList.remove('hidden');
            showBtn.focus({ preventScroll: true });
        });
    }

    /* --- 8. Fade-in suave ao rolar a página --- */
    function initScrollReveal() {
        const sections = document.querySelectorAll('.fade-in-section');
        if (sections.length === 0) return;

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            sections.forEach((section) => section.classList.add('is-visible'));
            return;
        }

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { root: null, rootMargin: '0px', threshold: 0.1 }
        );

        sections.forEach((section) => observer.observe(section));
    }
})();
