// Initialize EmailJS - NEW METHOD
(function() {
    emailjs.init("oprs5AFEGce91v8NP");
})();

// Customization functions (for deepsite integration)
window.portfolioCustomizer = {
    setProfileImage: function(imageUrl) {
        const profileImage = document.getElementById('profileImage');
        if (profileImage) {
            profileImage.src = imageUrl;
        }
    },
    setName: function(name) {
        const nameElement = document.querySelector('h2');
        if (nameElement) {
            nameElement.textContent = name;
        }
    },
    setTitle: function(title) {
        const titleElement = document.querySelector('.text-theme-sub');
        if (titleElement) {
            titleElement.textContent = title;
        }
    },
    setSubtitle: function(subtitle) {
        const subtitleElement = document.querySelector('.text-theme-muted.text-lg');
        if (subtitleElement) {
            subtitleElement.textContent = subtitle;
        }
    },
    setPortfolioTitle: function(title) {
        const portfolioTitle = document.querySelector('h1');
        if (portfolioTitle) {
            portfolioTitle.textContent = title;
        }
    },
    addNavItem: function(text, href) {
        const nav = document.querySelector('nav');
        if (nav) {
            const link = document.createElement('a');
            link.href = href;
            link.textContent = text;
            link.className = 'nav-link text-theme-accent text-lg font-semibold';
            nav.appendChild(link);
        }
    },
    setThemeColor: function(color) {
        document.documentElement.style.setProperty('--theme-accent', color);
    }
};

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing...');

    // Scatter small braille-art mascots behind the hero
    const artField = document.getElementById('heroArtField');
    const artTemplate = document.getElementById('heroArtTemplate');
    if (artField && artTemplate) {
        // Draw braille art as SVG dots (only the raised dots), so it doesn't depend
        // on a braille font — macOS's font also draws the empty dot positions as rings.
        // trim = crop the viewBox to the dots (for art pasted with blank margins).
        const brailleToSvg = (text, trim = false) => {
            const lines = text.split('\n').filter(l => l.trim() !== '');
            // Braille bit → [column, row] within a 2×4 cell
            const dotPos = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [0, 3], [1, 3]];
            const cols = Math.max(...lines.map(l => [...l].length));
            let circles = '';
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            lines.forEach((line, row) => {
                [...line].forEach((ch, col) => {
                    const bits = ch.codePointAt(0) - 0x2800;
                    if (bits <= 0 || bits > 0xff) return;
                    dotPos.forEach(([dx, dy], b) => {
                        if (!(bits & (1 << b))) return;
                        const x = col * 2 + dx, y = row * 4 + dy;
                        circles += `<circle cx="${x + 0.5}" cy="${y + 0.5}" r="0.42"/>`;
                        minX = Math.min(minX, x); minY = Math.min(minY, y);
                        maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
                    });
                });
            });
            const box = trim ? `${minX} ${minY} ${maxX - minX + 1} ${maxY - minY + 1}` : `0 0 ${cols * 2} ${lines.length * 4}`;
            return `<svg viewBox="${box}" fill="currentColor" xmlns="http://www.w3.org/2000/svg">${circles}</svg>`;
        };
        const svgMarkup = brailleToSvg(artTemplate.content.textContent);
        // Single decorative drawings outside the hero: the wing by default, or data-art="<template id>"
        document.querySelectorAll('.section-art').forEach(el => {
            const tpl = el.dataset.art && document.getElementById(el.dataset.art);
            el.innerHTML = tpl ? brailleToSvg(tpl.content.textContent, true) : svgMarkup;
        });

        // [top %, left %, width px, rotation deg]
        // Desktop: scattered across the whole hero.
        const desktopSpots = [
            [8, 4, 168, -12], [20, 36, 120, 8], [5, 60, 144, 6], [28, 90, 156, -8],
            [46, 50, 108, -4], [62, 2, 132, 10], [80, 28, 180, -6], [86, 68, 120, 12],
            [56, 82, 144, -10], [40, 20, 96, 5], [70, 46, 132, -14], [14, 78, 108, 9]
        ];
        // Mobile (phone is centered): fixed wings beside the hero phone — 2 on the blue (left) side,
        // 3 on the pink (right) side. f = spot along the phone's height (0 top → 1 bottom),
        // gap = px from the phone (shrunk on narrow screens), width = px, rot = tilt in degrees.
        const mobileWings = [
            { side: 'left',  f: 0.14, gap: 34, width: 72, rot: -10 },
            { side: 'left',  f: 0.70, gap: 46, width: 62, rot: 12 },
            { side: 'right', f: 0.02, gap: 40, width: 74, rot: 10 },
            { side: 'right', f: 0.44, gap: 28, width: 60, rot: -12 },
            { side: 'right', f: 0.84, gap: 50, width: 68, rot: 8 },
        ];
        const heroPhone = document.querySelector('#home .hero-phone');
        const WING_RATIO = 20 / 44; // height / width of the braille art

        // Phone position inside the hero, ignoring CSS transforms (so the load animation doesn't skew it)
        const offsetWithin = (el, ancestor) => {
            let x = 0, y = 0;
            for (let n = el; n && n !== ancestor; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
            return { x, y, w: el.offsetWidth, h: el.offsetHeight };
        };

        const MOBILE_MAX = 767; // matches Tailwind's md breakpoint
        let artMode = null;
        const makeArt = (width, rot, i) => {
            const art = document.createElement('div');
            art.className = 'hero-art';
            art.innerHTML = svgMarkup;
            art.style.setProperty('--size', width + 'px');
            art.style.setProperty('--rot', rot + 'deg');
            art.style.setProperty('--dur', (6 + (i % 4) * 0.9).toFixed(1) + 's');   // fixed, but not in sync
            art.style.setProperty('--delay', (-i * 1.3).toFixed(1) + 's');
            artField.appendChild(art);
            return art;
        };
        const buildArt = () => {
            const mode = window.innerWidth <= MOBILE_MAX ? 'mobile' : 'desktop';
            if (mode !== artMode) {
                artMode = mode;
                artField.innerHTML = '';
                if (mode === 'desktop') {
                    desktopSpots.forEach(([top, left, width, rot], i) => {
                        const art = makeArt(width, rot, i);
                        art.style.top = top + '%';
                        art.style.left = left + '%';
                    });
                } else {
                    mobileWings.forEach((w, i) => { w.el = makeArt(w.width, w.rot, i); });
                }
            }
            if (mode === 'mobile' && heroPhone) {
                const hero = document.getElementById('home');
                const p = offsetWithin(heroPhone, hero);
                mobileWings.forEach(w => {
                    const h = w.width * WING_RATIO;
                    // space between phone and screen edge on this side; shrink the gap so the wing stays on screen
                    const room = w.side === 'left' ? p.x : hero.offsetWidth - (p.x + p.w);
                    const gap = Math.max(6, Math.min(w.gap, room - w.width - 4));
                    w.el.style.top = (p.y + w.f * (p.h - h)) + 'px';
                    w.el.style.left = (w.side === 'left' ? p.x - gap - w.width : p.x + p.w + gap) + 'px';
                });
            }
        };
        buildArt();

        // Hide any mascot that overlaps hero text/buttons/phone (re-checked on resize).
        // On mobile the wings are placed beside the phone on purpose, so the phone isn't a blocker there.
        const textBlockers = document.querySelectorAll('#home h1, #home .hero-sub, #home .tech-icon, #downloadCV, #home .social-btn');
        const PAD = 12; // extra margin, also covers the float animation
        const hideOverlapping = () => {
            const blockers = artMode === 'mobile' ? [...textBlockers] : [...textBlockers, ...document.querySelectorAll('.hero-phone')];
            const blockRects = blockers.map(el => el.getBoundingClientRect());
            artField.querySelectorAll('.hero-art').forEach(art => {
                const a = art.getBoundingClientRect();
                const overlaps = blockRects.some(b =>
                    a.left < b.right + PAD && a.right > b.left - PAD &&
                    a.top < b.bottom + PAD && a.bottom > b.top - PAD
                );
                art.style.visibility = overlaps ? 'hidden' : 'visible';
            });
        };
        const refreshArt = () => { buildArt(); hideOverlapping(); };
        hideOverlapping();
        window.addEventListener('load', refreshArt);   // after fonts/images settle
        setTimeout(refreshArt, 1300);                  // after the hero fade-in-up animations finish
        let resizeFrame;
        window.addEventListener('resize', () => {
            cancelAnimationFrame(resizeFrame);
            resizeFrame = requestAnimationFrame(refreshArt);
        });
    }

    // Download CV functionality
    const downloadCVBtn = document.getElementById('downloadCV');
    
    if (downloadCVBtn) {
        downloadCVBtn.addEventListener('click', function() {
            // Create a temporary link element
            const link = document.createElement('a');
            link.href = '/assets/yarl_mobileDev.pdf'; 
            link.download = 'Villanueva_CV.pdf';
            link.target = '_blank';
            
            // Append to body, click, and remove
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Optional: Show success message
            const originalText = downloadCVBtn.innerHTML;
            downloadCVBtn.innerHTML = `
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                <span>Downloaded!</span>
            `;
            
            setTimeout(() => {
                downloadCVBtn.innerHTML = originalText;
            }, 2000);
        });
    }
    
    // Mobile menu functionality
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const closeMenu = document.getElementById('closeMenu');
    
    if (mobileMenuBtn && mobileMenu && closeMenu) {
        // Open mobile menu
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.add('open');
            document.body.style.overflow = 'hidden';
        });
        
        // Close mobile menu
        closeMenu.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
            document.body.style.overflow = 'auto';
        });
        
        // Close mobile menu when clicking on a navigation link
        const mobileMenuLinks = mobileMenu.querySelectorAll('a');
        mobileMenuLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('open');
                document.body.style.overflow = 'auto';
            });
        });
        
        // Close mobile menu when clicking outside the menu content
        mobileMenu.addEventListener('click', (e) => {
            if (e.target === mobileMenu) {
                mobileMenu.classList.remove('open');
                document.body.style.overflow = 'auto';
            }
        });
        
        // Close mobile menu when pressing escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
                mobileMenu.classList.remove('open');
                document.body.style.overflow = 'auto';
            }
        });
    }

    // Tech icon hover effects
    document.querySelectorAll('.tech-icon').forEach(icon => {
        icon.addEventListener('mouseenter', () => {
            icon.style.transform = 'scale(1.1) rotate(5deg)';
        });

        icon.addEventListener('mouseleave', () => {
            icon.style.transform = 'scale(1) rotate(0deg)';
        });
    });

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Add scroll effect to header
    // (adds a shadow to the floating pill once the page is scrolled)
    const siteHeader = document.getElementById('siteHeader');
    if (siteHeader) {
        const updateHeader = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 50);
        window.addEventListener('scroll', updateHeader, { passive: true });
        updateHeader();
    }
    
       
        // Contact form handler - USING sendForm method
        const contactForm = document.querySelector('#contactForm');
        console.log('Contact form found:', contactForm);

        if (contactForm) {
            contactForm.addEventListener('submit', function(e) {
                e.preventDefault();
                console.log('Form submitted');
                
                // Get form data
                const formData = new FormData(contactForm);
                const templateParams = {
                    from_name: formData.get('name'),
                    from_email: formData.get('email'),
                    message: formData.get('message')
                };
                
                console.log('Sending data:', templateParams); // Debug log
                
                // Show loading state
                const submitButton = contactForm.querySelector('button[type="submit"]');
                const originalText = submitButton.textContent;
                submitButton.textContent = 'Sending...';
                submitButton.disabled = true;
                
                // Using send method with template parameters
                emailjs.send('service_k8ztpfa', 'template_vu31f5c', templateParams)
                    .then(function(response) {
                        console.log('SUCCESS!', response.status, response.text);
                        alert('Message sent successfully!');
                        contactForm.reset();
                    })
                    .catch(function(error) {
                        console.error('EmailJS error:', error);
                        alert('Failed to send message. Please try again.');
                    })
                    .finally(function() {
                        // Reset button state
                        submitButton.textContent = originalText;
                        submitButton.disabled = false;
                    });
            });
        }
        // REPLACED: New, more advanced scroll animation logic
    const sections = document.querySelectorAll('.fade-in-element');
    let activeSection = null;

    
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
        }
    });
}, {
    threshold: 0.1,  // Changed from 0.5 or 0.75 to 0.1 - triggers earlier
    rootMargin: '0px 0px -50px 0px'  // Triggers slightly before element is fully visible
});

