/**
 * Take America Back - Main JavaScript
 * ====================================
 * Modular JavaScript following best practices:
 * 1. IIFE to avoid global namespace pollution
 * 2. Clear separation of concerns
 * 3. Accessibility support
 * 4. Performance optimizations
 */

(function () {
    'use strict';

    /* ==========================================================================
       1. CONFIGURATION
       ========================================================================== */

    const CONFIG = {
        selectors: {
            navbar: '#navbar',
            mobileMenuBtn: '#mobile-menu-btn',
            mobileMenu: '#mobile-menu',
            mobileNavLinks: '.mobile-nav-link',
            signupForm: '#signup-form',
            revealElements: '.reveal'
        },
        observer: {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        },
        scrollThreshold: 50
    };

    /* ==========================================================================
       2. UTILITY FUNCTIONS
       ========================================================================== */

    /**
     * Safely query a single DOM element
     * @param {string} selector - CSS selector
     * @returns {Element|null}
     */
    function $(selector) {
        return document.querySelector(selector);
    }

    /**
     * Safely query multiple DOM elements
     * @param {string} selector - CSS selector
     * @returns {NodeList}
     */
    function $$(selector) {
        return document.querySelectorAll(selector);
    }

    /**
     * Check if user prefers reduced motion
     * @returns {boolean}
     */
    function prefersReducedMotion() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    /**
     * Debounce function for performance optimization
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @returns {Function}
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /* ==========================================================================
       3. FEATURE MODULES
       ========================================================================== */

    /**
     * Initialize Lucide Icons
     */
    function initIcons() {
        if (typeof lucide !== 'undefined' && lucide.createIcons) {
            lucide.createIcons();
        } else {
            console.warn('Lucide icons library not loaded');
        }
    }

    /**
     * Scroll Reveal Animation Module
     */
    const ScrollReveal = {
        observer: null,

        init() {
            const elements = $$(CONFIG.selectors.revealElements);

            if (prefersReducedMotion()) {
                // Immediately show all elements for users who prefer reduced motion
                elements.forEach(el => el.classList.add('active'));
                return;
            }

            this.observer = new IntersectionObserver(
                this.handleIntersection.bind(this),
                CONFIG.observer
            );

            elements.forEach(el => this.observer.observe(el));
        },

        handleIntersection(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Optional: stop observing after reveal
                    // this.observer.unobserve(entry.target);
                }
            });
        },

        destroy() {
            if (this.observer) {
                this.observer.disconnect();
            }
        }
    };

    /**
     * Navigation Scroll Effect Module
     */
    const NavScroll = {
        navbar: null,
        ticking: false,

        init() {
            this.navbar = $(CONFIG.selectors.navbar);
            if (!this.navbar) return;

            window.addEventListener('scroll', this.handleScroll.bind(this), { passive: true });
        },

        handleScroll() {
            if (this.ticking) return;

            window.requestAnimationFrame(() => {
                this.updateNavbar();
                this.ticking = false;
            });

            this.ticking = true;
        },

        updateNavbar() {
            if (window.scrollY > CONFIG.scrollThreshold) {
                this.navbar.classList.add('py-0');
            } else {
                this.navbar.classList.remove('py-0');
            }
        }
    };

    /**
     * Mobile Menu Module
     */
    const MobileMenu = {
        menuBtn: null,
        menu: null,
        navLinks: null,
        isOpen: false,

        init() {
            this.menuBtn = $(CONFIG.selectors.mobileMenuBtn);
            this.menu = $(CONFIG.selectors.mobileMenu);
            this.navLinks = $$(CONFIG.selectors.mobileNavLinks);

            if (!this.menuBtn || !this.menu) return;

            this.bindEvents();
        },

        bindEvents() {
            this.menuBtn.addEventListener('click', this.toggle.bind(this));

            // Close menu when clicking nav links
            this.navLinks.forEach(link => {
                link.addEventListener('click', this.close.bind(this));
            });

            // Close menu on Escape key
            document.addEventListener('keydown', this.handleKeydown.bind(this));

            // Close menu when clicking outside
            document.addEventListener('click', this.handleOutsideClick.bind(this));
        },

        toggle() {
            this.isOpen = !this.isOpen;
            this.menu.classList.toggle('hidden', !this.isOpen);
            this.menuBtn.setAttribute('aria-expanded', this.isOpen.toString());

            if (this.isOpen) {
                // Focus first menu item for accessibility
                const firstLink = this.menu.querySelector('a');
                if (firstLink) firstLink.focus();
            }
        },

        close() {
            this.isOpen = false;
            this.menu.classList.add('hidden');
            this.menuBtn.setAttribute('aria-expanded', 'false');
        },

        handleKeydown(event) {
            if (event.key === 'Escape' && this.isOpen) {
                this.close();
                this.menuBtn.focus();
            }
        },

        handleOutsideClick(event) {
            if (this.isOpen &&
                !this.menu.contains(event.target) &&
                !this.menuBtn.contains(event.target)) {
                this.close();
            }
        }
    };

    /**
     * Form Handler Module
     */
    const FormHandler = {
        form: null,

        init() {
            this.form = $(CONFIG.selectors.signupForm);
            if (!this.form) return;

            this.form.addEventListener('submit', this.handleSubmit.bind(this));
        },

        handleSubmit(event) {
            event.preventDefault();

            const formData = new FormData(this.form);
            const data = Object.fromEntries(formData.entries());

            // Validate form data
            if (!this.validate(data)) return;

            // Process submission
            this.submit(data);
        },

        validate(data) {
            const { name, email } = data;

            if (!name || name.trim().length < 2) {
                this.showError('Please enter a valid name');
                return false;
            }

            if (!email || !this.isValidEmail(email)) {
                this.showError('Please enter a valid email address');
                return false;
            }

            return true;
        },

        isValidEmail(email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(email);
        },

        submit(data) {
            // TODO: Replace with actual API call
            console.log('Form submitted:', data);

            // Show success message
            this.showSuccess('Thank you for joining the movement!');
            this.form.reset();
        },

        showError(message) {
            // TODO: Replace with better UI feedback
            alert(message);
        },

        showSuccess(message) {
            // TODO: Replace with better UI feedback
            alert(message);
        }
    };

    /* ==========================================================================
       4. INITIALIZATION
       ========================================================================== */

    /**
     * Initialize all modules when DOM is ready
     */
    function init() {
        initIcons();
        ScrollReveal.init();
        NavScroll.init();
        MobileMenu.init();
        FormHandler.init();

        console.log('Take America Back - Initialized successfully');
    }

    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    /* ==========================================================================
       5. PUBLIC API (if needed)
       ========================================================================== */

    // Expose modules for external access if needed
    window.TAB = {
        ScrollReveal,
        NavScroll,
        MobileMenu,
        FormHandler
    };

})();
