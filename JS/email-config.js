// JS/email-config.js
// Configuración de EmailJS - Reemplaza con tus credenciales
export const EMAIL_CONFIG = {
    PUBLIC_KEY: '6nL0zv43syXYuCoA-', // Reemplaza con tu public key
    SERVICE_ID: 'service_yzxbju3',    // Reemplaza con tu service ID
    RESERVATION_TEMPLATE: 'template_xtq1m8l', // ID de plantilla para reservaciones
    ORDER_TEMPLATE: 'template_1titc4n'              // ID de plantilla para pedidos
};

// Inicializar EmailJS
export function initEmailJS() {
    if (typeof emailjs !== 'undefined') {
        emailjs.init(EMAIL_CONFIG.PUBLIC_KEY);
        console.log('✅ EmailJS inicializado');
        console.log('📧 Configuración actual:', {
            service: EMAIL_CONFIG.SERVICE_ID,
            template: EMAIL_CONFIG.RESERVATION_TEMPLATE
        });
    } else {
        console.error('❌ EmailJS no está cargado');
    }
}