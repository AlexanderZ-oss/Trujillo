// galeria.js - Funcionalidades para galerías y contenido multimedia

class GalleryManager {
    constructor() {
        this.galleries = new Map();
        this.init();
    }

    init() {
        this.initImageGalleries();
        this.initLightbox();
        this.initLazyLoading();
        this.initImageZoom();
    }

    initImageGalleries() {
        document.querySelectorAll('[data-gallery]').forEach(galleryElement => {
            const galleryId = galleryElement.getAttribute('data-gallery');
            const images = Array.from(galleryElement.querySelectorAll('img')).map(img => ({
                src: img.src,
                alt: img.alt,
                title: img.getAttribute('data-title') || img.alt,
                description: img.getAttribute('data-description') || ''
            }));

            this.galleries.set(galleryId, images);
            this.setupGalleryNavigation(galleryElement, galleryId);
        });
    }

    setupGalleryNavigation(galleryElement, galleryId) {
        const images = this.galleries.get(galleryId);
        if (!images || images.length === 0) return;

        // Crear contenedor de navegación si no existe
        let navContainer = galleryElement.querySelector('.gallery-nav');
        if (!navContainer) {
            navContainer = document.createElement('div');
            navContainer.className = 'gallery-nav';
            galleryElement.appendChild(navContainer);
        }

        // Agregar botones de navegación
        const prevButton = document.createElement('button');
        prevButton.className = 'gallery-prev';
        prevButton.innerHTML = '<i class="fas fa-chevron-left"></i>';
        prevButton.addEventListener('click', () => this.navigateGallery(galleryId, -1));

        const nextButton = document.createElement('button');
        nextButton.className = 'gallery-next';
        nextButton.innerHTML = '<i class="fas fa-chevron-right"></i>';
        nextButton.addEventListener('click', () => this.navigateGallery(galleryId, 1));

        // Agregar indicadores
        const indicators = document.createElement('div');
        indicators.className = 'gallery-indicators';
        
        images.forEach((_, index) => {
            const indicator = document.createElement('button');
            indicator.className = 'gallery-indicator';
            indicator.setAttribute('data-index', index);
            indicator.addEventListener('click', () => this.showGalleryImage(galleryId, index));
            indicators.appendChild(indicator);
        });

        navContainer.appendChild(prevButton);
        navContainer.appendChild(indicators);
        navContainer.appendChild(nextButton);

        // Mostrar primera imagen
        this.showGalleryImage(galleryId, 0);
    }

    showGalleryImage(galleryId, index) {
        const galleryElement = document.querySelector(`[data-gallery="${galleryId}"]`);
        if (!galleryElement) return;

        const images = this.galleries.get(galleryId);
        if (!images || index < 0 || index >= images.length) return;

        const image = images[index];
        const mainImage = galleryElement.querySelector('.gallery-main-img') || 
                         galleryElement.querySelector('img:not(.gallery-nav img)');

        if (mainImage) {
            // Efecto de transición
            mainImage.style.opacity = '0';
            
            setTimeout(() => {
                mainImage.src = image.src;
                mainImage.alt = image.alt;
                mainImage.title = image.title;
                
                // Actualizar descripción si existe
                const caption = galleryElement.querySelector('.gallery-caption');
                if (caption) {
                    caption.textContent = image.description;
                }
                
                mainImage.style.opacity = '1';
            }, 300);
        }

        // Actualizar indicadores activos
        galleryElement.querySelectorAll('.gallery-indicator').forEach((indicator, i) => {
            indicator.classList.toggle('active', i === index);
        });

        // Guardar índice actual
        galleryElement.setAttribute('data-current-index', index);
    }

    navigateGallery(galleryId, direction) {
        const galleryElement = document.querySelector(`[data-gallery="${galleryId}"]`);
        if (!galleryElement) return;

        const currentIndex = parseInt(galleryElement.getAttribute('data-current-index') || 0);
        const images = this.galleries.get(galleryId);
        if (!images) return;

        let newIndex = currentIndex + direction;
        
        // Circular navigation
        if (newIndex < 0) newIndex = images.length - 1;
        if (newIndex >= images.length) newIndex = 0;

        this.showGalleryImage(galleryId, newIndex);
    }

    initLightbox() {
        document.addEventListener('click', (e) => {
            const img = e.target.closest('[data-lightbox]');
            if (img) {
                e.preventDefault();
                this.openLightbox(img);
            }
        });
    }

