document.addEventListener('DOMContentLoaded', () => {
    // Mobile Navbar Menu Toggle
    const navbar = document.querySelector('.navbar');
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');

    if (navbar && navToggle && navLinks) {
        const navToggleIcon = navToggle.querySelector('i');

        const setMenuOpen = (isOpen) => {
            navbar.classList.toggle('menu-open', isOpen);
            navToggle.setAttribute('aria-expanded', String(isOpen));
            navToggle.setAttribute(
                'aria-label',
                isOpen ? 'Close navigation menu' : 'Toggle navigation menu'
            );
            if (navToggleIcon) {
                navToggleIcon.classList.toggle('fa-bars', !isOpen);
                navToggleIcon.classList.toggle('fa-times', isOpen);
            }
        };

        navToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            setMenuOpen(!navbar.classList.contains('menu-open'));
        });

        // Close menu when clicking a link inside the navbar
        navbar.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                setMenuOpen(false);
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (navbar.classList.contains('menu-open') && !navbar.contains(e.target)) {
                setMenuOpen(false);
            }
        });

        // Close menu on Escape (unless the lightbox is open)
        document.addEventListener('keydown', (e) => {
            if (
                e.key === 'Escape' &&
                !document.body.classList.contains('lightbox-open') &&
                navbar.classList.contains('menu-open')
            ) {
                setMenuOpen(false);
                navToggle.focus();
            }
        });

        // Reset menu state when resizing back to desktop
        window.addEventListener('resize', () => {
            if (window.innerWidth > 868 && navbar.classList.contains('menu-open')) {
                setMenuOpen(false);
            }
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {
    // FAQ Accordion Toggle Functionality
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');

        questionBtn.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            faqItems.forEach(otherItem => {
                otherItem.classList.remove('active');
            });

            if (!isActive) {
                item.classList.add('active');
            }
        });
    });

    // Scroll Reveal Animations using Intersection Observer
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.12
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });

    // Image Lightbox Viewer
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxStage = document.getElementById('lightbox-stage');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const lightboxVerify = document.getElementById('lightbox-verify');
    const zoomBtn = document.getElementById('lightbox-zoom');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');

    const zoomableImages = Array.from(
        document.querySelectorAll('.profile-photo, .travel-img-wrapper img')
    );

    if (lightbox && zoomableImages.length > 0) {
        let currentIndex = 0;
        let isZoomed = false;
        let lastFocusedEl = null;

        // Drag-to-pan state for desktop mouse when zoomed
        let isPointerDown = false;
        let didDrag = false;
        let startX = 0;
        let startY = 0;
        let scrollStartX = 0;
        let scrollStartY = 0;

        const setZoom = (zoomed) => {
            if (zoomed) {
                const baseWidth = lightboxImg.offsetWidth || 300;
                const naturalTarget = Math.min(lightboxImg.naturalWidth || 0, 1600);
                const targetWidth = Math.round(Math.max(baseWidth * 1.85, naturalTarget));

                isZoomed = true;
                lightbox.classList.add('is-zoomed');
                lightboxImg.style.width = `${targetWidth}px`;
                lightboxImg.style.cursor = 'zoom-out';
                zoomBtn.innerHTML = '<i class="fas fa-search-minus"></i>';
                zoomBtn.setAttribute('aria-label', 'Zoom out');

                requestAnimationFrame(() => {
                    lightboxStage.scrollLeft = (lightboxStage.scrollWidth - lightboxStage.clientWidth) / 2;
                    lightboxStage.scrollTop = (lightboxStage.scrollHeight - lightboxStage.clientHeight) / 2;
                });
            } else {
                isZoomed = false;
                lightbox.classList.remove('is-zoomed');
                lightboxImg.style.width = '';
                lightboxImg.style.cursor = '';
                lightboxStage.scrollLeft = 0;
                lightboxStage.scrollTop = 0;
                zoomBtn.innerHTML = '<i class="fas fa-search-plus"></i>';
                zoomBtn.setAttribute('aria-label', 'Zoom in');
            }
        };

        const showImage = (index) => {
            currentIndex = (index + zoomableImages.length) % zoomableImages.length;
            const sourceImg = zoomableImages[currentIndex];
            const verifyUrl = sourceImg.dataset.verifyUrl || sourceImg.getAttribute('href');

            setZoom(false);
            lightboxImg.src = sourceImg.currentSrc || sourceImg.src;
            lightboxImg.alt = sourceImg.alt.trim();
            lightboxCaption.textContent = sourceImg.alt.trim() || 'Image preview';
            lightboxCounter.textContent = `${currentIndex + 1} / ${zoomableImages.length}`;

            if (verifyUrl) {
                lightboxVerify.href = verifyUrl;
                lightboxVerify.hidden = false;
            } else {
                lightboxVerify.removeAttribute('href');
                lightboxVerify.hidden = true;
            }
        };

        const openLightbox = (index) => {
            lastFocusedEl = document.activeElement;
            showImage(index);
            lightbox.classList.add('open');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.classList.add('lightbox-open');
            closeBtn.focus();
        };

        const closeLightbox = () => {
            lightbox.classList.remove('open');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('lightbox-open');
            setZoom(false);

            if (lastFocusedEl) {
                lastFocusedEl.focus();
                lastFocusedEl = null;
            }
        };

        zoomableImages.forEach((img, index) => {
            const label = img.alt.trim() || 'image';
            img.setAttribute('tabindex', '0');
            img.setAttribute('role', 'button');
            img.setAttribute('aria-label', `Enlarge ${label}`);

            img.addEventListener('click', () => openLightbox(index));
            img.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openLightbox(index);
                }
            });
        });

        zoomBtn.addEventListener('click', () => setZoom(!isZoomed));
        closeBtn.addEventListener('click', closeLightbox);
        prevBtn.addEventListener('click', () => showImage(currentIndex - 1));
        nextBtn.addEventListener('click', () => showImage(currentIndex + 1));

        // Click empty backdrop to close
        lightboxStage.addEventListener('click', (e) => {
            if (e.target === lightboxStage) {
                closeLightbox();
            }
        });

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });

        // Click image to zoom; drag to pan when zoomed on desktop
        lightboxImg.addEventListener('pointerdown', (e) => {
            didDrag = false;
            if (e.pointerType !== 'mouse' || !isZoomed) return;
            isPointerDown = true;
            startX = e.clientX;
            startY = e.clientY;
            scrollStartX = lightboxStage.scrollLeft;
            scrollStartY = lightboxStage.scrollTop;
        });

        window.addEventListener('pointermove', (e) => {
            if (!isPointerDown || !isZoomed) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
                didDrag = true;
                lightboxImg.style.cursor = 'grabbing';
                lightboxStage.scrollLeft = scrollStartX - dx;
                lightboxStage.scrollTop = scrollStartY - dy;
            }
        });

        window.addEventListener('pointerup', () => {
            if (!isPointerDown) return;
            isPointerDown = false;
            if (isZoomed) {
                lightboxImg.style.cursor = 'zoom-out';
            }
        });

        lightboxImg.addEventListener('click', (e) => {
            e.stopPropagation();
            if (didDrag) {
                didDrag = false;
                return;
            }
            setZoom(!isZoomed);
        });

        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('open')) return;

            if (e.key === 'Escape') {
                closeLightbox();
            } else if (e.key === 'ArrowLeft') {
                showImage(currentIndex - 1);
            } else if (e.key === 'ArrowRight') {
                showImage(currentIndex + 1);
            }
        });
    }
});

