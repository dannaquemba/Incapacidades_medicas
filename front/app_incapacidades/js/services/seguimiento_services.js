async function listarSeguimientosServicio(incapacidadId) {
  const respuesta = await fetch(
    `${CONFIG.SEGUIMIENTO_URL}/seguimientos/incapacidad/${incapacidadId}`,
    {
      method: "GET",
      headers: obtenerEncabezadosAuth(),
    },
  );
  return await procesarRespuestaProtegida(respuesta);
}

async function crearSeguimientoServicio(datos) {
  const respuesta = await fetch(`${CONFIG.SEGUIMIENTO_URL}/seguimientos`, {
    method: "POST",
    headers: obtenerEncabezadosAuth(),
    body: JSON.stringify(datos),
  });
  return await procesarRespuestaProtegida(respuesta);
}
