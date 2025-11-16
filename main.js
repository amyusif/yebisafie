// Hotel Website Main JavaScript
// Handles all interactive functionality, booking system, and animations

class HotelWebsite {
    constructor() {
        this.bookingData = {
            checkIn: null,
            checkOut: null,
            guests: 2,
            roomType: 'standard',
            totalPrice: 0
        };
        
        this.roomData = {
            standard: { price: 189, name: 'Standard Room', size: '25-30 m²' },
            deluxe: { price: 289, name: 'Deluxe Room', size: '35-45 m²' },
            suite: { price: 459, name: 'Executive Suite', size: '60-80 m²' },
            presidential: { price: 899, name: 'Presidential Suite', size: '120+ m²' }
        };
        
        this.init();
    }
    
    init() {
        this.initAnimations();
        this.initBookingSystem();
        this.initNavigation();
        this.initScrollEffects();
        this.initInteractiveElements();
    }
    
    // Initialize animations and visual effects
    initAnimations() {
        // Typewriter effect for hero text
        if (document.querySelector('.hero-title')) {
            const typed = new Typed('.hero-title', {
                strings: ['Experience Luxury Redefined', 'Your Perfect Stay Awaits', 'Where Elegance Meets Comfort'],
                typeSpeed: 60,
                backSpeed: 30,
                backDelay: 2000,
                loop: true,
                showCursor: true,
                cursorChar: '|'
            });
        }
        
        // Smooth scroll animations
        anime({
            targets: '.fade-in-up',
            translateY: [30, 0],
            opacity: [0, 1],
            duration: 800,
            delay: anime.stagger(100),
            easing: 'easeOutQuart'
        });
        
        // Hero image carousel
        this.initHeroCarousel();
    }
    
    // Hero background image carousel
    initHeroCarousel() {
        const heroImages = [
            'resources/hero-hotel.jpg',
            'resources/lobby.jpg'
        ];
        
        let currentImage = 0;
        const heroSection = document.querySelector('.hero-section');
        
        if (heroSection) {
            setInterval(() => {
                currentImage = (currentImage + 1) % heroImages.length;
                
                anime({
                    targets: heroSection,
                    opacity: [1, 0.7, 1],
                    duration: 2000,
                    easing: 'easeInOutQuad',
                    complete: () => {
                        heroSection.style.backgroundImage = `url('${heroImages[currentImage]}')`;
                    }
                });
            }, 5000);
        }
    }
    
    // Initialize booking system functionality
    initBookingSystem() {
        // Date picker initialization
        this.initDatePickers();
        
        // Guest counter
        this.initGuestCounter();
        
        // Room type selector
        this.initRoomSelector();
        
        // Booking form validation
        this.initBookingValidation();
        
        // Price calculator
        this.initPriceCalculator();
    }
    
    // Date picker functionality
    initDatePickers() {
        const checkInInput = document.getElementById('checkin');
        const checkOutInput = document.getElementById('checkout');
        
        if (checkInInput && checkOutInput) {
            // Set minimum date to today
            const today = new Date().toISOString().split('T')[0];
            checkInInput.min = today;
            checkOutInput.min = today;
            
            checkInInput.addEventListener('change', (e) => {
                this.bookingData.checkIn = e.target.value;
                // Set minimum checkout date to day after checkin
                const checkInDate = new Date(e.target.value);
                checkInDate.setDate(checkInDate.getDate() + 1);
                checkOutInput.min = checkInDate.toISOString().split('T')[0];
                this.updateBookingSummary();
            });
            
            checkOutInput.addEventListener('change', (e) => {
                this.bookingData.checkOut = e.target.value;
                this.updateBookingSummary();
            });
        }
    }
    
    // Guest counter functionality
    initGuestCounter() {
        const guestCounter = document.querySelector('.guest-counter');
        const guestCount = document.getElementById('guest-count');
        const decreaseBtn = document.querySelector('.decrease-guests');
        const increaseBtn = document.querySelector('.increase-guests');
        
        if (guestCounter && guestCount) {
            decreaseBtn?.addEventListener('click', () => {
                if (this.bookingData.guests > 1) {
                    this.bookingData.guests--;
                    guestCount.textContent = this.bookingData.guests;
                    this.updateBookingSummary();
                }
            });
            
            increaseBtn?.addEventListener('click', () => {
                if (this.bookingData.guests < 6) {
                    this.bookingData.guests++;
                    guestCount.textContent = this.bookingData.guests;
                    this.updateBookingSummary();
                }
            });
        }
    }
    
