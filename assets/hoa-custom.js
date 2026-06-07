// ============================================
// HOUSE OF ABYRSA - Luxury E-Commerce Website
// JavaScript - Animations & Interactions
// ============================================

// -------- SCROLL EFFECT SELECTION --------
// Choose your preferred scroll effect:
// Option 1: 'fade-in-up' (Current - Classic fade up)
// Option 2: 'slide-in-sides' (Slide from sides alternating)
// Option 3: 'zoom-in' (Zoom in from small)
// Option 4: 'rotate-fade' (Rotate while fading)
// Option 5: 'cascade' (Staggered cascade effect)
// Option 6: 'bounce-in' (Bouncy entrance)
// Option 7: 'blur-focus' (Blur to sharp focus)

const SELECTED_SCROLL_EFFECT = 'blur-focus'; // ← CHANGE THIS TO TRY DIFFERENT EFFECTS

// -------- Smooth Scroll Trigger Animations --------
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            applyScrollEffect(entry.target, index);
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

const scrollEffectMap = {
    'fade-in-up': (element) => element.classList.add('fade-in-up'),
    'slide-in-sides': (element, index) => element.classList.add(index % 2 === 0 ? 'slide-in-left' : 'slide-in-right'),
    'zoom-in': (element) => element.classList.add('zoom-in'),
    'rotate-fade': (element) => element.classList.add('rotate-fade'),
    'cascade': (element, index) => {
        element.classList.add('cascade');
        element.style.animationDelay = (index * 0.1) + 's';
    },
    'bounce-in': (element) => element.classList.add('bounce-in'),
    'blur-focus': (element) => element.classList.add('blur-focus')
};

// Apply selected scroll effect
function applyScrollEffect(element, index) {
    const applyEffect = scrollEffectMap[SELECTED_SCROLL_EFFECT] || scrollEffectMap['fade-in-up'];
    applyEffect(element, index);
}

// Observe all sections for fade-in animation
document.addEventListener('DOMContentLoaded', () => {
    const sections = document.querySelectorAll(
        '.about, .collections, .philosophy, .contact, .product-card, .page-section, .collection-card, .project-card, .project-gallery-item, .stat-card, .timeline-item, .team-card, .contact-panel, .fade-in-on-scroll'
    );
    
    sections.forEach(section => {
        observer.observe(section);
    });
    setupCartUi();
    // Smooth scroll for navigation links
    setupSmoothScroll();
    
    // Interactive hover effects
    setupProductCardInteractions();
    
    // Logo rotation effect
    setupLogoAnimation();
    
    // Form submission
    setupContactForm();

    // 3D hero model
    initHero3D();

    // Mobile nav
    setupMobileNav();
});

// -------- Smooth Scroll Navigation --------
function setupSmoothScroll() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach((link) => link.addEventListener('click', onNavLinkClick));
}

function onNavLinkClick(event) {
    const link = event.currentTarget;
    const href = link.getAttribute('href') || '';
    if (!isAnchorLink(href)) return;
    event.preventDefault();
    scrollToAnchor(href);
}

function isAnchorLink(href) {
    return href.startsWith('#');
}

function scrollToAnchor(href) {
    const target = document.querySelector(href);
    if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function setupCartUi() {
    const cartIcon = Array.from(document.querySelectorAll('.nav-icon')).find((icon) => icon.querySelector('.cart-count'));

    if (cartIcon && cartIcon.tagName !== 'A') {
        cartIcon.style.cursor = 'pointer';
        cartIcon.setAttribute('role', 'link');
        cartIcon.tabIndex = 0;
        cartIcon.addEventListener('click', navigateToCart);
        cartIcon.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                navigateToCart();
            }
        });
    }

    if (!window.fetch) return;

    fetch('/cart.js', {
        headers: {
            Accept: 'application/json'
        }
    })
        .then((response) => response.ok ? response.json() : null)
        .then((cart) => {
            if (!cart || typeof cart.item_count !== 'number') return;
            updateCartCount(cart.item_count);
        })
        .catch(() => {
            // Leave the fallback count in place if cart lookup fails.
        });
}

function navigateToCart() {
    window.location.assign('/cart');
}

function updateCartCount(count) {
    document.querySelectorAll('.cart-count').forEach((node) => {
        node.textContent = String(count);
    });
}

// -------- Product Card Interactions --------
function setupProductCardInteractions() {
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(attachProductCardHandler);
}

function attachProductCardHandler(card) {
    const viewBtn = card.querySelector('.view-btn');
    if (!viewBtn || viewBtn.hasAttribute('href')) return;
    const { name, price } = getProductCardData(card);
    viewBtn.addEventListener('click', () => showProductModal(name, price));
}

