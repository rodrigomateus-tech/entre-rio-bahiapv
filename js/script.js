(() => {
    'use strict';

    // Marco do início do namoro (15/09/2025) e data alvo do reencontro, no fuso de Brasília (-03:00).
    const NAMORO_START = new Date('2025-09-15T00:00:00-03:00');
    const TARGET_DATE = '2025-11-15T16:00:00-03:00';
    const SUBTITLE_TEXT = 'Não é nada ainda do que sinto por você!';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    function diffDesdeNamoro(agora = new Date()) {
        const diffMs = Math.max(0, agora.getTime() - NAMORO_START.getTime());
        const totalSegundos = Math.floor(diffMs / 1000);
        const dias = Math.floor(totalSegundos / 86400);
        const horas = Math.floor((totalSegundos % 86400) / 3600);
        const minutos = Math.floor((totalSegundos % 3600) / 60);
        const segundos = totalSegundos % 60;
        return { dias, horas, minutos, segundos };
    }

    function readStorage(key, fallback) {
        try {
            const val = window.localStorage.getItem(key);
            return val !== null ? val : fallback;
        } catch {
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch {
            // Ignora silenciosamente quando localStorage não está disponível
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        initThemeToggle();
        initNavigationAndProgress();
        initScrollScrubQuote();
        initTypewriter();
        initEasterEgg();
        initCountdown();
        initPlaylistPreviews();
        initAlbumAndLightbox();
        initHugSender();
        initReasonsDeck();
        initScratchCard();
        initEnvelopeNote();
        initScrollReveal();
        initTactilePointerEffects();
    });

    /* --- 0. Alternador de tema Claro / Noite --- */
    function initThemeToggle() {
        const toggleBtn = document.getElementById('themeToggle');
        const iconEl = toggleBtn ? toggleBtn.querySelector('.theme-toggle-icon') : null;

        function applyTheme(theme) {
            const isNight = theme === 'night';
            if (isNight) {
                document.documentElement.setAttribute('data-theme', 'night');
            } else {
                document.documentElement.removeAttribute('data-theme');
            }
            if (toggleBtn) {
                toggleBtn.setAttribute('aria-pressed', String(isNight));
                toggleBtn.setAttribute('aria-label', isNight ? 'Voltar para o modo claro' : 'Ativar modo noite');
            }
            if (iconEl) {
                iconEl.textContent = isNight ? '☀️' : '🌙';
            }
        }

        const saved = readStorage('erb_theme', 'day');
        applyTheme(saved);

        if (!toggleBtn) return;
        toggleBtn.addEventListener('click', () => {
            const nextTheme = document.documentElement.getAttribute('data-theme') === 'night' ? 'day' : 'night';
            applyTheme(nextTheme);
            writeStorage('erb_theme', nextTheme);
        });
    }

    /* --- 1. Navegação editorial, capítulo ativo, progresso e parallax da capa --- */
    function initNavigationAndProgress() {
        const progressBar = document.getElementById('readingProgressBar');
        const backToTopBtn = document.getElementById('backToTopBtn');
        const siteNav = document.getElementById('siteNav');
        const chapterIndicator = document.getElementById('navChapterIndicator');
        const hero = document.getElementById('capa');
        const heroBg = document.getElementById('heroBg');
        const heroContent = document.getElementById('heroContent');
        const navLinks = Array.from(document.querySelectorAll('.site-nav-links a'));
        const chapterSections = Array.from(document.querySelectorAll('section[data-chapter]'));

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

            // Parallax suave na capa ao iniciar a rolagem
            if (!prefersReducedMotion && hero && heroBg && heroContent) {
                const heroHeight = hero.offsetHeight || window.innerHeight;
                if (scrollTop <= heroHeight * 1.15) {
                    const ratio = Math.min(1, Math.max(0, scrollTop / heroHeight));
                    const bgShift = Math.round(scrollTop * 0.24);
                    const bgScale = (1.04 + ratio * 0.05).toFixed(3);
                    const contentShift = Math.round(scrollTop * -0.14);
                    const contentOpacity = Math.max(0, 1 - ratio * 1.35).toFixed(3);

                    heroBg.style.transform = `translate3d(0, ${bgShift}px, 0) scale(${bgScale})`;
                    heroContent.style.transform = `translate3d(0, ${contentShift}px, 0)`;
                    heroContent.style.opacity = contentOpacity;
                }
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

        // Atualiza capítulo ativo e link destacado na navegação
        if ('IntersectionObserver' in window) {
            const linkById = new Map();
            navLinks.forEach((link) => {
                const hash = link.getAttribute('href');
                if (hash && hash.startsWith('#')) {
                    linkById.set(hash.slice(1), link);
                }
            });

            const chapterObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        const sec = entry.target;
                        if (chapterIndicator && sec.dataset.chapter) {
                            chapterIndicator.textContent = sec.dataset.chapter;
                        }
                        if (linkById.has(sec.id)) {
                            navLinks.forEach((link) => link.classList.remove('is-active'));
                            linkById.get(sec.id).classList.add('is-active');
                        }
                    });
                },
                { rootMargin: '-35% 0px -50% 0px', threshold: 0.01 }
            );

            chapterSections.forEach((sec) => chapterObserver.observe(sec));
        }

        updateScrollUI();
    }

    /* --- 2. Iluminação progressiva das frases em A Razão conforme a rolagem --- */
    function initScrollScrubQuote() {
        const quote = document.getElementById('reasonQuote');
        if (!quote) return;

        const phrases = Array.from(quote.querySelectorAll('.scrub-phrase'));
        if (phrases.length === 0) return;

        if (prefersReducedMotion) {
            phrases.forEach((p) => p.classList.add('is-lit'));
            return;
        }

        let ticking = false;

        function updatePhrases() {
            const rect = quote.getBoundingClientRect();
            const vh = window.innerHeight || 800;
            // Progresso de 0 a 1 conforme o bloco cruza a zona confortável de leitura
            const progress = Math.min(1, Math.max(0, (vh * 0.86 - rect.top) / (vh * 0.48 + rect.height * 0.35)));

            phrases.forEach((phrase, idx) => {
                const stepThreshold = idx * 0.28 + 0.06;
                phrase.classList.toggle('is-lit', progress >= stepThreshold);
            });

            ticking = false;
        }

        window.addEventListener(
            'scroll',
            () => {
                if (!ticking) {
                    requestAnimationFrame(updatePhrases);
                    ticking = true;
                }
            },
            { passive: true }
        );

        updatePhrases();
    }

    /* --- 3. Efeito de digitação no subtítulo --- */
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
                setTimeout(typeNextChar, 70);
            } else {
                subtitle.classList.add('blinking-cursor');
            }
        }

        setTimeout(typeNextChar, 180);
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

    /* --- 5. Contadores: início do namoro (15/09/2025) e reencontro (TARGET_DATE) --- */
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

    /* --- 6. Prévia sob demanda das playlists do Spotify --- */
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

    /* --- 7. Álbum Editorial (arrasto real, painel lateral sincronizado e lightbox) --- */
    function initAlbumAndLightbox() {
        const carousel = document.getElementById('carousel');
        const track = document.getElementById('slider');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const counterEl = document.getElementById('carouselCounter');
        const bigNumberEl = document.getElementById('albumBigNumber');
        const progressFillEl = document.getElementById('albumProgressFill');
        const sideCaptionEl = document.getElementById('albumSideCaption');
        const likeBtn = document.getElementById('photoLikeBtn');
        const likeHeartEl = likeBtn ? likeBtn.querySelector('.photo-like-heart') : null;
        const likeLabelEl = document.getElementById('photoLikeLabel');
        const photoBurstEl = document.getElementById('photoBurst');
        const thumbs = Array.from(document.querySelectorAll('#albumThumbs .album-thumb'));

        if (!carousel || !track) return;

        const slides = Array.from(track.children);
        const totalSlides = slides.length;
        if (totalSlides === 0) return;

        let likedPhotos = new Set();
        try {
            const parsed = JSON.parse(readStorage('erb_liked_photos', '[]'));
            if (Array.isArray(parsed)) likedPhotos = new Set(parsed);
        } catch {
            likedPhotos = new Set();
        }

        function syncLikeButton() {
            if (!likeBtn) return;
            const liked = likedPhotos.has(currentIndex);
            likeBtn.setAttribute('aria-pressed', String(liked));
            likeBtn.setAttribute('aria-label', liked ? 'Remover foto dos favoritos' : 'Favoritar esta foto');
            if (likeHeartEl) likeHeartEl.textContent = liked ? '💙' : '🤍';
            if (likeLabelEl) likeLabelEl.textContent = liked ? 'Favoritada' : 'Favoritar';
        }

        function triggerPhotoBurst() {
            if (!photoBurstEl || prefersReducedMotion) return;
            photoBurstEl.classList.remove('is-popping');
            requestAnimationFrame(() => {
                photoBurstEl.classList.add('is-popping');
            });
        }

        if (likeBtn) {
            likeBtn.addEventListener('click', () => {
                if (likedPhotos.has(currentIndex)) {
                    likedPhotos.delete(currentIndex);
                } else {
                    likedPhotos.add(currentIndex);
                    triggerPhotoBurst();
                }
                writeStorage('erb_liked_photos', JSON.stringify(Array.from(likedPhotos)));
                syncLikeButton();
            });
        }

        const formatNum = (n) => String(n).padStart(2, '0');
        const formatPair = (idx) => `${formatNum(idx + 1)} / ${formatNum(totalSlides)}`;
        let currentIndex = 0;
        let captionSwapTimer = null;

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
        let lightboxSwitchTimer = null;

        function isLightboxOpen() {
            return Boolean(lightbox && !lightbox.classList.contains('hidden'));
        }

        function syncSideCaption(captionText, animate) {
            if (!sideCaptionEl) return;
            clearTimeout(captionSwapTimer);

            if (!animate || prefersReducedMotion) {
                sideCaptionEl.classList.remove('is-swapping');
                sideCaptionEl.textContent = captionText;
                return;
            }

            sideCaptionEl.classList.add('is-swapping');
            captionSwapTimer = setTimeout(() => {
                sideCaptionEl.textContent = captionText;
                requestAnimationFrame(() => {
                    sideCaptionEl.classList.remove('is-swapping');
                });
            }, 130);
        }

        function syncLightboxContent(animateSwitch = false) {
            if (!lightboxImg || !lightboxCaption) return;
            const activeSlide = slides[currentIndex];
            const imgEl = activeSlide ? activeSlide.querySelector('img') : null;
            const captionEl = activeSlide ? activeSlide.querySelector('figcaption') : null;
            if (!imgEl) return;

            const applyContent = () => {
                lightboxImg.src = imgEl.currentSrc || imgEl.src;
                lightboxImg.alt = imgEl.alt;
                lightboxCaption.textContent = captionEl ? captionEl.textContent : '';
                if (lightboxCounter) {
                    lightboxCounter.textContent = formatPair(currentIndex);
                }
            };

            clearTimeout(lightboxSwitchTimer);

            if (!animateSwitch || prefersReducedMotion) {
                lightboxImg.classList.remove('is-switching');
                applyContent();
                return;
            }

            lightboxImg.classList.add('is-switching');
            lightboxSwitchTimer = setTimeout(() => {
                applyContent();
                requestAnimationFrame(() => {
                    lightboxImg.classList.remove('is-switching');
                });
            }, 110);
        }

        function goToSlide(index, animateCaption = true) {
            const nextIdx = (index + totalSlides) % totalSlides;
            const changed = nextIdx !== currentIndex;
            currentIndex = nextIdx;
            track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;

            slides.forEach((slide, idx) => {
                slide.classList.toggle('is-active', idx === currentIndex);
            });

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

            if (bigNumberEl) {
                bigNumberEl.textContent = formatNum(currentIndex + 1);
            }

            if (progressFillEl) {
                progressFillEl.style.transform = `scaleX(${(currentIndex + 1) / totalSlides})`;
            }

            const activeCaptionEl = slides[currentIndex]?.querySelector('figcaption');
            if (activeCaptionEl) {
                syncSideCaption(activeCaptionEl.textContent, animateCaption && changed);
            }

            syncLikeButton();

            if (isLightboxOpen()) {
                syncLightboxContent(true);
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

        // Arrasto fluido em tempo real no carrossel (toque e mouse)
        const viewport = carousel.querySelector('.carousel-viewport');
        let suppressNextClick = false;

        if (viewport) {
            let isDragging = false;
            let startX = 0;
            let startY = 0;
            let dragDeltaX = 0;
            let isHorizontalDrag = null;

            const startDrag = (clientX, clientY) => {
                isDragging = true;
                startX = clientX;
                startY = clientY;
                dragDeltaX = 0;
                isHorizontalDrag = null;
            };

            const moveDrag = (clientX, clientY, event) => {
                if (!isDragging) return;
                const dx = clientX - startX;
                const dy = clientY - startY;

                if (isHorizontalDrag === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
                    isHorizontalDrag = Math.abs(dx) >= Math.abs(dy);
                }

                if (!isHorizontalDrag) return;
                if (event && event.cancelable) event.preventDefault();

                dragDeltaX = dx;
                track.classList.add('is-dragging');
                viewport.classList.add('is-dragging');

                const atStart = currentIndex === 0 && dx > 0;
                const atEnd = currentIndex === totalSlides - 1 && dx < 0;
                const visualDx = (atStart || atEnd) ? dx * 0.35 : dx;

                track.style.transform = `translate3d(calc(-${currentIndex * 100}% + ${visualDx}px), 0, 0)`;
            };

            const endDrag = () => {
                if (!isDragging) return;
                isDragging = false;
                track.classList.remove('is-dragging');
                viewport.classList.remove('is-dragging');

                if (isHorizontalDrag && Math.abs(dragDeltaX) > 10) {
                    suppressNextClick = true;
                    setTimeout(() => { suppressNextClick = false; }, 120);
                }

                const threshold = Math.min(72, viewport.offsetWidth * 0.16);
                if (isHorizontalDrag && Math.abs(dragDeltaX) > threshold) {
                    goToSlide(dragDeltaX < 0 ? currentIndex + 1 : currentIndex - 1);
                } else {
                    track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
                }
            };

            viewport.addEventListener('touchstart', (e) => {
                if (e.touches.length !== 1) return;
                startDrag(e.touches[0].clientX, e.touches[0].clientY);
            }, { passive: true });

            viewport.addEventListener('touchmove', (e) => {
                if (e.touches.length !== 1) return;
                moveDrag(e.touches[0].clientX, e.touches[0].clientY, e);
            }, { passive: false });

            viewport.addEventListener('touchend', endDrag, { passive: true });
            viewport.addEventListener('touchcancel', endDrag, { passive: true });

            viewport.addEventListener('mousedown', (e) => {
                if (e.button !== 0) return;
                startDrag(e.clientX, e.clientY);
            });

            window.addEventListener('mousemove', (e) => {
                if (!isDragging) return;
                moveDrag(e.clientX, e.clientY, e);
            });

            window.addEventListener('mouseup', endDrag);
        }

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

        if (lightbox && lightboxImg && lightboxCaption) {
            bindSwipe(lightbox);

            function closeLightbox() {
                clearTimeout(lightboxCloseTimer);
                clearTimeout(lightboxSwitchTimer);
                lightboxImg.classList.remove('is-switching');
                lightbox.classList.remove('is-open');
                document.body.style.overflow = '';
                lightboxCloseTimer = setTimeout(() => {
                    lightbox.classList.add('hidden');
                    lightboxImg.removeAttribute('src');
                    if (lastTrigger) {
                        lastTrigger.focus({ preventScroll: true });
                        lastTrigger = null;
                    }
                }, 240);
            }

            function openLightbox(triggerBtn) {
                clearTimeout(lightboxCloseTimer);
                clearTimeout(lightboxSwitchTimer);
                lastTrigger = triggerBtn;
                syncLightboxContent(false);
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
                    if (suppressNextClick) return;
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

        goToSlide(0, false);
    }

    /* --- 7.5. Enviar abraço da Bahia até o Rio (com memória no navegador) --- */
    function initHugSender() {
        const sendBtn = document.getElementById('sendHugBtn');
        const statusEl = document.getElementById('hugStatus');
        const travelerEl = document.getElementById('hugTraveler');
        const rjBadgeEl = document.getElementById('rjBadge');
        if (!sendBtn || !statusEl) return;

        const hugMessages = [
            'Abraço recebido no Rio 💙',
            'Chegou quentinho aqui no Rio 💙',
            'Esse deu até arrepio bom 💙',
            'Quero esse abraço pessoalmente logo 💙',
            'Direto da Bahia pro meu coração 💙'
        ];

        let hugCount = Math.max(0, parseInt(readStorage('erb_hugs', '0'), 10) || 0);
        let arriveTimer = null;
        let statusTimer = null;

        if (hugCount > 0) {
            const plural = hugCount === 1 ? 'abraço já chegou' : 'abraços já chegaram';
            statusEl.textContent = `${hugCount} ${plural} no Rio 💙`;
        }

        sendBtn.addEventListener('click', () => {
            hugCount++;
            writeStorage('erb_hugs', String(hugCount));

            const msg = hugMessages[(hugCount - 1) % hugMessages.length];
            const plural = hugCount === 1 ? '1 enviado' : `${hugCount} enviados`;

            clearTimeout(statusTimer);
            statusEl.classList.add('is-updating');
            statusTimer = setTimeout(() => {
                statusEl.textContent = `${msg} (${plural})`;
                statusEl.classList.remove('is-updating');
            }, prefersReducedMotion ? 0 : 120);

            if (!prefersReducedMotion && travelerEl) {
                travelerEl.classList.remove('is-flying');
                requestAnimationFrame(() => {
                    travelerEl.classList.add('is-flying');
                });
            }

            if (!prefersReducedMotion && rjBadgeEl) {
                clearTimeout(arriveTimer);
                arriveTimer = setTimeout(() => {
                    rjBadgeEl.classList.remove('is-hugged');
                    requestAnimationFrame(() => {
                        rjBadgeEl.classList.add('is-hugged');
                    });
                }, 700);
            }
        });
    }

    /* --- 7.6. Baralho interativo: Coisas que eu amo em você --- */
    function initReasonsDeck() {
        const cardBtn = document.getElementById('nextReasonBtn');
        const countEl = document.getElementById('reasonCardCount');
        const textEl = document.getElementById('reasonCardText');
        if (!cardBtn || !countEl || !textEl) return;

        const reasons = [
            'Do seu sorriso que muda o meu dia inteiro num segundo.',
            'Do jeito que você faz qualquer lugar parecer casa.',
            'Das nossas risadas até quando não tem motivo nenhum.',
            'Da paz que eu sinto só de ouvir a sua voz.',
            'Do seu abraço que eu queria guardar num potinho.',
            'Até dos seus ronquinhos quando você pega no sono 😂.',
            'De saber que, mesmo longe, a gente escolhe um ao outro todo dia.'
        ];

        let index = 0;
        let dealTimer = null;
        const total = String(reasons.length).padStart(2, '0');

        cardBtn.addEventListener('click', () => {
            clearTimeout(dealTimer);
            index = (index + 1) % reasons.length;

            const applyNext = () => {
                countEl.textContent = `${String(index + 1).padStart(2, '0')} / ${total}`;
                textEl.textContent = reasons[index];
            };

            if (prefersReducedMotion) {
                applyNext();
                return;
            }

            cardBtn.classList.add('is-dealing');
            dealTimer = setTimeout(() => {
                applyNext();
                requestAnimationFrame(() => {
                    cardBtn.classList.remove('is-dealing');
                });
            }, 180);
        });
    }

    /* --- 7.7. Raspadinha digital do vale-surpresa --- */
    function initScratchCard() {
        const canvas = document.getElementById('scratchCanvas');
        const box = document.getElementById('scratchCard');
        const actionBtn = document.getElementById('scratchActionBtn');
        const hintEl = document.getElementById('scratchHint');
        if (!canvas || !box || !actionBtn || !hintEl) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let isDrawing = false;
        let isRevealed = false;
        let lastPoint = null;
        let strokeSamples = 0;

        function paintCoating() {
            const rect = box.getBoundingClientRect();
            const width = Math.max(240, Math.round(rect.width));
            const height = Math.max(200, Math.round(rect.height));
            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            ctx.globalCompositeOperation = 'source-over';
            const grad = ctx.createLinearGradient(0, 0, width, height);
            grad.addColorStop(0, '#7ebde8');
            grad.addColorStop(0.5, '#4c8ec0');
            grad.addColorStop(1, '#2b6b99');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, width, height);

            // Pontinhos sutis de brilho na película
            ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
            for (let i = 0; i < 28; i++) {
                const x = ((i * 53) % width);
                const y = ((i * 37) % height);
                ctx.beginPath();
                ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
                ctx.fill();
            }

            // Texto central convidativo
            ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
            ctx.font = '600 18px "Playfair Display", Georgia, serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('Raspe aqui ✨', width / 2, height / 2 - 10);

            ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
            ctx.font = '500 12px "Inter", sans-serif';
            ctx.fillText('TEM UM VALE PRA VOCÊ', width / 2, height / 2 + 16);

            canvas.classList.remove('is-revealed');
            isRevealed = false;
            strokeSamples = 0;
            hintEl.textContent = 'Passe o dedo ou o mouse por cima';
            actionBtn.textContent = 'Revelar agora';
        }

        function revealPrize(celebrate = true) {
            if (isRevealed) return;
            isRevealed = true;
            isDrawing = false;
            canvas.classList.add('is-revealed');
            hintEl.textContent = 'Vale desbloqueado 💙';
            actionBtn.textContent = 'Raspar de novo';
            if (celebrate) {
                spawnHeartRain();
            }
        }

        function checkCoverage() {
            try {
                const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
                let cleared = 0;
                const totalPixels = data.length / 4;
                const step = 16;
                for (let i = 3; i < data.length; i += 4 * step) {
                    if (data[i] < 128) cleared++;
                }
                const ratio = cleared / (totalPixels / step);
                if (ratio >= 0.4) {
                    revealPrize(true);
                }
            } catch {
                // Fallback seguro caso o navegador bloqueie leitura do canvas
            }
        }

        function getPoint(clientX, clientY) {
            const rect = canvas.getBoundingClientRect();
            return { x: clientX - rect.left, y: clientY - rect.top };
        }

        function scratchAt(point) {
            if (isRevealed) return;
            ctx.globalCompositeOperation = 'destination-out';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 34;

            ctx.beginPath();
            if (lastPoint) {
                ctx.moveTo(lastPoint.x, lastPoint.y);
                ctx.lineTo(point.x, point.y);
                ctx.stroke();
            } else {
                ctx.arc(point.x, point.y, 17, 0, Math.PI * 2);
                ctx.fill();
            }

            lastPoint = point;
            strokeSamples++;
            if (strokeSamples % 10 === 0) {
                checkCoverage();
            }
        }

        canvas.addEventListener('pointerdown', (e) => {
            if (isRevealed) return;
            isDrawing = true;
            lastPoint = null;
            canvas.setPointerCapture(e.pointerId);
            scratchAt(getPoint(e.clientX, e.clientY));
        });

        canvas.addEventListener('pointermove', (e) => {
            if (!isDrawing || isRevealed) return;
            scratchAt(getPoint(e.clientX, e.clientY));
        });

        const endScratch = () => {
            if (!isDrawing) return;
            isDrawing = false;
            lastPoint = null;
            checkCoverage();
        };

        canvas.addEventListener('pointerup', endScratch);
        canvas.addEventListener('pointercancel', endScratch);

        actionBtn.addEventListener('click', () => {
            if (isRevealed) {
                paintCoating();
            } else {
                revealPrize(true);
            }
        });

        let resizeTimer = null;
        window.addEventListener('resize', () => {
            if (isRevealed) return;
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(paintCoating, 180);
        });

        paintCoating();
    }

    /* --- 8. Bilhete Interativo (envelope 3D em dois tempos) --- */
    function initEnvelopeNote() {
        const envelopeCollapse = document.getElementById('envelopeCollapse');
        const showBtn = document.getElementById('showBtn');
        const hideBtn = document.getElementById('hideBtn');
        const messageContent = document.getElementById('messageContent');
        if (!showBtn || !hideBtn || !messageContent) return;

        let openSequenceTimer = null;
        hideBtn.tabIndex = -1;

        function revealNoteCard() {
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
        }

        showBtn.addEventListener('click', () => {
            clearTimeout(openSequenceTimer);
            if (prefersReducedMotion) {
                revealNoteCard();
                return;
            }

            showBtn.classList.add('is-opening');
            openSequenceTimer = setTimeout(revealNoteCard, 210);
        });

        hideBtn.addEventListener('click', () => {
            clearTimeout(openSequenceTimer);
            messageContent.classList.remove('is-visible');
            messageContent.setAttribute('aria-hidden', 'true');
            hideBtn.tabIndex = -1;
            showBtn.setAttribute('aria-expanded', 'false');
            showBtn.classList.remove('is-opening');
            if (envelopeCollapse) {
                envelopeCollapse.classList.remove('is-collapsed');
                envelopeCollapse.setAttribute('aria-hidden', 'false');
            }
            showBtn.tabIndex = 0;
            showBtn.focus({ preventScroll: true });
        });
    }

    /* --- 9. Revelação orgânica por bloco visível --- */
    function initScrollReveal() {
        const sections = Array.from(document.querySelectorAll('.reveal'));
        const innerBlocks = Array.from(
            document.querySelectorAll(
                '#razao .reason-card, #contador .time-panel, #playlists .playlist-card, #galeria .album-stage-wrap, #galeria .album-aside, #albumThumbs, #mapa .connection-card, #brincadeiras .play-card, #mensagem .envelope-stage, #carta .letter-paper, #carta .letter-body > p, #carta .letter-footer'
            )
        );

        const applyStagger = (selector, stepMs) => {
            document.querySelectorAll(selector).forEach((item, idx) => {
                item.style.setProperty('--stagger-delay', `${idx * stepMs}ms`);
            });
        };

        applyStagger('#contador .time-panel', 120);
        applyStagger('#playlists .playlist-card', 140);
        applyStagger('#albumThumbs .album-thumb', 55);
        applyStagger('#brincadeiras .play-card', 140);

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            sections.forEach((el) => el.classList.add('is-visible'));
            innerBlocks.forEach((el) => el.classList.add('in-view'));
            return;
        }

        document.documentElement.classList.add('has-reveal');

        const pendingSections = new Set();
        const pendingBlocks = new Set();

        const sectionObserver = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        pendingSections.delete(entry.target);
                        obs.unobserve(entry.target);
                    }
                });
            },
            { root: null, rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
        );

        const blockObserver = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in-view');
                        pendingBlocks.delete(entry.target);
                        obs.unobserve(entry.target);
                    }
                });
            },
            { root: null, rootMargin: '0px 0px -10% 0px', threshold: 0.14 }
        );

        sections.forEach((sec) => {
            if (sec.getBoundingClientRect().top < window.innerHeight * 0.85) {
                sec.classList.add('is-visible');
            } else {
                pendingSections.add(sec);
                sectionObserver.observe(sec);
            }
        });

        innerBlocks.forEach((block) => {
            if (block.getBoundingClientRect().top < window.innerHeight * 0.85) {
                block.classList.add('in-view');
            } else {
                pendingBlocks.add(block);
                blockObserver.observe(block);
            }
        });

        let scrollCheckPending = false;
        window.addEventListener(
            'scroll',
            () => {
                if ((pendingSections.size === 0 && pendingBlocks.size === 0) || scrollCheckPending) return;
                scrollCheckPending = true;
                requestAnimationFrame(() => {
                    const triggerLine = window.innerHeight * 0.88;
                    pendingSections.forEach((sec) => {
                        if (sec.getBoundingClientRect().top < triggerLine) {
                            sec.classList.add('is-visible');
                            pendingSections.delete(sec);
                            sectionObserver.unobserve(sec);
                        }
                    });
                    pendingBlocks.forEach((block) => {
                        if (block.getBoundingClientRect().top < triggerLine) {
                            block.classList.add('in-view');
                            pendingBlocks.delete(block);
                            blockObserver.unobserve(block);
                        }
                    });
                    scrollCheckPending = false;
                });
            },
            { passive: true }
        );
    }

    /* --- 10. Microinterações táteis no desktop (botões magnéticos + tilt suave nas capas) --- */
    function initTactilePointerEffects() {
        if (prefersReducedMotion || !isFinePointer) return;

        // Atração magnética sutil nos botões principais
        document.querySelectorAll('[data-magnetic]').forEach((el) => {
            el.addEventListener('mousemove', (event) => {
                const rect = el.getBoundingClientRect();
                const relX = (event.clientX - rect.left) / rect.width - 0.5;
                const relY = (event.clientY - rect.top) / rect.height - 0.5;
                el.style.transform = `translate3d(${(relX * 8).toFixed(1)}px, ${(relY * 6 - 2).toFixed(1)}px, 0)`;
            });

            el.addEventListener('mouseleave', () => {
                el.style.transform = '';
            });
        });

        // Tilt 3D delicado nos cards de playlist (pausa quando a prévia Spotify está aberta)
        document.querySelectorAll('[data-tilt]').forEach((card) => {
            card.addEventListener('mousemove', (event) => {
                if (!card.classList.contains('in-view')) return;
                if (card.querySelector('.spotify-embed-collapse.is-open')) {
                    card.style.transform = '';
                    return;
                }
                const rect = card.getBoundingClientRect();
                const relX = (event.clientX - rect.left) / rect.width - 0.5;
                const relY = (event.clientY - rect.top) / rect.height - 0.5;
                const rotX = (-relY * 5).toFixed(2);
                const rotY = (relX * 5).toFixed(2);
                card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }
})();