    // Room type selector
    initRoomSelector() {
        const roomSelectors = document.querySelectorAll('.room-selector');
        
        roomSelectors.forEach(selector => {
            selector.addEventListener('change', (e) => {
                this.bookingData.roomType = e.target.value;
                this.updateBookingSummary();
                this.updateRoomDisplay();
            });
        });
    }
    
    // Update booking summary and pricing
    updateBookingSummary() {
        const summaryElement = document.querySelector('.booking-summary');
        if (!summaryElement) return;
        
        const { checkIn, checkOut, guests, roomType } = this.bookingData;
        const room = this.roomData[roomType];
        
        if (checkIn && checkOut) {
            const nights = this.calculateNights(checkIn, checkOut);
            const subtotal = nights * room.price;
            const taxes = subtotal * 0.15;
            const total = subtotal + taxes;
            
            this.bookingData.totalPrice = total;
            
            summaryElement.innerHTML = `
                <div class="booking-details">
                    <h3>Booking Summary</h3>
                    <div class="detail-row">
                        <span>Room Type:</span>
                        <span>${room.name}</span>
                    </div>
                    <div class="detail-row">
                        <span>Guests:</span>
                        <span>${guests} ${guests === 1 ? 'Guest' : 'Guests'}</span>
                    </div>
                    <div class="detail-row">
                        <span>Nights:</span>
                        <span>${nights} ${nights === 1 ? 'Night' : 'Nights'}</span>
                    </div>
                    <div class="detail-row">
                        <span>Room Rate:</span>
                        <span>₵${room.price}/night</span>
                    </div>
                    <div class="detail-row tax-row">
                        <span>Taxes & Fees:</span>
                        <span>₵${taxes.toFixed(2)}</span>
                    </div>
                    <div class="detail-row total-row">
                        <span>Total:</span>
                        <span>₵${total.toFixed(2)}</span>
                    </div>
                </div>
            `;
        }
    }
    