function getProductCardData(card) {
    return {
        name: card.querySelector('.product-name')?.textContent || '',
        price: card.querySelector('.product-price')?.textContent || ''
    };
}

// -------- Product Modal --------
function showProductModal(productName, productPrice) {
    // Simple alert - can be replaced with a modal component
    alert(`${productName}\n\nPrice: ${productPrice}\n\nAdded to cart (demo)`);
    // In a real implementation, this would open a detailed product view
}

// -------- Animated Logo --------
function setupLogoAnimation() {
    const heroLogo = document.querySelector('.hero-logo');
    if (!heroLogo) return;
    attachLogoHover(heroLogo);
    ensureLogoAnimationStyle();
}

function attachLogoHover(heroLogo) {
    heroLogo.addEventListener('mouseenter', () => {
        heroLogo.style.animation = 'rotateLogoIn 0.6s ease-out';
    });
}

function ensureLogoAnimationStyle() {
    if (document.getElementById('logo-rotate-style')) return;
    const style = document.createElement('style');
    style.id = 'logo-rotate-style';
    style.textContent = `
        @keyframes rotateLogoIn {
            from {
                transform: rotateY(0deg) rotateX(0deg);
            }
            to {
                transform: rotateY(5deg) rotateX(-5deg);
            }
        }
    `;
    document.head.appendChild(style);
}

// -------- Contact Form Handling --------
function setupContactForm() {
    const form = document.querySelector('.contact-form');
    if (!form) return;
    if (form.dataset.shopifyContact === 'true') return;
    if ((form.getAttribute('action') || '').includes('/contact')) return;

    form.addEventListener('submit', (e) => handleContactSubmit(e, form));
}

function getContactFormData(form) {
    return {
        name: form.querySelector('input[type="text"]')?.value || '',
        email: form.querySelector('input[type="email"]')?.value || '',
        message: form.querySelector('textarea')?.value || ''
    };
}

function isContactFormValid(formData) {
    return Boolean(formData.name && formData.email && formData.message);
}

function getContactSubmitButton(form) {
    return form.querySelector('.submit-btn') || form.querySelector('.form-submit');
}

function setContactSubmitState(button, { text, disabled, opacity }) {
    button.textContent = text;
    button.disabled = disabled;
    button.style.opacity = opacity;
}

function handleContactSubmit(event, form) {
    event.preventDefault();
    const formData = getContactFormData(form);
    if (!isContactFormValid(formData)) return handleInvalidContactForm();
    const submitBtn = getContactSubmitButton(form);
    if (!submitBtn) return;
    processContactSubmission({ form, submitBtn, formData });
}

function handleInvalidContactForm() {
    alert('Please fill in all fields');
}

function processContactSubmission({ form, submitBtn, formData }) {
    const originalText = submitBtn.textContent;
    setContactSuccessState(submitBtn);
    form.reset();
    resetContactSubmitButton(submitBtn, originalText);
    // In a real app, send data to server
    console.log('Form submitted:', formData);
}

function setContactSuccessState(submitBtn) {
    setContactSubmitState(submitBtn, {
        text: 'Message Sent! ✓',
        disabled: true,
        opacity: '0.7'
    });
}

function resetContactSubmitButton(submitBtn, originalText) {
    setTimeout(() => {
        setContactSubmitState(submitBtn, {
            text: originalText,
            disabled: false,
            opacity: '1'
        });
    }, 3000);
}

// -------- Mobile Nav --------
function setupMobileNav() {
    const hamburger = document.querySelector('.hamburger');
    const nav = document.querySelector('header nav');

    if (!hamburger || !nav) return;

    hamburger.addEventListener('click', (e) => {
        e.preventDefault();
        nav.classList.toggle('mobile-active');
        hamburger.classList.toggle('active');
    });

    // Close menu when a link is clicked
    const navLinks = nav.querySelectorAll('a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('mobile-active');
            hamburger.classList.remove('active');
        });
    });
}

// -------- 3D Hero Model --------
function initHero3D() {
    if (!window.THREE) return;
    const heroContainer = getHeroContainer();
    if (!heroContainer) return;
    startHeroScene(heroContainer);
}

function getHeroContainer() {
    return document.getElementById('hero3d');
}

function getHeroDimensions(container) {
    return {
        width: container.clientWidth,
        height: container.clientHeight
    };
}

function createHeroRenderer(container, width, height) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.physicallyCorrectLights = true;
    container.appendChild(renderer.domElement);
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.addEventListener('pointerdown', () => {
        renderer.domElement.style.cursor = 'grabbing';
    });
    renderer.domElement.addEventListener('pointerup', () => {
        renderer.domElement.style.cursor = 'grab';
    });
    renderer.domElement.addEventListener('pointerleave', () => {
        renderer.domElement.style.cursor = 'grab';
    });
    return renderer;
}