// Observe all fade-in elements
const fadeElements = document.querySelectorAll('.fade-in-element');
fadeElements.forEach(el => observer.observe(el));


    // Observe all sections
    sections.forEach(section => observer.observe(section));

// ===== Screenshot viewer: tap a project phone → big coverflow carousel =====
// Screenshot lists are captured here, BEFORE the small carousels init (their loop mode reorders slides).
const lightbox = document.getElementById('lightbox');
const lightboxWrapper = lightbox ? lightbox.querySelector('.lightboxSwiper .swiper-wrapper') : null;
const lightboxTitle = document.getElementById('lightboxTitle');
let lightboxSwiper = null;
let lightboxOpener = null;

const openLightbox = (phone) => {
    const shots = JSON.parse(phone.dataset.shots);
    const small = phone.querySelector('.agrolensSwiper');
    const startIndex = small && small.swiper ? small.swiper.realIndex : 0;
    lightboxTitle.textContent = phone.dataset.project || '';
    lightboxWrapper.innerHTML = shots
        .map(s => `<div class="swiper-slide"><img src="${s.src}" alt="${s.alt}" draggable="false"></div>`)
        .join('');
    if (lightboxSwiper) lightboxSwiper.destroy(true, true);
    lightboxSwiper = new Swiper('.lightboxSwiper', {
        effect: 'coverflow',
        centeredSlides: true,
        slidesPerView: 'auto',
        grabCursor: true,
        initialSlide: startIndex,
        slideToClickedSlide: true,
        speed: 450,
        coverflowEffect: { rotate: 28, stretch: 0, depth: 180, modifier: 1, slideShadows: false },
        keyboard: { enabled: true },
        navigation: { nextEl: '.lightbox-next', prevEl: '.lightbox-prev' },
        pagination: { el: '.lightbox-pagination', clickable: true },
    });
    lightboxOpener = phone;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.getElementById('lightboxClose').focus();
};