    // Calculate number of nights between dates
    calculateNights(checkIn, checkOut) {
        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const diffTime = Math.abs(end - start);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    
    // Initialize navigation functionality
    initNavigation() {
        // Mobile menu toggle
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        const mobileMenu = document.querySelector('.mobile-menu');
        
        mobileMenuBtn?.addEventListener('click', () => {
            mobileMenu?.classList.toggle('active');
            mobileMenuBtn.classList.toggle('active');
        });
        
        // Smooth scroll for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
        
        // Active navigation highlighting
        this.updateActiveNavigation();
    }
    
    // Update active navigation based on current page
    updateActiveNavigation() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPage || (currentPage === '' && href === 'index.html')) {
                link.classList.add('active');
            }
        });
    }
    
    // Initialize scroll effects
    initScrollEffects() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);
        
        // Observe elements for scroll animations
        document.querySelectorAll('.scroll-animate').forEach(el => {
            observer.observe(el);
        });
    }
    
    // Initialize interactive elements
    initInteractiveElements() {
        // Room cards hover effects
        this.initRoomCards();
        
        // Testimonial carousel
        this.initTestimonialCarousel();
        
        // Image galleries
        this.initImageGalleries();
        
        // Form enhancements
        this.initFormEnhancements();
    }
    
    // Room cards interactive effects
    initRoomCards() {
        const roomCards = document.querySelectorAll('.room-card');
        
        roomCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                anime({
                    targets: card,
                    scale: 1.02,
                    rotateY: 5,
                    duration: 300,
                    easing: 'easeOutQuart'
                });
            });
            
            card.addEventListener('mouseleave', () => {
                anime({
                    targets: card,
                    scale: 1,
                    rotateY: 0,
                    duration: 300,
                    easing: 'easeOutQuart'
                });
            });
        });
    }
    
    // Testimonial carousel
    initTestimonialCarousel() {
        const testimonials = document.querySelectorAll('.testimonial');
        let currentTestimonial = 0;
        
        if (testimonials.length > 0) {
            const showTestimonial = (index) => {
                testimonials.forEach((testimonial, i) => {
                    testimonial.style.display = i === index ? 'block' : 'none';
                });
            };
            
            showTestimonial(0);
            
            setInterval(() => {
                currentTestimonial = (currentTestimonial + 1) % testimonials.length;
                
                anime({
                    targets: testimonials[currentTestimonial],
                    opacity: [0, 1],
                    translateY: [20, 0],
                    duration: 500,
                    easing: 'easeOutQuart',
                    before: () => {
                        showTestimonial(currentTestimonial);
                    }
                });
            }, 4000);
        }
    }
    
    // Initialize image galleries
    initImageGalleries() {
        const galleries = document.querySelectorAll('.image-gallery');
        
        galleries.forEach(gallery => {
            const images = gallery.querySelectorAll('img');
            let currentImage = 0;
            
            setInterval(() => {
                if (images.length > 1) {
                    anime({
                        targets: images[currentImage],
                        opacity: [1, 0],
                        duration: 500,
                        complete: () => {
                            images[currentImage].style.display = 'none';
                            currentImage = (currentImage + 1) % images.length;
                            images[currentImage].style.display = 'block';
                            
                            anime({
                                targets: images[currentImage],
                                opacity: [0, 1],
                                duration: 500
                            });
                        }
                    });
                }
            }, 3000);
        });
    }
    
    // Form enhancements
    initFormEnhancements() {
        // Floating labels
        const formInputs = document.querySelectorAll('.form-input');
        
        formInputs.forEach(input => {
            input.addEventListener('focus', () => {
                input.parentElement.classList.add('focused');
            });
            
            input.addEventListener('blur', () => {
                if (!input.value) {
                    input.parentElement.classList.remove('focused');
                }
            });
        });
        
        // Form validation
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                if (!this.validateForm(form)) {
                    e.preventDefault();
                }
            });
        });
    }
    
    // Form validation
    validateForm(form) {
        const requiredInputs = form.querySelectorAll('[required]');
        let isValid = true;
        
        requiredInputs.forEach(input => {
            if (!input.value.trim()) {
                this.showFieldError(input, 'This field is required');
                isValid = false;
            } else {
                this.clearFieldError(input);
            }
        });
        
        return isValid;
    }
    
    // Show field error
    showFieldError(input, message) {
        const errorElement = input.parentElement.querySelector('.error-message');
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
        input.classList.add('error');
    }
    
    // Clear field error
    clearFieldError(input) {
        const errorElement = input.parentElement.querySelector('.error-message');
        if (errorElement) {
            errorElement.style.display = 'none';
        }
        input.classList.remove('error');
    }
    
    // Initialize booking validation
    initBookingValidation() {
        const bookingForm = document.getElementById('booking-form');
        if (bookingForm) {
            bookingForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.processBooking();
            });
        }
    }
    
    // Process booking submission
    processBooking() {
        const { checkIn, checkOut, guests, roomType, totalPrice } = this.bookingData;
        
        if (!checkIn || !checkOut || !roomType) {
            this.showNotification('Please complete all booking details', 'error');
            return;
        }
        
        // Simulate booking process
        this.showNotification('Processing your reservation...', 'info');
        
        setTimeout(() => {
            const bookingReference = this.generateBookingReference();
            this.showBookingConfirmation(bookingReference);
        }, 2000);
    }
    
    // Generate booking reference
    generateBookingReference() {
        return 'HTL' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }
    
    // Show booking confirmation
    showBookingConfirmation(reference) {
        const modal = document.createElement('div');
        modal.className = 'booking-confirmation-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="success-icon">✓</div>
                <h2>Booking Confirmed!</h2>
                <p>Your reservation has been successfully processed.</p>
                <div class="booking-details">
                    <p><strong>Reference Number:</strong> ${reference}</p>
                    <p><strong>Check-in:</strong> ${this.bookingData.checkIn}</p>
                    <p><strong>Check-out:</strong> ${this.bookingData.checkOut}</p>
                    <p><strong>Total:</strong> ₵${this.bookingData.totalPrice.toFixed(2)}</p>
                </div>
                <button class="btn-primary" onclick="this.parentElement.parentElement.remove()">Close</button>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Animate modal appearance
        anime({
            targets: modal,
            opacity: [0, 1],
            duration: 300,
            easing: 'easeOutQuart'
        });
        
        this.showNotification('Booking confirmed! Check your email for details.', 'success');
    }
    
    // Show notification
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Animate notification
        anime({
            targets: notification,
            translateX: [300, 0],
            opacity: [0, 1],
            duration: 300,
            easing: 'easeOutQuart'
        });
        
        // Remove notification after 4 seconds
        setTimeout(() => {
            anime({
                targets: notification,
                translateX: [0, 300],
                opacity: [1, 0],
                duration: 300,
                easing: 'easeInQuart',
                complete: () => {
                    notification.remove();
                }
            });
        }, 4000);
    }
    
    // Initialize price calculator
    initPriceCalculator() {
        this.updateBookingSummary();
    }
    
    // Update room display
    updateRoomDisplay() {
        const roomCards = document.querySelectorAll('.room-card');
        roomCards.forEach(card => {
            card.classList.remove('selected');
            if (card.dataset.roomType === this.bookingData.roomType) {
                card.classList.add('selected');
            }
        });
    }
}

// Initialize the hotel website when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new HotelWebsite();
});

// Utility functions for global use
window.HotelUtils = {
    formatCurrency: (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    },
    
    formatDate: (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },
    
    debounce: (func, wait) => {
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
};