function createHeroCamera(width, height) {
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 3;
    return camera;
}

function createHeroControls(camera, renderer) {
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = false;
    // Allow vertical rotation, but prevent extreme top-down/bottom-up views.
    controls.minPolarAngle = Math.PI * 0.35;
    controls.maxPolarAngle = Math.PI * 0.65;
    return controls;
}

function addHeroLights(scene) {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0xd9cbb8, 0.65);
    scene.add(hemisphereLight);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
    keyLight.position.set(4, 6, 3);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.35);
    fillLight.position.set(-4, 2, 4);
    scene.add(fillLight);
    const pointLight = new THREE.PointLight(0xffffff, 0.45);
    pointLight.position.set(2, 4, 4);
    scene.add(pointLight);
    return pointLight;
}

function fitCameraToObject(camera, object, controls, offset = 1.4) {
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxSize = Math.max(size.x, size.y, size.z);
    const fov = camera.fov * (Math.PI / 180);
    let distance = maxSize / (2 * Math.tan(fov / 2));
    distance *= offset;
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    camera.position.copy(center.clone().add(direction.multiplyScalar(-distance)));
    camera.near = distance / 100;
    camera.far = distance * 10;
    camera.updateProjectionMatrix();
    controls.target.copy(center);
    controls.maxDistance = distance * 4;
    controls.update();
}

function remapUv2ToUv(root) {
    root.traverse((child) => remapChildUv2(child));
}

function remapChildUv2(child) {
    if (!canRemapUv(child)) return;
    const uvCopy = copyUvAttribute(child.geometry.attributes.uv2);
    child.geometry.setAttribute('uv', uvCopy);
    markUvUpdated(child.geometry.attributes.uv);
}

function canRemapUv(child) {
    return Boolean(
        child.isMesh &&
        child.geometry &&
        child.geometry.attributes &&
        child.geometry.attributes.uv2
    );
}

function copyUvAttribute(uvAttribute) {
    return uvAttribute.clone ? uvAttribute.clone() : uvAttribute;
}

function markUvUpdated(uvAttribute) {
    if (uvAttribute) uvAttribute.needsUpdate = true;
}

function createDracoLoader() {
    if (!THREE.DRACOLoader) return null;
    const dracoLoader = new THREE.DRACOLoader();
    dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/draco/');
    return dracoLoader;
}

function loadHeroModel({ scene, camera, controls, container, onLoaded }) {
    const frame = getHeroFrame(container);
    const loader = new THREE.GLTFLoader();
    const dracoLoader = createDracoLoader();
    if (dracoLoader) loader.setDRACOLoader(dracoLoader);

    loader.load(
        (window.HOA_MODEL_URL || 'assets/Handbag3.glb'),
        (gltf) => {
            const model = gltf.scene;
            model.position.set(0, 0.05, 0);
            model.scale.setScalar(1.18);
            model.rotation.y = 0.45;
            remapUv2ToUv(model);
            scene.add(model);
            fitCameraToObject(camera, model, controls, 1.62);
            setHeroFrameState(frame, 'loaded');
            if (onLoaded) onLoaded();
        },
        undefined,
        () => {
            setHeroFrameState(frame, 'error');
            updateHeroLoadingText(frame, '3D model not found');
        }
    );
}

function getHeroFrame(container) {
    return container.closest('.hero-3d-frame');
}

function setHeroFrameState(frame, state) {
    if (!frame) return;
    frame.classList.remove('is-loading', 'is-loaded', 'is-error');
    frame.classList.add(`is-${state}`);
}

function updateHeroLoadingText(frame, message) {
    if (!frame) return;
    const text = frame.querySelector('.hero-3d-loading-text');
    if (text) text.textContent = message;
}

function startHeroScene(container) {
    if (!isHeroContainerReady(container)) {
        retryStartHeroScene(container);
        return;
    }

    const { scene, camera, renderer, controls, pointLight } = createHeroScene(container);
    attachHeroResizeHandler(container, camera, renderer);
    const animate = createHeroAnimator({ scene, camera, renderer, controls, pointLight });

    loadHeroModel({
        scene,
        camera,
        controls,
        container,
        onLoaded: animate
    });
}

function isHeroContainerReady(container) {
    const { width, height } = getHeroDimensions(container);
    return Boolean(width && height);
}

function retryStartHeroScene(container) {
    setTimeout(() => startHeroScene(container), 400);
}