const closeLightbox = () => {
    if (!lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = 'auto';
    if (lightboxOpener) lightboxOpener.focus();
};

if (lightbox) {
    document.querySelectorAll('#project .hero-phone').forEach(phone => {
        const imgs = phone.querySelectorAll('.swiper-slide img');
        phone.dataset.shots = JSON.stringify([...imgs].map(img => ({ src: img.getAttribute('src'), alt: img.alt || '' })));
        const card = phone.closest('article');
        const title = card ? card.querySelector('.card-title') : null;
        phone.dataset.project = title ? title.textContent.trim() : '';
        phone.classList.add('phone-zoom');
        phone.setAttribute('role', 'button');
        phone.setAttribute('tabindex', '0');
        phone.setAttribute('aria-label', `View ${phone.dataset.project} screenshots larger`);
        phone.addEventListener('click', () => openLightbox(phone));
        phone.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(phone); }
        });
    });

    document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
    // Tap on the dark backdrop (not on a screenshot or control) closes
    lightbox.addEventListener('click', (e) => {
        if (e.target.closest('.swiper-slide img, .lightbox-btn, .lightbox-pagination')) return;
        closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeLightbox();
    });
}

// Initialize Swiper for Agrolens
const agrolensSwiper = new Swiper('.agrolensSwiper', {
    slidesPerView: 1,
    spaceBetween: 0,
    loop: true,
    autoplay: {
        delay: 3000,
        disableOnInteraction: false,
    },
    pagination: {
        el: '.agrolensSwiper .swiper-pagination',
        clickable: true,
    },
});

// Initialize Swiper for Vehicall
const vehicallSwiper = new Swiper('.vehicallSwiper', {
    slidesPerView: 1,
    spaceBetween: 0,
    loop: true,
    autoplay: {
        delay: 3000,
        disableOnInteraction: false,
    },
    pagination: {
        el: '.vehicallSwiper .swiper-pagination',
        clickable: true,
    },
});
});
   