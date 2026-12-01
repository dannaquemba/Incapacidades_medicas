const CLAVE_TOKEN = "cs_token";
const CLAVE_USUARIO = "cs_usuario";

function guardarSesion(token, usuario) {
  localStorage.setItem(CLAVE_TOKEN, token);
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}

function obtenerToken() {
  return localStorage.getItem(CLAVE_TOKEN);
}

function obtenerUsuario() {
  const texto = localStorage.getItem(CLAVE_USUARIO);
  return texto ? JSON.parse(texto) : null;
}

function limpiarSesion() {
  localStorage.removeItem(CLAVE_TOKEN);
  localStorage.removeItem(CLAVE_USUARIO);
}

// Exige sesión activa; si no hay token, redirige al login
function verificarSesion() {
  const token = obtenerToken();
  if (!token) {
    window.location.href = "index.html";
    return false;
  }
  return true;
}

// Si ya inició sesión y entra al login, lo envía a empleados.html
function verificarSiYaAutenticado() {
  if (obtenerToken()) {
    window.location.href = "empleados.html";
  }
}

// Devuelve los encabezados con el token Bearer
function obtenerEncabezadosAuth() {
  return {
    "Content-Type": "application/json",
    Authorization: "Bearer " + obtenerToken(),
  };
}

// Procesa respuestas protegidas y saca al usuario si el token expiró (401)
async function procesarRespuestaProtegida(respuesta) {
  if (respuesta.status === 401) {
    limpiarSesion();
    window.location.href = "index.html";
    return { exito: false, mensaje: "Sesión expirada.", datos: null };
  }
  return await respuesta.json();
}

function obtenerIniciales(nombre) {
  if (!nombre) return "US";
  const partes = nombre.trim().split(" ");
  if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
  return (partes[0][0] + partes[1][0]).toUpperCase();
}

// =====================================================
// ANIMACIONES SIMPLES EN JAVASCRIPT
// =====================================================

// 1. Anima la entrada en cascada de las opciones del menú y el contenido
function animarEntradaInterfaz() {
  const enlacesMenu = document.querySelectorAll(".enlace-menu");
  enlacesMenu.forEach((enlace, indice) => {
    enlace.style.opacity = "0";
    enlace.style.transform = "translateX(-14px)";

    setTimeout(
      () => {
        enlace.style.opacity = "1";
        enlace.style.transform = "translateX(0)";
      },
      70 * (indice + 1),
    );
  });

  const cuerpo = document.querySelector(".cuerpo-pagina");
  if (cuerpo) {
    cuerpo.style.opacity = "0";
    cuerpo.style.transform = "translateY(10px)";

    setTimeout(() => {
      cuerpo.style.opacity = "1";
      cuerpo.style.transform = "translateY(0)";
    }, 80);
  }
}

// 2. Crea un pequeño efecto de onda luminosa al hacer clic en cualquier botón
function activarEfectoOndaBotones() {
  document.addEventListener("click", (evento) => {
    const boton = evento.target.closest(".btn");
    if (!boton) return;

    const rectangulo = boton.getBoundingClientRect();
    const onda = document.createElement("span");
    onda.className = "onda-clic";
    onda.style.left = evento.clientX - rectangulo.left + "px";
    onda.style.top = evento.clientY - rectangulo.top + "px";

    boton.appendChild(onda);
    setTimeout(() => onda.remove(), 550);
  });
}

// Activa el efecto de onda incluso en la pantalla de Login
document.addEventListener("DOMContentLoaded", activarEfectoOndaBotones);

// Configura barra superior, menú móvil, animaciones y cierre de sesión
function inicializarInterfazComun() {
  animarEntradaInterfaz();

  const usuario = obtenerUsuario();
  if (usuario) {
    const elIniciales = document.getElementById("avatarIniciales");
    const elNombre = document.getElementById("nombreUsuarioBarra");
    const elRol = document.getElementById("rolUsuarioBarra");

    if (elIniciales) elIniciales.textContent = obtenerIniciales(usuario.nombre);
    if (elNombre) elNombre.textContent = usuario.nombre || usuario.usuario;
    if (elRol) elRol.textContent = (usuario.rol || "").replace("_", " ");
  }

  const botonMenu = document.getElementById("botonMenuMovil");
  const barraLateral = document.getElementById("barraLateral");
  const fondoMovil = document.getElementById("fondoMenuMovil");

  if (botonMenu && barraLateral && fondoMovil) {
    botonMenu.addEventListener("click", () => {
      barraLateral.classList.toggle("abierta");
      fondoMovil.classList.toggle("activo");
    });

    fondoMovil.addEventListener("click", () => {
      barraLateral.classList.remove("abierta");
      fondoMovil.classList.remove("activo");
    });
  }

  const botonSalir = document.getElementById("botonCerrarSesion");
  if (botonSalir) {
    botonSalir.addEventListener("click", async () => {
      try {
        if (typeof cerrarSesionServicio === "function") {
          await cerrarSesionServicio();
        }
      } catch (error) {
        console.error("Error al cerrar sesión en el servidor:", error);
      } finally {
        limpiarSesion();
        window.location.href = "index.html";
      }
    });
  }
}