function createHeroScene(container) {
    const { width, height } = getHeroDimensions(container);
    const scene = new THREE.Scene();
    scene.background = null;
    const camera = createHeroCamera(width, height);
    const renderer = createHeroRenderer(container, width, height);
    const controls = createHeroControls(camera, renderer);
    const pointLight = addHeroLights(scene);
    return { scene, camera, renderer, controls, pointLight };
}

function attachHeroResizeHandler(container, camera, renderer) {
    window.addEventListener('resize', () => {
        const size = getHeroDimensions(container);
        if (!size.width || !size.height) return;
        camera.aspect = size.width / size.height;
        camera.updateProjectionMatrix();
        renderer.setSize(size.width, size.height);
    });
}

function createHeroAnimator({ scene, camera, renderer, controls, pointLight }) {
    return function animate() {
        requestAnimationFrame(animate);
        controls.update();
        pointLight.position.copy(camera.position);
        renderer.render(scene, camera);
    };
}

// -------- Navbar Background on Scroll --------
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar') || document.querySelector('header');
    if (!navbar) return;

    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)';
    }
});

// -------- Lazy Loading for Product Images --------
function setupLazyLoading() {
    if (!canUseIntersectionObserver()) return;
    const images = getLazyImages();
    if (!images.length) return;
    observeLazyImages(images);
}

function canUseIntersectionObserver() {
    return 'IntersectionObserver' in window;
}

function getLazyImages() {
    return document.querySelectorAll('.product-image');
}

function observeLazyImages(images) {
    const imageObserver = createImageObserver();
    images.forEach((img) => imageObserver.observe(img));
}

function createImageObserver() {
    return new IntersectionObserver(onImageIntersect);
}

function onImageIntersect(entries, observer) {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        loadLazyImage(entry.target);
        observer.unobserve(entry.target);
    });
}

function loadLazyImage(img) {
    const src = img.dataset.src;
    if (src) img.src = src;
    img.classList.add('loaded');
}

// -------- Parallax Effect on Hero --------
function setupParallaxEffect() {
    const heroBackground = document.querySelector('.hero-background');
    const heroSection = document.querySelector('.hero');
    if (!heroBackground && !heroSection) return;

    window.addEventListener('scroll', () => {
        applyParallax({
            heroBackground,
            heroSection,
            scrollY: window.scrollY,
            viewportHeight: window.innerHeight
        });
    });
}

function applyParallax({ heroBackground, heroSection, scrollY, viewportHeight }) {
    if (heroBackground) {
        heroBackground.style.transform = `translateY(${scrollY * 0.5}px)`;
    }

    if (heroSection && scrollY < viewportHeight) {
        heroSection.style.backgroundPosition = `center ${scrollY * 0.5}px`;
    }
}

// -------- Initialize Parallax --------
document.addEventListener('DOMContentLoaded', () => {
    setupParallaxEffect();
    setupLazyLoading();
});

// -------- Cursor Tracking Effect (Optional - Premium Feel) --------
function setupCursorTracking() {
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(attachCursorTracking);
}

function attachCursorTracking(card) {
    card.addEventListener('mousemove', (event) => updateCursorTracking(card, event));
}

function updateCursorTracking(card, event) {
    const { x, y } = getRelativePosition(card, event);
    setCursorVariables(card, x, y);
}

function getRelativePosition(card, event) {
    const rect = card.getBoundingClientRect();
    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}

function setCursorVariables(card, x, y) {
    // Create a subtle light effect
    card.style.setProperty('--mouse-x', x + 'px');
    card.style.setProperty('--mouse-y', y + 'px');
}

// Call cursor tracking on load
document.addEventListener('DOMContentLoaded', setupCursorTracking);

// -------- Accessibility: Reduce Motion --------
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (prefersReducedMotion.matches) {
    document.documentElement.style.setProperty('--transition-fast', '0s');
    document.documentElement.style.setProperty('--transition-normal', '0s');
    document.documentElement.style.setProperty('--transition-slow', '0s');
}

// -------- Performance: Debounce Scroll Events --------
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

// -------- Auto Fade in Hero Content --------
const heroTitle = document.querySelector('.hero-title');
const heroTagline = document.querySelector('.hero-tagline');

if (heroTitle && heroTagline) {
    heroTitle.style.animation = 'fadeInUp 1s ease-out 0.2s both';
    heroTagline.style.animation = 'fadeInUp 1s ease-out 0.4s both';
}

// -------- Console Message (Easter Egg) --------
console.log('%c🦚 Welcome to House of Abyrsa 🦚', 'font-size: 24px; color: #2c3e50; font-weight: bold;');
console.log('%c"The Legacy You Carry"', 'font-size: 16px; color: #b8a889; font-style: italic;');
console.log('%cCrafted with intention. Designed with luxury.', 'font-size: 12px; color: #5d6d7b;');

