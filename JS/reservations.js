// JS/reservations.js - ACTUALIZADO
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db, auth } from "./firebase.js";
import { requireAuth } from "./auth.js";
import { sendReservationEmail } from "./email-service.js";

// ============================================================
// PROTEGER LA PÁGINA: si no hay sesión → login
// ============================================================
let currentUserData = null;

requireAuth((user) => {
  console.log("✅ Sesión activa:", user.email);
  currentUserData = user;
  
  // Mostrar nombre del usuario en la página
  const bienvenida = document.getElementById('user-welcome');
  if (bienvenida) bienvenida.textContent = `Hola, ${user.displayName || user.email}`;
});

// ============================================================
// GUARDAR RESERVACIÓN (con envío de correo)
// ============================================================
export async function saveReservation(data) {
  const currentUser = auth.currentUser;
  
  if (!currentUser) {
    alert("Tu sesión expiró. Por favor inicia sesión de nuevo.");
    window.location.href = "login.html";
    return;
  }

  try {
    // Guardar en Firestore
    const docRef = await addDoc(collection(db, "reservations"), {
      ...data,
      userId: currentUser.uid,
      userEmail: currentUser.email,
      userName: data.nombre,
      status: "confirmed",
      timestamp: serverTimestamp(),
      createdAt: new Date()
    });

    console.log("✅ Reservación guardada con ID:", docRef.id);

    // Enviar correo de confirmación
    const emailResult = await sendReservationEmail(
      data, 
      currentUser.email, 
      data.nombre
    );

    if (emailResult.success) {
      alert("✅ ¡Reservación confirmada! Te hemos enviado un correo con los detalles.");
    } else {
      console.warn("Reservación guardada pero no se pudo enviar el correo:", emailResult.message);
      alert("✅ ¡Reservación confirmada! (No se pudo enviar el correo, pero puedes ver tu reservación en tu cuenta)");
    }
    
    // Limpiar formulario si existe
    const form = document.getElementById("reservationForm");
    if (form) form.reset();
    
    return { success: true, id: docRef.id };
    
  } catch (error) {
    console.error("Error al guardar reservación:", error);
    alert("Error al guardar la reservación. Intenta de nuevo.");
    return { success: false, error: error.message };
  }
}

window.saveReservation = saveReservation;