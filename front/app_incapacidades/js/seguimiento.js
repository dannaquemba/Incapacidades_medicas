document.addEventListener("DOMContentLoaded", () => {
  if (!verificarSesion()) return;
  inicializarInterfazComun();

  const parametrosUrl = new URLSearchParams(window.location.search);
  const incapacidadId = parametrosUrl.get("id");

  const alerta = document.getElementById("alertaSeguimiento");
  const selectorCard = document.getElementById("selectorIncapacidadCard");
  const contenedorDetalle = document.getElementById(
    "contenedorDetalleSeguimiento",
  );
  const detalleIncapacidadCard = document.getElementById(
    "detalleIncapacidadCard",
  );
  const historialSeguimiento = document.getElementById("historialSeguimiento");
  const selectEstado = document.getElementById("estadoSeguimiento");
  const campoComentario = document.getElementById("comentarioSeguimiento");
  const formulario = document.getElementById("formularioSeguimiento");

  let incapacidadActual = null;

  function mostrarAlerta(mensaje, tipo) {
    alerta.textContent = mensaje;
    alerta.className = `alerta ${tipo === "exito" ? "alerta-exito" : "alerta-error"}`;
  }

  function ocultarAlerta() {
    alerta.className = "alerta oculto";
  }

  async function cargarSelectorSiNoHayId() {
    selectorCard.classList.remove("oculto");
    try {
      const [respEmpleados, respIncapacidades] = await Promise.all([
        listarEmpleadosServicio(),
        listarIncapacidadesServicio(),
      ]);

      const mapaEmpleados = {};
      (respEmpleados.datos || []).forEach((e) => {
        mapaEmpleados[e.id] = e;
      });

      const selectRapido = document.getElementById("selectIncapacidadRapida");
      selectRapido.innerHTML = construirOpcionesIncapacidadesHtml(
        respIncapacidades.datos || [],
        mapaEmpleados,
      );

      document
        .getElementById("botonIrSeguimiento")
        .addEventListener("click", () => {
          const elegido = selectRapido.value;
          if (!elegido) {
            mostrarAlerta("Selecciona una incapacidad primero.", "error");
            return;
          }
          window.location.href = `seguimiento.html?id=${elegido}`;
        });
    } catch (error) {
      mostrarAlerta(
        "No se pudieron cargar las incapacidades disponibles.",
        "error",
      );
    }
  }

  async function cargarDatosSeguimiento() {
    ocultarAlerta();
    contenedorDetalle.classList.remove("oculto");

    try {
      const respIncapacidad =
        await obtenerIncapacidadPorIdServicio(incapacidadId);
      if (!respIncapacidad.exito) {
        mostrarAlerta(
          respIncapacidad.mensaje || "No se encontró la incapacidad.",
          "error",
        );
        contenedorDetalle.classList.add("oculto");
        return;
      }

      incapacidadActual = respIncapacidad.datos;
      selectEstado.value = incapacidadActual.estado;

      const [respEmpleado, respSeguimientos] = await Promise.all([
        obtenerEmpleadoPorIdServicio(incapacidadActual.empleado_id),
        listarSeguimientosServicio(incapacidadId),
      ]);

      const empleado = respEmpleado.exito ? respEmpleado.datos : null;
      detalleIncapacidadCard.innerHTML = construirDetalleIncapacidadHtml(
        incapacidadActual,
        empleado,
      );

      if (respSeguimientos.exito) {
        historialSeguimiento.innerHTML = construirHistorialSeguimientosHtml(
          respSeguimientos.datos || [],
        );
      } else {
        historialSeguimiento.innerHTML = `<p class="texto-vacio">No se pudo cargar el historial.</p>`;
      }
    } catch (error) {
      mostrarAlerta("Error al conectar con los microservicios.", "error");
    }
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    ocultarAlerta();

    const nuevoEstado = selectEstado.value;
    const comentario = campoComentario.value.trim();

    if (!comentario) {
      mostrarAlerta("El comentario del seguimiento es obligatorio.", "error");
      return;
    }

    const botonGuardar = document.getElementById("botonGuardarSeguimiento");
    botonGuardar.disabled = true;
    botonGuardar.textContent = "Guardando...";

    try {
      if (incapacidadActual && nuevoEstado !== incapacidadActual.estado) {
        const respCambioEstado = await cambiarEstadoIncapacidadServicio(
          incapacidadId,
          nuevoEstado,
        );

        if (!respCambioEstado.exito) {
          mostrarAlerta(
            respCambioEstado.mensaje ||
              "No se pudo actualizar el estado en incapacidades.",
            "error",
          );
          return; 
        }
      }

      const respSeguimiento = await crearSeguimientoServicio({
        incapacidad_id: Number(incapacidadId),
        estado: nuevoEstado,
        comentario,
      });

      if (!respSeguimiento.exito) {
        mostrarAlerta(
          respSeguimiento.mensaje || "No se pudo registrar el seguimiento.",
          "error",
        );
        return;
      }

      campoComentario.value = "";
      await cargarDatosSeguimiento();
      mostrarAlerta("Seguimiento registrado correctamente.", "exito");
    } catch (error) {
      mostrarAlerta("Error de conexión al guardar el seguimiento.", "error");
    } finally {
      botonGuardar.disabled = false;
      botonGuardar.textContent = "Guardar seguimiento";
    }
  });

  if (!incapacidadId) {
    cargarSelectorSiNoHayId();
  } else {
    cargarDatosSeguimiento();
  }
});
