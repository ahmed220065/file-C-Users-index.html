// ===========================
// STATE MANAGEMENT
// ===========================

let currentLang = 'ar';
let currentTheme = 'light';
let bookings = JSON.parse(localStorage.getItem('bookings')) || [];

// ===========================
// INITIALIZATION
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    loadBookings();
});

function initializeApp() {
    // Set initial language
    const savedLang = localStorage.getItem('language') || 'ar';
    setLanguage(savedLang);
    
    // Set initial theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
    
    // Set minimum date for appointment
    const dateInput = document.getElementById('appointmentDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }
}

// ===========================
// EVENT LISTENERS
// ===========================

function setupEventListeners() {
    // Sidebar toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.add('collapsed');
        });
    }
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }
    
    // Navigation
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.getAttribute('data-page');
            navigateTo(page);
            
            // Close sidebar on mobile
            if (window.innerWidth <= 768) {
                sidebar.classList.add('collapsed');
            }
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
    
    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Language toggle
    const langToggle = document.getElementById('langToggle');
    if (langToggle) {
        langToggle.addEventListener('click', toggleLanguage);
    }
    
    // Booking form
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBookingSubmit);
    }
}

// ===========================
// NAVIGATION
// ===========================

function navigateTo(page) {
    // Hide all sections
    const sections = document.querySelectorAll('.page-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(page);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update URL hash
    window.location.hash = page;
}

// Handle browser back/forward
window.addEventListener('hashchange', () => {
    const hash = window.location.hash.substring(1) || 'home';
    navigateTo(hash);
    
    // Update active nav link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-page') === hash) {
            link.classList.add('active');
        }
    });
});

// ===========================
// THEME MANAGEMENT
// ===========================

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(currentTheme);
}

function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    
    const themeBtn = document.getElementById('themeToggle');
    const themeIcon = themeBtn.querySelector('i');
    const themeText = themeBtn.querySelector('span');
    
    if (theme === 'dark') {
        themeIcon.className = 'fas fa-sun';
        themeText.setAttribute('data-en', 'Light Mode');
        themeText.setAttribute('data-ar', 'الوضع الفاتح');
    } else {
        themeIcon.className = 'fas fa-moon';
        themeText.setAttribute('data-en', 'Dark Mode');
        themeText.setAttribute('data-ar', 'الوضع الداكن');
    }
    
    updateTranslations();
}

// ===========================
// LANGUAGE MANAGEMENT
// ===========================

function toggleLanguage() {
    currentLang = currentLang === 'ar' ? 'en' : 'ar';
    setLanguage(currentLang);
}

function setLanguage(lang) {
    currentLang = lang;
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    localStorage.setItem('language', lang);
    
    const langBtn = document.getElementById('langToggle');
    const langText = langBtn.querySelector('span');
    
    if (lang === 'ar') {
        langText.textContent = 'English';
    } else {
        langText.textContent = 'العربية';
    }
    
    updateTranslations();
}

function updateTranslations() {
    const elements = document.querySelectorAll('[data-en], [data-ar]');
    elements.forEach(element => {
        const translation = currentLang === 'ar' ? element.getAttribute('data-ar') : element.getAttribute('data-en');
        if (translation) {
            element.textContent = translation;
        }
    });
    
    // Update placeholders
    const inputs = document.querySelectorAll('input[data-en-placeholder], input[data-ar-placeholder], textarea[data-en-placeholder], textarea[data-ar-placeholder]');
    inputs.forEach(input => {
        const placeholder = currentLang === 'ar' ? input.getAttribute('data-ar-placeholder') : input.getAttribute('data-en-placeholder');
        if (placeholder) {
            input.placeholder = placeholder;
        }
    });
    
    // Update select options
    const options = document.querySelectorAll('option[data-en], option[data-ar]');
    options.forEach(option => {
        const translation = currentLang === 'ar' ? option.getAttribute('data-ar') : option.getAttribute('data-en');
        if (translation) {
            option.textContent = translation;
        }
    });
}

// ===========================
// BOOKING MANAGEMENT
// ===========================