    openLightbox(imageElement) {
        const lightbox = document.createElement('div');
        lightbox.className = 'lightbox';
        lightbox.innerHTML = `
            <div class="lightbox-content">
                <button class="lightbox-close">&times;</button>
                <button class="lightbox-prev"><i class="fas fa-chevron-left"></i></button>
                <div class="lightbox-image-container">
                    <img src="${imageElement.src}" alt="${imageElement.alt}">
                    <div class="lightbox-caption">
                        <h3>${imageElement.getAttribute('data-title') || imageElement.alt}</h3>
                        <p>${imageElement.getAttribute('data-description') || ''}</p>
                    </div>
                </div>
                <button class="lightbox-next"><i class="fas fa-chevron-right"></i></button>
            </div>
        `;

        document.body.appendChild(lightbox);
        document.body.style.overflow = 'hidden';

        // Configurar eventos
        const closeBtn = lightbox.querySelector('.lightbox-close');
        const prevBtn = lightbox.querySelector('.lightbox-prev');
        const nextBtn = lightbox.querySelector('.lightbox-next');

        closeBtn.addEventListener('click', () => this.closeLightbox(lightbox));
        
        prevBtn.addEventListener('click', () => this.navigateLightbox(lightbox, -1));
        nextBtn.addEventListener('click', () => this.navigateLightbox(lightbox, 1));

        // Cerrar con ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeLightbox(lightbox);
            if (e.key === 'ArrowLeft') this.navigateLightbox(lightbox, -1);
            if (e.key === 'ArrowRight') this.navigateLightbox(lightbox, 1);
        });

        // Cerrar al hacer clic fuera
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) this.closeLightbox(lightbox);
        });
    }

    closeLightbox(lightbox) {
        lightbox.classList.add('closing');
        setTimeout(() => {
            lightbox.remove();
            document.body.style.overflow = '';
        }, 300);
    }

    navigateLightbox(lightbox, direction) {
        // Implementar navegación entre imágenes en el lightbox
        // Esto requeriría conocer todas las imágenes en el contexto actual
        console.log('Navegación en lightbox:', direction);
    }

    initLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.getAttribute('data-src');
                        img.classList.add('loaded');
                        observer.unobserve(img);
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        } else {
            // Fallback para navegadores antiguos
            document.querySelectorAll('img[data-src]').forEach(img => {
                img.src = img.getAttribute('data-src');
            });
        }
    }

    initImageZoom() {
        document.querySelectorAll('.zoomable-image').forEach(img => {
            img.addEventListener('mouseenter', () => {
                img.style.transform = 'scale(1.05)';
            });
            
            img.addEventListener('mouseleave', () => {
                img.style.transform = 'scale(1)';
            });
        });
    }

    // Método para agregar imágenes dinámicamente a una galería
    addToGallery(galleryId, imageData) {
        const gallery = this.galleries.get(galleryId);
        if (gallery) {
            gallery.push(imageData);
            this.updateGalleryUI(galleryId);
        }
    }

    updateGalleryUI(galleryId) {
        const galleryElement = document.querySelector(`[data-gallery="${galleryId}"]`);
        if (galleryElement) {
            // Reconstruir navegación
            const navContainer = galleryElement.querySelector('.gallery-nav');
            if (navContainer) navContainer.remove();
            
            this.setupGalleryNavigation(galleryElement, galleryId);
        }
    }
}

// Inicializar GalleryManager
const galleryManager = new GalleryManager();
window.galleryManager = galleryManager;

// Estilos para galerías
const galleryStyles = document.createElement('style');
galleryStyles.textContent = `
    [data-gallery] {
        position: relative;
        overflow: hidden;
        border-radius: var(--border-radius);
    }
    
    .gallery-nav {
        position: absolute;
        bottom: 20px;
        left: 0;
        right: 0;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 10px;
        z-index: 10;
    }
    
    .gallery-prev,
    .gallery-next,
    .gallery-indicator {
        background: rgba(255, 255, 255, 0.8);
        border: none;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 1rem;
        color: #333;
    }
    
    .gallery-prev:hover,
    .gallery-next:hover {
        background: white;
        transform: scale(1.1);
    }
    
    .gallery-indicator {
        width: 12px;
        height: 12px;
        background: rgba(255, 255, 255, 0.5);
    }
    
    .gallery-indicator.active {
        background: white;
        transform: scale(1.2);
    }
    
    .gallery-caption {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
        color: white;
        padding: 2rem 1rem 1rem;
        text-align: center;
        font-size: 0.9rem;
    }
    
    .gallery-main-img {
        transition: opacity 0.3s ease;
        width: 100%;
        height: auto;
        display: block;
    }
    
    /* Lightbox Styles */
    .lightbox {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.95);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: lightboxFadeIn 0.3s ease;
    }
    
    .lightbox.closing {
        animation: lightboxFadeOut 0.3s ease;
    }
    
    @keyframes lightboxFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    @keyframes lightboxFadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    
    .lightbox-content {
        position: relative;
        max-width: 90%;
        max-height: 90%;
        display: flex;
        align-items: center;
        gap: 20px;
    }
    
    .lightbox-close {
        position: absolute;
        top: -50px;
        right: 0;
        background: none;
        border: none;
        color: white;
        font-size: 2.5rem;
        cursor: pointer;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .lightbox-prev,
    .lightbox-next {
        background: rgba(255, 255, 255, 0.1);
        border: none;
        color: white;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 1.5rem;
        transition: background 0.3s ease;
    }
    
    .lightbox-prev:hover,
    .lightbox-next:hover {
        background: rgba(255, 255, 255, 0.2);
    }
    
    .lightbox-image-container {
        max-width: 80vw;
        max-height: 80vh;
        position: relative;
    }
    
    .lightbox-image-container img {
        max-width: 100%;
        max-height: 70vh;
        display: block;
        border-radius: 8px;
    }
    
    .lightbox-caption {
        color: white;
        text-align: center;
        margin-top: 1rem;
    }
    
    .lightbox-caption h3 {
        margin: 0 0 0.5rem 0;
        font-size: 1.5rem;
    }
    
    .lightbox-caption p {
        margin: 0;
        opacity: 0.8;
        font-size: 1rem;
    }
    
    /* Lazy Loading */
    img[data-src] {
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    img[data-src].loaded {
        opacity: 1;
    }
    
    /* Image Zoom */
    .zoomable-image {
        transition: transform 0.5s ease;
        cursor: zoom-in;
    }
    
    @media (max-width: 768px) {
        .lightbox-content {
            flex-direction: column;
            gap: 10px;
        }
        
        .lightbox-prev,
        .lightbox-next {
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
        }
        
        .lightbox-prev {
            left: 10px;
        }
        
        .lightbox-next {
            right: 10px;
        }
        
        .lightbox-close {
            top: 10px;
            right: 10px;
        }
    }
`;
document.head.appendChild(galleryStyles);