// Simulates / tracks progress percentage smooth transition
const progressBar = document.getElementById('progress-bar');
const counter = document.getElementById('loading-counter');
const loadingScreen = document.getElementById('loading-screen');

if (progressBar && counter && loadingScreen) {
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 15) + 5;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
            }, 300);
        }
        progressBar.style.width = `${progress}%`;
        counter.textContent = `${progress}%`;
    }, 100);
}

// Hero Typewriter Text Animation
const typingEl = document.getElementById('typing-text');

if (typingEl) {
    const roles = [
        'a Developer',
        'a Designer',
        'an IT Student',
        'a Space Enthusiast',
        'a Sky Gazer',
        'a Cyclist',
        'an Adventurer',
        'a Gamer',
        'a Nature Lover'
    ];

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
        typingEl.textContent = roles[0];
    } else {
        let roleIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        const typeSpeed = 90;
        const deleteSpeed = 50;
        const pauseAfterType = 1600;
        const pauseBeforeNext = 350;

        const typeLoop = () => {
            const currentRole = roles[roleIndex];

            if (!isDeleting) {
                charIndex++;
                typingEl.textContent = currentRole.slice(0, charIndex);

                if (charIndex === currentRole.length) {
                    isDeleting = true;
                    setTimeout(typeLoop, pauseAfterType);
                    return;
                }
                setTimeout(typeLoop, typeSpeed);
            } else {
                charIndex--;
                typingEl.textContent = currentRole.slice(0, charIndex);

                if (charIndex === 0) {
                    isDeleting = false;
                    roleIndex = (roleIndex + 1) % roles.length;
                    setTimeout(typeLoop, pauseBeforeNext);
                    return;
                }
                setTimeout(typeLoop, deleteSpeed);
            }
        };

        typeLoop();
    }
}
