async function listarEmpleadosServicio(filtros = {}) {
  const parametros = new URLSearchParams();
  if (filtros.documento) parametros.append("documento", filtros.documento);
  if (filtros.area) parametros.append("area", filtros.area);
  if (filtros.estado) parametros.append("estado", filtros.estado);

  const consulta = parametros.toString() ? `?${parametros.toString()}` : "";
  const respuesta = await fetch(
    `${CONFIG.EMPLEADOS_URL}/empleados${consulta}`,
    {
      method: "GET",
      headers: obtenerEncabezadosAuth(),
    },
  );
  return await procesarRespuestaProtegida(respuesta);
}

async function obtenerEmpleadoPorIdServicio(id) {
  const respuesta = await fetch(`${CONFIG.EMPLEADOS_URL}/empleados/${id}`, {
    method: "GET",
    headers: obtenerEncabezadosAuth(),
  });
  return await procesarRespuestaProtegida(respuesta);
}

async function crearEmpleadoServicio(datos) {
  const respuesta = await fetch(`${CONFIG.EMPLEADOS_URL}/empleados`, {
    method: "POST",
    headers: obtenerEncabezadosAuth(),
    body: JSON.stringify(datos),
  });
  return await procesarRespuestaProtegida(respuesta);
}

async function actualizarEmpleadoServicio(id, datos) {
  const respuesta = await fetch(`${CONFIG.EMPLEADOS_URL}/empleados/${id}`, {
    method: "PUT",
    headers: obtenerEncabezadosAuth(),
    body: JSON.stringify(datos),
  });
  return await procesarRespuestaProtegida(respuesta);
}

async function cambiarEstadoEmpleadoServicio(id, estado) {
  const respuesta = await fetch(
    `${CONFIG.EMPLEADOS_URL}/empleados/${id}/estado`,
    {
      method: "PATCH",
      headers: obtenerEncabezadosAuth(),
      body: JSON.stringify({ estado }),
    },
  );
  return await procesarRespuestaProtegida(respuesta);
}
