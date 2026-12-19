(() => {
    'use strict';

    // Marco do início do namoro (15/09/2025) e data alvo do reencontro, no fuso de Brasília (-03:00).
    const NAMORO_START = new Date('2025-09-15T00:00:00-03:00');
    const TARGET_DATE = '2025-11-15T16:00:00-03:00';
    const SUBTITLE_TEXT = 'Não é nada ainda do que sinto por você!';

    function diffDesdeNamoro(agora = new Date()) {
        const diffMs = Math.max(0, agora.getTime() - NAMORO_START.getTime());
        const totalSegundos = Math.floor(diffMs / 1000);
        const dias = Math.floor(totalSegundos / 86400);
        const horas = Math.floor((totalSegundos % 86400) / 3600);
        const minutos = Math.floor((totalSegundos % 3600) / 60);
        const segundos = totalSegundos % 60;
        return { dias, horas, minutos, segundos };
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.addEventListener('DOMContentLoaded', () => {
        initNavigationAndProgress();
        initTypewriter();
        initEasterEgg();
        initCountdown();
        initPlaylistPreviews();
        initAlbumAndLightbox();
        initEnvelopeNote();
        initScrollReveal();
    });

    /* --- 1. Navegação editorial, barra de progresso e voltar ao topo --- */
    function initNavigationAndProgress() {
        const progressBar = document.getElementById('readingProgressBar');
        const backToTopBtn = document.getElementById('backToTopBtn');
        const siteNav = document.getElementById('siteNav');
        const hero = document.getElementById('capa');
        const navLinks = Array.from(document.querySelectorAll('.site-nav-links a'));

        let ticking = false;

        function updateScrollUI() {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

            if (progressBar && maxScroll > 0) {
                const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));
                progressBar.style.transform = `scaleX(${progress})`;
            }

            if (backToTopBtn) {
                backToTopBtn.classList.toggle('is-visible', scrollTop > 520);
            }

            ticking = false;
        }

        window.addEventListener(
            'scroll',
            () => {
                if (!ticking) {
                    requestAnimationFrame(updateScrollUI);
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

        // Mostra a barra de navegação suavemente após passar a capa
        if (siteNav && hero && 'IntersectionObserver' in window) {
            const heroObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        siteNav.classList.toggle('is-visible', !entry.isIntersecting);
                    });
                },
                { threshold: 0.15 }
            );
            heroObserver.observe(hero);
        }

        // Destaca a seção ativa na navegação
        if (navLinks.length > 0 && 'IntersectionObserver' in window) {
            const linkById = new Map();
            const trackedSections = [];

            navLinks.forEach((link) => {
                const hash = link.getAttribute('href');
                if (!hash || !hash.startsWith('#')) return;
                const target = document.getElementById(hash.slice(1));
                if (target) {
                    linkById.set(target.id, link);
                    trackedSections.push(target);
                }
            });

            const sectionObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        navLinks.forEach((link) => link.classList.remove('is-active'));
                        const activeLink = linkById.get(entry.target.id);
                        if (activeLink) activeLink.classList.add('is-active');
                    });
                },
                { rootMargin: '-35% 0px -50% 0px', threshold: 0.01 }
            );

            trackedSections.forEach((sec) => sectionObserver.observe(sec));
        }

        updateScrollUI();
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
                setTimeout(typeNextChar, 72);
            } else {
                subtitle.classList.add('blinking-cursor');
            }
        }

        // Aguarda a entrada curta da capa antes de começar a digitar
        setTimeout(typeNextChar, 180);
    }

    /* --- 3. Easter Egg (3 cliques no 💙 do título + chuva suave de corações) --- */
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
            heart.style.setProperty('--heart-size', `${1.05 + Math.random() * 1.05}rem`);
            heart.style.setProperty('--heart-duration', `${2.8 + Math.random() * 1.5}s`);
            heart.style.setProperty('--heart-delay', `${Math.random() * 0.85}s`);
            heart.style.setProperty('--heart-drift', `${(Math.random() - 0.5) * 90}px`);
            heart.style.setProperty('--heart-rotate', `${(Math.random() - 0.5) * 40}deg`);
            layer.appendChild(heart);
        }

        document.body.appendChild(layer);
        setTimeout(() => layer.remove(), 5200);
    }

    function initEasterEgg() {
        const titleTarget = document.getElementById('main-title');
        const backdrop = document.getElementById('easter-egg');
        const closeBtn = document.getElementById('closeEasterEgg');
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
            autoHideTimer = setTimeout(closeEasterEgg, 5000);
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

    /* --- 4. Contadores: início do namoro (15/09/2025) e reencontro (TARGET_DATE) --- */
    function initCountdown() {
        const targetDate = new Date(TARGET_DATE);
        const targetTimestamp = targetDate.getTime();
        const headingEl = document.getElementById('countdown-heading');
        const reencontroTagEl = document.getElementById('reencontro-tag');
        const reencontroDescEl = document.getElementById('reencontro-desc');
        const zeroEl = document.getElementById('mensagem-zero');

        const formatTwoDigits = (num) => String(num).padStart(2, '0');
        const formatShortDate = (date) => {
            if (Number.isNaN(date.getTime())) return '';
            const dd = String(date.getDate()).padStart(2, '0');
            const mm = String(date.getMonth() + 1).padStart(2, '0');
            const yyyy = date.getFullYear();
            return `${dd}/${mm}/${yyyy}`;
        };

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

        function renderReencontro(ms) {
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

        function renderNamoro(agora) {
            const tempo = diffDesdeNamoro(agora);
            updateNumber('namoro-dias', formatTwoDigits(tempo.dias));
            updateNumber('namoro-horas', formatTwoDigits(tempo.horas));
            updateNumber('namoro-minutos', formatTwoDigits(tempo.minutos));
            updateNumber('namoro-segundos', formatTwoDigits(tempo.segundos));
        }

        const formattedTarget = formatShortDate(targetDate);

        function tick() {
            const agora = new Date();
            renderNamoro(agora);

            if (Number.isNaN(targetTimestamp)) return;
            const distance = targetTimestamp - agora.getTime();

            if (distance <= 0) {
                if (reencontroTagEl) {
                    reencontroTagEl.textContent = formattedTarget ? `Reencontro (${formattedTarget})` : 'Reencontro';
                }
                if (headingEl) {
                    headingEl.textContent = 'Nosso abraço chegou';
                }
                if (reencontroDescEl) {
                    reencontroDescEl.classList.add('hidden');
                }
                if (zeroEl) {
                    zeroEl.classList.remove('hidden');
                }
                renderReencontro(Math.abs(distance));
                return;
            }

            if (reencontroTagEl) {
                reencontroTagEl.textContent = formattedTarget ? `Reencontro em ${formattedTarget}` : 'Próximo reencontro';
            }
            if (headingEl) {
                headingEl.textContent = 'Contando para te abraçar de novo';
            }
            if (reencontroDescEl) {
                reencontroDescEl.classList.remove('hidden');
            }
            if (zeroEl) {
                zeroEl.classList.add('hidden');
            }
            renderReencontro(distance);
        }

        tick();
        setInterval(tick, 1000);
    }

    /* --- 5. Prévia sob demanda das playlists do Spotify --- */
    function initPlaylistPreviews() {
        const toggleButtons = document.querySelectorAll('.playlist-preview-toggle');
        if (toggleButtons.length === 0) return;

        toggleButtons.forEach((btn) => {
            const targetId = btn.getAttribute('aria-controls');
            const playlistId = btn.dataset.spotifyId;
            const container = targetId ? document.getElementById(targetId) : null;
            const inner = container ? container.querySelector('.spotify-embed-inner') : null;
            if (!container || !inner || !playlistId) return;

            btn.addEventListener('click', () => {
                const isOpen = container.classList.toggle('is-open');
                container.setAttribute('aria-hidden', String(!isOpen));
                btn.setAttribute('aria-expanded', String(isOpen));
                btn.textContent = isOpen ? 'Fechar prévia' : 'Ouvir prévia por aqui';

                if (isOpen && !inner.querySelector('iframe')) {
                    const iframe = document.createElement('iframe');
                    iframe.className = 'spotify-iframe';
                    iframe.src = `https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator&theme=0`;
                    iframe.title = 'Prévia da playlist no Spotify';
                    iframe.loading = 'lazy';
                    iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
                    inner.appendChild(iframe);
                }
            });
        });
    }

    /* --- 6. Álbum de Memórias (miniaturas, swipe, teclado e lightbox com navegação) --- */
    function initAlbumAndLightbox() {
        const carousel = document.getElementById('carousel');
        const track = document.getElementById('slider');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const counterEl = document.getElementById('carouselCounter');
        const thumbs = Array.from(document.querySelectorAll('#albumThumbs .album-thumb'));

        if (!carousel || !track) return;

        const slides = Array.from(track.children);
        const totalSlides = slides.length;
        if (totalSlides === 0) return;

        const formatPair = (idx) => `${String(idx + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;
        let currentIndex = 0;

        // Lightbox elements
        const lightbox = document.getElementById('lightbox');
        const lightboxImg = document.getElementById('lightboxImg');
        const lightboxCaption = document.getElementById('lightboxCaption');
        const lightboxCounter = document.getElementById('lightboxCounter');
        const lightboxClose = document.getElementById('lightboxClose');
        const lightboxPrev = document.getElementById('lightboxPrev');
        const lightboxNext = document.getElementById('lightboxNext');

        let lastTrigger = null;
        let lightboxCloseTimer = null;

        function isLightboxOpen() {
            return Boolean(lightbox && !lightbox.classList.contains('hidden'));
        }

        function syncLightboxContent() {
            if (!lightboxImg || !lightboxCaption) return;
            const activeSlide = slides[currentIndex];
            const imgEl = activeSlide ? activeSlide.querySelector('img') : null;
            const captionEl = activeSlide ? activeSlide.querySelector('figcaption') : null;
            if (!imgEl) return;

            lightboxImg.src = imgEl.currentSrc || imgEl.src;
            lightboxImg.alt = imgEl.alt;
            lightboxCaption.textContent = captionEl ? captionEl.textContent : '';
            if (lightboxCounter) {
                lightboxCounter.textContent = formatPair(currentIndex);
            }
        }

        function goToSlide(index) {
            currentIndex = (index + totalSlides) % totalSlides;
            track.style.transform = `translateX(-${currentIndex * 100}%)`;

            thumbs.forEach((thumb, idx) => {
                if (idx === currentIndex) {
                    thumb.setAttribute('aria-current', 'true');
                } else {
                    thumb.removeAttribute('aria-current');
                }
            });

            if (counterEl) {
                counterEl.textContent = formatPair(currentIndex);
            }

            if (isLightboxOpen()) {
                syncLightboxContent();
            }
        }

        if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
        if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

        thumbs.forEach((thumb) => {
            thumb.addEventListener('click', () => {
                const targetIdx = Number(thumb.dataset.slide);
                if (!Number.isNaN(targetIdx)) goToSlide(targetIdx);
            });
        });

        carousel.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                goToSlide(currentIndex - 1);
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                goToSlide(currentIndex + 1);
            }
        });

        // Helper de gesto swipe reutilizável para carrossel e lightbox
        function bindSwipe(element) {
            let startX = 0;
            let startY = 0;

            element.addEventListener(
                'touchstart',
                (event) => {
                    if (event.touches.length !== 1) return;
                    startX = event.touches[0].clientX;
                    startY = event.touches[0].clientY;
                },
                { passive: true }
            );

            element.addEventListener(
                'touchend',
                (event) => {
                    if (event.changedTouches.length !== 1) return;
                    const deltaX = event.changedTouches[0].clientX - startX;
                    const deltaY = event.changedTouches[0].clientY - startY;

                    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
                        goToSlide(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
                    }
                },
                { passive: true }
            );
        }

        bindSwipe(track);

        // Lightbox
        if (lightbox && lightboxImg && lightboxCaption) {
            bindSwipe(lightbox);

            function closeLightbox() {
                clearTimeout(lightboxCloseTimer);
                lightbox.classList.remove('is-open');
                document.body.style.overflow = '';
                lightboxCloseTimer = setTimeout(() => {
                    lightbox.classList.add('hidden');
                    lightboxImg.removeAttribute('src');
                    if (lastTrigger) {
                        lastTrigger.focus({ preventScroll: true });
                        lastTrigger = null;
                    }
                }, 280);
            }

            function openLightbox(triggerBtn) {
                clearTimeout(lightboxCloseTimer);
                lastTrigger = triggerBtn;
                syncLightboxContent();
                document.body.style.overflow = 'hidden';

                lightbox.classList.remove('hidden');
                requestAnimationFrame(() => {
                    lightbox.classList.add('is-open');
                    if (lightboxClose) lightboxClose.focus({ preventScroll: true });
                });
            }

            slides.forEach((slide, idx) => {
                const triggerBtn = slide.querySelector('.carousel-media-btn');
                if (!triggerBtn) return;

                triggerBtn.addEventListener('click', () => {
                    goToSlide(idx);
                    openLightbox(triggerBtn);
                });
            });

            if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
            if (lightboxPrev) lightboxPrev.addEventListener('click', () => goToSlide(currentIndex - 1));
            if (lightboxNext) lightboxNext.addEventListener('click', () => goToSlide(currentIndex + 1));

            lightbox.addEventListener('click', (event) => {
                if (event.target === lightbox) {
                    closeLightbox();
                }
            });

            document.addEventListener('keydown', (event) => {
                if (!isLightboxOpen()) return;
                if (event.key === 'Escape') {
                    closeLightbox();
                } else if (event.key === 'ArrowLeft') {
                    event.preventDefault();
                    goToSlide(currentIndex - 1);
                } else if (event.key === 'ArrowRight') {
                    event.preventDefault();
                    goToSlide(currentIndex + 1);
                }
            });
        }

        goToSlide(0);
    }

    /* --- 7. Bilhete Interativo (envelope que abre e fecha suavemente) --- */
    function initEnvelopeNote() {
        const envelopeCollapse = document.getElementById('envelopeCollapse');
        const showBtn = document.getElementById('showBtn');
        const hideBtn = document.getElementById('hideBtn');
        const messageContent = document.getElementById('messageContent');
        if (!showBtn || !hideBtn || !messageContent) return;

        hideBtn.tabIndex = -1;

        showBtn.addEventListener('click', () => {
            if (envelopeCollapse) {
                envelopeCollapse.classList.add('is-collapsed');
                envelopeCollapse.setAttribute('aria-hidden', 'true');
            }
            showBtn.tabIndex = -1;
            showBtn.setAttribute('aria-expanded', 'true');
            messageContent.classList.add('is-visible');
            messageContent.setAttribute('aria-hidden', 'false');
            hideBtn.tabIndex = 0;
            hideBtn.focus({ preventScroll: true });
        });

        hideBtn.addEventListener('click', () => {
            messageContent.classList.remove('is-visible');
            messageContent.setAttribute('aria-hidden', 'true');
            hideBtn.tabIndex = -1;
            showBtn.setAttribute('aria-expanded', 'false');
            if (envelopeCollapse) {
                envelopeCollapse.classList.remove('is-collapsed');
                envelopeCollapse.setAttribute('aria-hidden', 'false');
            }
            showBtn.tabIndex = 0;
            showBtn.focus({ preventScroll: true });
        });
    }

    /* --- 8. Revelação suave ao rolar a página (sem travar seções) --- */
    function initScrollReveal() {
        const elements = Array.from(document.querySelectorAll('.reveal'));
        if (elements.length === 0) return;

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            elements.forEach((el) => el.classList.add('is-visible'));
            return;
        }

        document.documentElement.classList.add('has-reveal');

        const revealIfInView = (el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.96) {
                el.classList.add('is-visible');
                return true;
            }
            return false;
        };

        const pending = new Set();

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        pending.delete(entry.target);
                        obs.unobserve(entry.target);
                    }
                });
            },
            { root: null, rootMargin: '0px 0px -16px 0px', threshold: 0.01 }
        );

        elements.forEach((el) => {
            if (!revealIfInView(el)) {
                pending.add(el);
                observer.observe(el);
            }
        });

        // Garantia extra ao rolar para nenhuma seção alta ficar presa oculta
        let scrollCheckPending = false;
        window.addEventListener(
            'scroll',
            () => {
                if (pending.size === 0 || scrollCheckPending) return;
                scrollCheckPending = true;
                requestAnimationFrame(() => {
                    pending.forEach((el) => {
                        if (revealIfInView(el)) {
                            pending.delete(el);
                            observer.unobserve(el);
                        }
                    });
                    scrollCheckPending = false;
                });
            },
            { passive: true }
        );
    }
})();
