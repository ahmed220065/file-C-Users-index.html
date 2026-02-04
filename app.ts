// ===========================
// TYPE DEFINITIONS
// ===========================

interface Booking {
    id: number;
    name: string;
    phone: string;
    date: string;
    time: string;
    type: 'assessment' | 'therapy' | 'consultation' | 'followup';
    notes?: string;
    status: 'confirmed' | 'pending' | 'cancelled';
    createdAt: string;
}

interface AppState {
    currentLang: 'ar' | 'en';
    currentTheme: 'light' | 'dark';
    bookings: Booking[];
}

type ToastType = 'success' | 'error' | 'info';

// ===========================
// ENHANCED FEATURES
// ===========================

class BookingManager {
    private bookings: Booking[];
    
    constructor() {
        this.bookings = this.loadFromStorage();
    }
    
    private loadFromStorage(): Booking[] {
        const stored = localStorage.getItem('bookings');
        return stored ? JSON.parse(stored) : [];
    }
    
    private saveToStorage(): void {
        localStorage.setItem('bookings', JSON.stringify(this.bookings));
    }
    
    public addBooking(booking: Omit<Booking, 'id' | 'createdAt' | 'status'>): Booking {
        const newBooking: Booking = {
            ...booking,
            id: Date.now(),
            status: 'confirmed',
            createdAt: new Date().toISOString()
        };
        
        this.bookings.push(newBooking);
        this.saveToStorage();
        return newBooking;
    }
    
    public getBooking(id: number): Booking | undefined {
        return this.bookings.find(b => b.id === id);
    }
    
    public getAllBookings(): Booking[] {
        return [...this.bookings];
    }
    
    public updateBookingStatus(id: number, status: Booking['status']): boolean {
        const booking = this.getBooking(id);
        if (booking) {
            booking.status = status;
            this.saveToStorage();
            return true;
        }
        return false;
    }
    
    public deleteBooking(id: number): boolean {
        const index = this.bookings.findIndex(b => b.id === id);
        if (index !== -1) {
            this.bookings.splice(index, 1);
            this.saveToStorage();
            return true;
        }
        return false;
    }
    
