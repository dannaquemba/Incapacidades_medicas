document.addEventListener("DOMContentLoaded", () => {
  verificarSiYaAutenticado();

  const formulario = document.getElementById("formularioLogin");
  const alerta = document.getElementById("alertaLogin");
  const botonIngresar = document.getElementById("botonIngresar");

  function mostrarAlerta(mensaje, tipo) {
    alerta.textContent = mensaje;
    alerta.className = `alerta ${tipo === "exito" ? "alerta-exito" : "alerta-error"}`;
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const usuario = document.getElementById("usuario").value.trim();
    const contrasena = document.getElementById("contrasena").value;

    if (!usuario || !contrasena) {
      mostrarAlerta(
        "Por favor ingresa tu usuario/correo y contraseña.",
        "error",
      );
      return;
    }

    botonIngresar.disabled = true;
    botonIngresar.textContent = "Ingresando...";

    try {
      const respuesta = await iniciarSesionServicio(usuario, contrasena);

      if (!respuesta.exito) {
        mostrarAlerta(respuesta.mensaje || "Credenciales inválidas.", "error");
        return;
      }

      guardarSesion(respuesta.datos.token, respuesta.datos.usuario);
      mostrarAlerta("¡Bienvenido! Redirigiendo...", "exito");
      window.location.href = "empleados.html";
    } catch (error) {
      mostrarAlerta(
        "No se pudo conectar con el servidor de autenticación (puerto 8001).",
        "error",
      );
    } finally {
      botonIngresar.disabled = false;
      botonIngresar.textContent = "Iniciar sesión";
    }
  });
});
