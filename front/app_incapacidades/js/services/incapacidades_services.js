async function listarIncapacidadesServicio(filtros = {}) {
  const parametros = new URLSearchParams();
  if (filtros.empleado_id)
    parametros.append("empleado_id", filtros.empleado_id);
  if (filtros.fecha) parametros.append("fecha", filtros.fecha);
  if (filtros.estado) parametros.append("estado", filtros.estado);
  if (filtros.tipo) parametros.append("tipo", filtros.tipo);

  const consulta = parametros.toString() ? `?${parametros.toString()}` : "";
  const respuesta = await fetch(
    `${CONFIG.INCAPACIDADES_URL}/incapacidades${consulta}`,
    {
      method: "GET",
      headers: obtenerEncabezadosAuth(),
    },
  );
  return await procesarRespuestaProtegida(respuesta);
}

async function obtenerIncapacidadPorIdServicio(id) {
  const respuesta = await fetch(
    `${CONFIG.INCAPACIDADES_URL}/incapacidades/${id}`,
    {
      method: "GET",
      headers: obtenerEncabezadosAuth(),
    },
  );
  return await procesarRespuestaProtegida(respuesta);
}

async function crearIncapacidadServicio(datos) {
  const respuesta = await fetch(`${CONFIG.INCAPACIDADES_URL}/incapacidades`, {
    method: "POST",
    headers: obtenerEncabezadosAuth(),
    body: JSON.stringify(datos),
  });
  return await procesarRespuestaProtegida(respuesta);
}

async function actualizarIncapacidadServicio(id, datos) {
  const respuesta = await fetch(
    `${CONFIG.INCAPACIDADES_URL}/incapacidades/${id}`,
    {
      method: "PUT",
      headers: obtenerEncabezadosAuth(),
      body: JSON.stringify(datos),
    },
  );
  return await procesarRespuestaProtegida(respuesta);
}

async function cambiarEstadoIncapacidadServicio(id, estado) {
  const respuesta = await fetch(
    `${CONFIG.INCAPACIDADES_URL}/incapacidades/${id}/estado`,
    {
      method: "PATCH",
      headers: obtenerEncabezadosAuth(),
      body: JSON.stringify({ estado }),
    },
  );
  return await procesarRespuestaProtegida(respuesta);
}

async function finalizarIncapacidadServicio(id) {
  const respuesta = await fetch(
    `${CONFIG.INCAPACIDADES_URL}/incapacidades/${id}/finalizar`,
    {
      method: "PATCH",
      headers: obtenerEncabezadosAuth(),
    },
  );
  return await procesarRespuestaProtegida(respuesta);
}