function handleBookingSubmit(e) {
    e.preventDefault();
    
    const formData = {
        id: Date.now(),
        name: document.getElementById('patientName').value,
        phone: document.getElementById('patientPhone').value,
        date: document.getElementById('appointmentDate').value,
        time: document.getElementById('appointmentTime').value,
        type: document.getElementById('appointmentType').value,
        notes: document.getElementById('notes').value,
        status: 'confirmed',
        createdAt: new Date().toISOString()
    };
    
    // Validate
    if (!formData.name || !formData.phone || !formData.date || !formData.time || !formData.type) {
        showToast('error', currentLang === 'ar' ? 'برجاء ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
        return;
    }
    
    // Add booking
    bookings.push(formData);
    localStorage.setItem('bookings', JSON.stringify(bookings));
    
    // Show success message
    showToast('success', currentLang === 'ar' ? 'تم تأكيد الحجز بنجاح!' : 'Booking confirmed successfully!');
    
    // Reset form
    e.target.reset();
    
    // Navigate to bookings
    setTimeout(() => {
        navigateTo('bookings');
        loadBookings();
    }, 1500);
}

function loadBookings() {
    const bookingsList = document.getElementById('bookingsList');
    if (!bookingsList) return;
    
    if (bookings.length === 0) {
        bookingsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-times"></i>
                <h3 data-en="No bookings yet" data-ar="لا توجد حجوزات حتى الآن">${currentLang === 'ar' ? 'لا توجد حجوزات حتى الآن' : 'No bookings yet'}</h3>
                <p data-en="Book your first appointment to get started" data-ar="احجز موعدك الأول للبدء">${currentLang === 'ar' ? 'احجز موعدك الأول للبدء' : 'Book your first appointment to get started'}</p>
                <button class="btn-primary" onclick="navigateTo('appointments')">
                    <i class="fas fa-plus"></i>
                    <span data-en="Book Now" data-ar="احجز الآن">${currentLang === 'ar' ? 'احجز الآن' : 'Book Now'}</span>
                </button>
            </div>
        `;
        return;
    }
    
    // Sort bookings by date
    const sortedBookings = [...bookings].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    bookingsList.innerHTML = sortedBookings.map(booking => `
        <div class="booking-item">
            <div class="booking-header">
                <h4>${booking.name}</h4>
                <span class="status-badge ${booking.status}">${getStatusText(booking.status)}</span>
            </div>
            <div class="booking-details">
                <div class="detail-item">
                    <i class="fas fa-calendar"></i>
                    <span>${formatDate(booking.date)}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-clock"></i>
                    <span>${booking.time}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-stethoscope"></i>
                    <span>${getTypeText(booking.type)}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-phone"></i>
                    <span>${booking.phone}</span>
                </div>
            </div>
            ${booking.notes ? `<p style="margin-top: 1rem; color: var(--text-secondary);"><i class="fas fa-notes-medical"></i> ${booking.notes}</p>` : ''}
            <div class="booking-actions">
                ${booking.status === 'confirmed' ? `
                    <button class="btn-reschedule" onclick="rescheduleBooking(${booking.id})">
                        <i class="fas fa-edit"></i> ${currentLang === 'ar' ? 'إعادة الجدولة' : 'Reschedule'}
                    </button>
                    <button class="btn-cancel" onclick="cancelBooking(${booking.id})">
                        <i class="fas fa-times"></i> ${currentLang === 'ar' ? 'إلغاء' : 'Cancel'}
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function cancelBooking(id) {
    if (!confirm(currentLang === 'ar' ? 'هل أنت متأكد من إلغاء الحجز؟' : 'Are you sure you want to cancel this booking?')) {
        return;
    }
    
    const booking = bookings.find(b => b.id === id);
    if (booking) {
        booking.status = 'cancelled';
        localStorage.setItem('bookings', JSON.stringify(bookings));
        loadBookings();
        showToast('info', currentLang === 'ar' ? 'تم إلغاء الحجز' : 'Booking cancelled');
    }
}

function rescheduleBooking(id) {
    showToast('info', currentLang === 'ar' ? 'يرجى التواصل معنا لإعادة جدولة الموعد' : 'Please contact us to reschedule your appointment');
}

// ===========================
// UTILITIES
// ===========================

function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(currentLang === 'ar' ? 'ar-EG' : 'en-US', options);
}

function getStatusText(status) {
    const statusTexts = {
        confirmed: currentLang === 'ar' ? 'مؤكد' : 'Confirmed',
        pending: currentLang === 'ar' ? 'قيد الانتظار' : 'Pending',
        cancelled: currentLang === 'ar' ? 'ملغى' : 'Cancelled'
    };
    return statusTexts[status] || status;
}

function getTypeText(type) {
    const typeTexts = {
        assessment: currentLang === 'ar' ? 'تقييم أولي' : 'Initial Assessment',
        therapy: currentLang === 'ar' ? 'جلسة علاجية' : 'Therapy Session',
        consultation: currentLang === 'ar' ? 'استشارة' : 'Consultation',
        followup: currentLang === 'ar' ? 'متابعة' : 'Follow-up'
    };
    return typeTexts[type] || type;
}

function showToast(type, message) {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;
    
    const iconClasses = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        info: 'fa-info-circle'
    };
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${iconClasses[type]}"></i>
        <div class="toast-message">${message}</div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        toast.style.animation = 'slideInUp 0.3s ease-out reverse';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

// Make navigateTo globally accessible
window.navigateTo = navigateTo;
window.cancelBooking = cancelBooking;
window.rescheduleBooking = rescheduleBooking;