    public getUpcomingBookings(): Booking[] {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        return this.bookings.filter(booking => {
            const bookingDate = new Date(booking.date);
            return bookingDate >= today && booking.status === 'confirmed';
        }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }
    
    public getBookingsByDate(date: string): Booking[] {
        return this.bookings.filter(b => b.date === date);
    }
    
    public getBookingStats(): {
        total: number;
        confirmed: number;
        pending: number;
        cancelled: number;
    } {
        return {
            total: this.bookings.length,
            confirmed: this.bookings.filter(b => b.status === 'confirmed').length,
            pending: this.bookings.filter(b => b.status === 'pending').length,
            cancelled: this.bookings.filter(b => b.status === 'cancelled').length
        };
    }
}

// ===========================
// ANIMATION UTILITIES
// ===========================

class AnimationHelper {
    static fadeIn(element: HTMLElement, duration: number = 300): void {
        element.style.opacity = '0';
        element.style.display = 'block';
        
        let start: number | null = null;
        
        const animate = (timestamp: number) => {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            const opacity = Math.min(progress / duration, 1);
            
            element.style.opacity = opacity.toString();
            
            if (progress < duration) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    static fadeOut(element: HTMLElement, duration: number = 300): Promise<void> {
        return new Promise((resolve) => {
            let start: number | null = null;
            
            const animate = (timestamp: number) => {
                if (!start) start = timestamp;
                const progress = timestamp - start;
                const opacity = Math.max(1 - (progress / duration), 0);
                
                element.style.opacity = opacity.toString();
                
                if (progress < duration) {
                    requestAnimationFrame(animate);
                } else {
                    element.style.display = 'none';
                    resolve();
                }
            };
            
            requestAnimationFrame(animate);
        });
    }
    
    static slideIn(element: HTMLElement, direction: 'left' | 'right' | 'up' | 'down' = 'up'): void {
        const translations = {
            left: 'translateX(-100%)',
            right: 'translateX(100%)',
            up: 'translateY(-100%)',
            down: 'translateY(100%)'
        };
        
        element.style.transform = translations[direction];
        element.style.opacity = '0';
        element.style.display = 'block';
        
        requestAnimationFrame(() => {
            element.style.transition = 'transform 0.5s ease, opacity 0.5s ease';
            element.style.transform = 'translate(0, 0)';
            element.style.opacity = '1';
        });
    }
}

// ===========================
// FORM VALIDATION
// ===========================

class FormValidator {
    static validatePhone(phone: string): boolean {
        const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
        return phoneRegex.test(phone);
    }
    
    static validateDate(date: string): boolean {
        const selectedDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        return selectedDate >= today;
    }
    
    static validateName(name: string): boolean {
        return name.trim().length >= 3;
    }
    
    static validateBookingForm(formData: {
        name: string;
        phone: string;
        date: string;
        time: string;
        type: string;
    }): { valid: boolean; errors: string[] } {
        const errors: string[] = [];
        
        if (!this.validateName(formData.name)) {
            errors.push('Name must be at least 3 characters long');
        }
        
        if (!this.validatePhone(formData.phone)) {
            errors.push('Please enter a valid phone number');
        }
        
        if (!this.validateDate(formData.date)) {
            errors.push('Please select a future date');
        }
        
        if (!formData.time) {
            errors.push('Please select a time');
        }
        
        if (!formData.type) {
            errors.push('Please select appointment type');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
}

// ===========================
// NOTIFICATION SYSTEM
// ===========================

class NotificationManager {
    private container: HTMLElement;
    
    constructor(containerId: string = 'toastContainer') {
        const container = document.getElementById(containerId);
        if (!container) {
            throw new Error(`Container with id ${containerId} not found`);
        }
        this.container = container;
    }
    
    public show(type: ToastType, message: string, duration: number = 4000): void {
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
        
        this.container.appendChild(toast);
        
        // Auto remove
        setTimeout(() => {
            this.remove(toast);
        }, duration);
    }
    
    private remove(toast: HTMLElement): void {
        toast.style.animation = 'slideInUp 0.3s ease-out reverse';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }
    
    public success(message: string): void {
        this.show('success', message);
    }
    
    public error(message: string): void {
        this.show('error', message);
    }
    
    public info(message: string): void {
        this.show('info', message);
    }
}

// ===========================
// THEME MANAGER
// ===========================

class ThemeManager {
    private currentTheme: 'light' | 'dark';
    
    constructor() {
        this.currentTheme = this.loadTheme();
        this.apply();
    }
    
    private loadTheme(): 'light' | 'dark' {
        const saved = localStorage.getItem('theme');
        return (saved === 'dark' ? 'dark' : 'light');
    }
    
    public toggle(): void {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.apply();
        this.save();
    }
    
    private apply(): void {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
    }
    
    private save(): void {
        localStorage.setItem('theme', this.currentTheme);
    }
    
    public getCurrent(): string {
        return this.currentTheme;
    }
}

// ===========================
// LANGUAGE MANAGER
// ===========================

class LanguageManager {
    private currentLang: 'ar' | 'en';
    private translations: Map<string, { ar: string; en: string }>;
    
    constructor() {
        this.currentLang = this.loadLanguage();
        this.translations = new Map();
        this.apply();
    }
    
    private loadLanguage(): 'ar' | 'en' {
        const saved = localStorage.getItem('language');
        return (saved === 'en' ? 'en' : 'ar');
    }
    
    public toggle(): void {
        this.currentLang = this.currentLang === 'ar' ? 'en' : 'ar';
        this.apply();
        this.save();
    }
    
    private apply(): void {
        document.documentElement.setAttribute('lang', this.currentLang);
        document.documentElement.setAttribute('dir', this.currentLang === 'ar' ? 'rtl' : 'ltr');
        this.updateAllTranslations();
    }
    
    private updateAllTranslations(): void {
        const elements = document.querySelectorAll('[data-en], [data-ar]');
        elements.forEach((element) => {
            const htmlElement = element as HTMLElement;
            const translation = this.currentLang === 'ar' 
                ? htmlElement.getAttribute('data-ar') 
                : htmlElement.getAttribute('data-en');
            if (translation) {
                htmlElement.textContent = translation;
            }
        });
    }
    
    private save(): void {
        localStorage.setItem('language', this.currentLang);
    }
    
    public getCurrent(): string {
        return this.currentLang;
    }
    
    public translate(key: string): string {
        const translation = this.translations.get(key);
        return translation ? translation[this.currentLang] : key;
    }
}

// ===========================
// EXPORT FOR GLOBAL USE
// ===========================

declare global {
    interface Window {
        bookingManager: BookingManager;
        notificationManager: NotificationManager;
        themeManager: ThemeManager;
        languageManager: LanguageManager;
        AnimationHelper: typeof AnimationHelper;
        FormValidator: typeof FormValidator;
    }
}

// Initialize on DOM ready
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
        window.bookingManager = new BookingManager();
        window.notificationManager = new NotificationManager();
        window.themeManager = new ThemeManager();
        window.languageManager = new LanguageManager();
        window.AnimationHelper = AnimationHelper;
        window.FormValidator = FormValidator;
        
        console.log('✨ TypeScript modules initialized');
    });
}
