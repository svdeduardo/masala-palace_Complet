// JS/email-service.js
import { EMAIL_CONFIG, initEmailJS } from './email-config.js';

// Inicializar EmailJS
initEmailJS();

/**
 * Envía correo de confirmación de reservación
 * @param {Object} reservationData - Datos de la reservación
 * @param {string} userEmail - Correo del usuario
 * @param {string} userName - Nombre del usuario
 */
export async function sendReservationEmail(reservationData, userEmail, userName) {
    try {
        // Formatear fecha
        const fecha = new Date(reservationData.fecha);
        const fechaFormateada = fecha.toLocaleDateString('es-MX', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        const horaFormateada = fecha.toLocaleTimeString('es-MX', {
            hour: '2-digit',
            minute: '2-digit'
        });

        // Preparar datos para la plantilla
        const templateParams = {
            to_email: userEmail,
            to_name: userName,
            user_name: reservationData.nombre,
            reservation_date: fechaFormateada,
            reservation_time: horaFormateada,
            guests: reservationData.personas,
            table_area: reservationData.area,
            table_number: reservationData.mesa,
            special_notes: reservationData.notas || 'Ninguna',
            reservation_id: Math.random().toString(36).substr(2, 8).toUpperCase(),
            restaurant_name: 'Masala Palace',
            restaurant_address: 'Av. Reforma 123, CDMX',
            restaurant_phone: '+52 55 1234 5678'
        };

        const response = await emailjs.send(
            EMAIL_CONFIG.SERVICE_ID,
            EMAIL_CONFIG.RESERVATION_TEMPLATE,
            templateParams
        );

        console.log('Correo de reservación enviado:', response);
        return { success: true, message: 'Correo enviado exitosamente' };
    } catch (error) {
        console.error('Error al enviar correo de reservación:', error);
        return { success: false, message: error.message };
    }
}

/**
 * Envía correo de confirmación de pedido
 * @param {Object} orderData - Datos del pedido
 * @param {string} userEmail - Correo del usuario
 * @param {string} userName - Nombre del usuario
 * @param {string} orderId - ID del pedido
 */
export async function sendOrderEmail(orderData, userEmail, userName, orderId) {
    try {
        // Formatear fecha del pedido
        const fecha = new Date();
        const fechaFormateada = fecha.toLocaleDateString('es-MX', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        const horaFormateada = fecha.toLocaleTimeString('es-MX', {
            hour: '2-digit',
            minute: '2-digit'
        });

        // Crear lista de items del pedido
        const itemsList = orderData.items.map(item => 
            `${item.cantidad}x ${item.nombre} - $${(item.precio * item.cantidad).toFixed(2)}`
        ).join('\n');

        // Calcular subtotal, IVA y total
        const subtotal = orderData.total / 1.16;
        const iva = orderData.total - subtotal;

        // Preparar datos para la plantilla
        const templateParams = {
            to_email: userEmail,
            to_name: userName,
            order_id: orderId,
            order_date: fechaFormateada,
            order_time: horaFormateada,
            items_list: itemsList,
            subtotal: subtotal.toFixed(2),
            iva: iva.toFixed(2),
            total: orderData.total.toFixed(2),
            payment_method: orderData.paymentMethod || 'Pendiente',
            delivery_method: orderData.deliveryMethod || 'Recoger en local',
            restaurant_name: 'Masala Palace',
            restaurant_address: 'Av. Reforma 123, CDMX',
            restaurant_phone: '+52 55 1234 5678'
        };

        const response = await emailjs.send(
            EMAIL_CONFIG.SERVICE_ID,
            EMAIL_CONFIG.ORDER_TEMPLATE,
            templateParams
        );

        console.log('Correo de pedido enviado:', response);
        return { success: true, message: 'Correo enviado exitosamente' };
    } catch (error) {
        console.error('Error al enviar correo de pedido:', error);
        return { success: false, message: error.message };
    }
}

/**
 * Envía correo de actualización de estado de pedido
 * @param {string} userEmail - Correo del usuario
 * @param {string} userName - Nombre del usuario
 * @param {string} orderId - ID del pedido
 * @param {string} status - Nuevo estado del pedido
 */
export async function sendOrderStatusEmail(userEmail, userName, orderId, status) {
    try {
        const statusText = {
            'pendiente': 'Pendiente de confirmación',
            'preparando': 'En preparación',
            'listo': 'Listo para recoger',
            'entregado': 'Entregado',
            'cancelado': 'Cancelado'
        }[status] || status;

        const templateParams = {
            to_email: userEmail,
            to_name: userName,
            order_id: orderId,
            order_status: statusText,
            status_emoji: status === 'listo' ? '🎉' : status === 'cancelado' ? '😔' : '🔄',
            restaurant_name: 'Masala Palace',
            restaurant_phone: '+52 55 1234 5678'
        };

        const response = await emailjs.send(
            EMAIL_CONFIG.SERVICE_ID,
            'template_order_status', // Necesitas crear esta plantilla
            templateParams
        );

        return { success: true, message: 'Correo enviado exitosamente' };
    } catch (error) {
        console.error('Error al enviar correo de estado:', error);
        return { success: false, message: error.message };
    }
}