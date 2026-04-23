// mis-pedidos.js
import { db, auth } from './firebase.js';
import { collection, query, where, onSnapshot, orderBy, doc, getDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { sendOrderEmail, sendOrderStatusEmail } from './email-service.js';
import { initEmailJS } from './email-config.js';

initEmailJS();

const ordersContainer = document.getElementById('orders-container');

async function createOrder(orderData) {
  const currentUser = auth.currentUser;
  
  if (!currentUser) {
    alert("Debes iniciar sesión para hacer un pedido");
    window.location.href = "login.html";
    return { success: false, error: "No authenticated" };
  }
  
  try {
    const docRef = await addDoc(collection(db, "pedidos"), {
      ...orderData,
      userId: currentUser.uid,
      userEmail: currentUser.email,
      userName: currentUser.displayName || currentUser.email,
      estado: 'pendiente',
      createdAt: serverTimestamp(),
      fecha: new Date().toISOString()
    });
    
    const userName = currentUser.displayName || currentUser.email.split('@')[0];
    const emailResult = await sendOrderEmail(
      orderData,
      currentUser.email,
      userName,
      docRef.id.slice(0, 8)
    );
    
    if (emailResult.success) {
      console.log("✅ Correo de pedido enviado exitosamente");
    } else {
      console.warn("⚠️ No se pudo enviar el correo:", emailResult.message);
    }
    
    return { success: true, id: docRef.id };
    
  } catch (error) {
    console.error("Error al crear pedido:", error);
    return { success: false, error: error.message };
  }
}

async function updateOrderStatus(orderId, newStatus) {
  const currentUser = auth.currentUser;
  
  try {
    await updateDoc(doc(db, "pedidos", orderId), {
      estado: newStatus,
      updatedAt: serverTimestamp()
    });
    
    const orderDoc = await getDoc(doc(db, "pedidos", orderId));
    const orderData = orderDoc.data();
    
    await sendOrderStatusEmail(
      orderData.userEmail,
      orderData.userName,
      orderId.slice(0, 8),
      newStatus
    );
    
    return { success: true };
    
  } catch (error) {
    console.error("Error al actualizar estado:", error);
    return { success: false, error: error.message };
  }
}

ordersContainer.innerHTML = `
  <div class="col-lg-8">
    <div class="text-center py-5">
      <div class="spinner-border text-gold" role="status">
        <span class="visually-hidden">Cargando pedidos...</span>
      </div>
      <p class="text-muted mt-3">Cargando tus pedidos...</p>
    </div>
  </div>
`;

function cargarPedidos(userId) {
  const q = query(
    collection(db, "pedidos"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  
  onSnapshot(q, (snapshot) => {
    if (snapshot.empty) {
      ordersContainer.innerHTML = `
        <div class="col-lg-8">
          <div class="empty-orders">
            <i class="fas fa-receipt fa-4x text-muted mb-3"></i>
            <h3>No tienes pedidos aún</h3>
            <p class="text-muted">¡Explora nuestro menú y haz tu primer pedido!</p>
            <a href="menu.html" class="btn-gold mt-3 d-inline-block">Ver Menú</a>
          </div>
        </div>
      `;
      return;
    }
    
    let html = '<div class="col-lg-8">';
    snapshot.forEach((docSnap) => {
      const pedido = docSnap.data();
      const fecha = pedido.createdAt?.toDate() || new Date(pedido.fecha);
      
      const estadoTexto = {
        'pendiente': 'Pendiente',
        'preparando': 'En preparación',
        'listo': 'Listo para recoger',
        'entregado': 'Entregado',
        'cancelado': 'Cancelado'
      }[pedido.estado] || pedido.estado;
      
      html += `
        <div class="order-card">
          <div class="order-header">
            <div>
              <strong>Pedido #${docSnap.id.slice(0, 8)}</strong>
              <div class="order-date">${fecha.toLocaleDateString('es-MX')} - ${fecha.toLocaleTimeString('es-MX')}</div>
            </div>
            <span class="order-status status-${pedido.estado}">${estadoTexto}</span>
          </div>
          <div class="order-items">
      `;
      
      if (pedido.items && pedido.items.length > 0) {
        pedido.items.forEach(item => {
          html += `
            <div class="order-item">
              <span>${item.cantidad}x ${item.nombre}</span>
              <span>$${(item.precio * item.cantidad).toFixed(2)}</span>
            </div>
          `;
        });
      }
      
      html += `
          </div>
          <div class="order-total">
            Total: $${pedido.total.toFixed(2)}
          </div>
        </div>
      `;
    });
    html += '</div>';
    ordersContainer.innerHTML = html;
  }, (error) => {
    console.error("Error al cargar pedidos:", error);
    ordersContainer.innerHTML = `
      <div class="col-lg-8">
        <div class="empty-orders">
          <i class="fas fa-exclamation-triangle fa-4x text-danger mb-3"></i>
          <h3>Error al cargar pedidos</h3>
          <p class="text-muted">Hubo un problema al cargar tus pedidos. Intenta de nuevo más tarde.</p>
        </div>
      </div>
    `;
  });
}

onAuthStateChanged(auth, async (user) => {
  const loginBtn = document.getElementById('loginBtn');
  
  if (!user) {
    sessionStorage.setItem('redirectAfterLogin', window.location.href);
    window.location.href = 'login.html';
    return;
  }
  
  const userDoc = await getDoc(doc(db, "users", user.uid));
  if (userDoc.exists() && userDoc.data().role === 'admin') {
    loginBtn.innerHTML = '👑 Admin';
    loginBtn.classList.add('btn-admin');
    loginBtn.href = 'dashboard.html';
  } else {
    loginBtn.innerHTML = '📅 Mi Perfil';
    loginBtn.href = 'reservaciones.html';
  }
  
  cargarPedidos(user.uid);
});

window.createOrder = createOrder;
window.updateOrderStatus = updateOrderStatus;