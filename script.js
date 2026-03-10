document.addEventListener('DOMContentLoaded', () => {
    // ---------------------------------------------------------
    // Mobile Menu Toggle
    // ---------------------------------------------------------
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const primaryNav = document.querySelector('.primary-nav');

    if (mobileMenuBtn && primaryNav) {
        mobileMenuBtn.addEventListener('click', () => {
            const isVisible = primaryNav.style.display === 'block';
            if (isVisible) {
                primaryNav.style.display = 'none';
                mobileMenuBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
            } else {
                primaryNav.style.display = 'block';
                primaryNav.style.position = 'absolute';
                primaryNav.style.top = '80px';
                primaryNav.style.left = '0';
                primaryNav.style.width = '100%';
                primaryNav.style.backgroundColor = 'rgba(255, 255, 255, 0.98)';
                primaryNav.style.padding = '20px';
                primaryNav.style.boxShadow = '0 10px 20px rgba(0,0,0,0.1)';
                
                const ul = primaryNav.querySelector('ul');
                ul.style.flexDirection = 'column';
                ul.style.gap = '16px';
                ul.style.alignItems = 'center';
                
                mobileMenuBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
            }
        });
    }

    // ---------------------------------------------------------
    // Sticky Header Scroll Effect
    // ---------------------------------------------------------
    const header = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // ---------------------------------------------------------
    // Intersection Observer for Animations
    // ---------------------------------------------------------
    const animatedElements = document.querySelectorAll('.fade-in-up, .fade-in-reveal, .reveal');
    
    // Fallback if IntersectionObserver is not supported
    if (!('IntersectionObserver' in window)) {
        animatedElements.forEach(el => {
            el.classList.add('visible');
            el.classList.add('active');
        });
        return;
    }

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const animationObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (entry.target.classList.contains('reveal')) {
                    entry.target.classList.add('active');
                } else {
                    entry.target.classList.add('visible');
                }
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(el => {
        animationObserver.observe(el);
    });
});
