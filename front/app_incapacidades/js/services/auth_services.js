async function iniciarSesionServicio(usuario, contrasena) {
  const respuesta = await fetch(`${CONFIG.AUTH_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario, contrasena }),
  });
  return await respuesta.json();
}

async function cerrarSesionServicio() {
  const respuesta = await fetch(`${CONFIG.AUTH_URL}/logout`, {
    method: "POST",
    headers: obtenerEncabezadosAuth(),
  });
  return await respuesta.json();
}
