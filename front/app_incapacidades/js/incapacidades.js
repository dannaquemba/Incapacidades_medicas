document.addEventListener("DOMContentLoaded", () => {
  if (!verificarSesion()) return;
  inicializarInterfazComun();

  let listaEmpleados = [];
  let mapaEmpleados = {};
  let listaIncapacidadesActual = [];

  const tablaBody = document.getElementById("tablaIncapacidadesBody");
  const resumenIncapacidades = document.getElementById("resumenIncapacidades");
  const alertaGeneral = document.getElementById("alertaIncapacidades");
  const alertaModal = document.getElementById("alertaModalIncapacidad");

  const filtroEmpleado = document.getElementById("filtroEmpleado");
  const filtroFecha = document.getElementById("filtroFecha");
  const filtroTipo = document.getElementById("filtroTipo");
  const filtroEstado = document.getElementById("filtroEstadoIncapacidad");

  const modal = document.getElementById("modalIncapacidad");
  const formulario = document.getElementById("formularioIncapacidad");
  const tituloModal = document.getElementById("tituloModalIncapacidad");
  const campoIdEditar = document.getElementById("incapacidadIdEditar");
  const selectEmpleadoModal = document.getElementById("empleadoId");
  const inputFechaInicio = document.getElementById("fechaInicio");
  const inputFechaFin = document.getElementById("fechaFin");
  const inputDiasCalculados = document.getElementById("diasCalculados");
  const contenedorEstadoEditar = document.getElementById(
    "contenedorEstadoEditar",
  );

  function mostrarAlerta(elemento, mensaje, tipo) {
    elemento.textContent = mensaje;
    elemento.className = `alerta ${tipo === "exito" ? "alerta-exito" : "alerta-error"}`;
  }

  function ocultarAlerta(elemento) {
    elemento.className = "alerta oculto";
  }

  function actualizarVistaDias() {
    const inicio = inputFechaInicio.value;
    const fin = inputFechaFin.value;

    if (!inicio || !fin) {
      inputDiasCalculados.value = "0 días";
      return;
    }

    const fecha1 = new Date(inicio + "T00:00:00");
    const fecha2 = new Date(fin + "T00:00:00");

    if (fecha2 < fecha1) {
      inputDiasCalculados.value = "Fechas inválidas";
      return;
    }

    const diferenciaMs = fecha2 - fecha1;
    const dias = Math.round(diferenciaMs / (1000 * 60 * 60 * 24)) + 1;
    inputDiasCalculados.value = `${dias} día(s)`;
  }

  function abrirModalCrear() {
    ocultarAlerta(alertaModal);
    formulario.reset();
    campoIdEditar.value = "";
    selectEmpleadoModal.innerHTML = construirOpcionesEmpleadosHtml(
      listaEmpleados,
      "Selecciona un empleado activo...",
      true,
    );
    selectEmpleadoModal.disabled = false;
    contenedorEstadoEditar.classList.add("oculto");
    inputDiasCalculados.value = "0 días";
    tituloModal.textContent = "Registrar Incapacidad";
    modal.classList.add("abierto");
  }

  function abrirModalEditar(incapacidad) {
    ocultarAlerta(alertaModal);
    campoIdEditar.value = incapacidad.id;
    selectEmpleadoModal.innerHTML = construirOpcionesEmpleadosHtml(
      listaEmpleados,
      "Selecciona un empleado...",
      false,
    );
    selectEmpleadoModal.value = incapacidad.empleado_id;
    selectEmpleadoModal.disabled = true;

    inputFechaInicio.value = incapacidad.fecha_inicio;
    inputFechaFin.value = incapacidad.fecha_fin;
    document.getElementById("tipoIncapacidad").value = incapacidad.tipo;
    document.getElementById("entidadMedica").value = incapacidad.entidad_medica;
    document.getElementById("diagnosticoGeneral").value =
      incapacidad.diagnostico_general;
    document.getElementById("observaciones").value =
      incapacidad.observaciones || "";
    document.getElementById("estadoIncapacidadModal").value =
      incapacidad.estado;

    contenedorEstadoEditar.classList.remove("oculto");
    actualizarVistaDias();
    tituloModal.textContent = "Editar Incapacidad";
    modal.classList.add("abierto");
  }

  function cerrarModal() {
    modal.classList.remove("abierto");
  }

  async function cargarEmpleadosParaCruzar() {
    try {
      const respuesta = await listarEmpleadosServicio();
      if (respuesta.exito) {
        listaEmpleados = respuesta.datos || [];
        mapaEmpleados = {};
        listaEmpleados.forEach((emp) => {
          mapaEmpleados[emp.id] = emp;
        });

        filtroEmpleado.innerHTML = construirOpcionesEmpleadosHtml(
          listaEmpleados,
          "Todos los empleados",
          false,
        );
      }
    } catch (error) {
      mostrarAlerta(
        alertaGeneral,
        "No se pudo cargar la lista de empleados (puerto 8002).",
        "error",
      );
    }
  }

  async function cargarIncapacidades() {
    ocultarAlerta(alertaGeneral);
    const filtros = {
      empleado_id: filtroEmpleado.value,
      fecha: filtroFecha.value,
      tipo: filtroTipo.value,
      estado: filtroEstado.value,
    };

    try {
      const respuesta = await listarIncapacidadesServicio(filtros);
      if (!respuesta.exito) {
        mostrarAlerta(
          alertaGeneral,
          respuesta.mensaje || "Error al consultar incapacidades.",
          "error",
        );
        return;
      }

      listaIncapacidadesActual = respuesta.datos || [];
      tablaBody.innerHTML = construirFilasIncapacidadesHtml(
        listaIncapacidadesActual,
        mapaEmpleados,
      );
      resumenIncapacidades.innerHTML = construirResumenIncapacidadesHtml(
        listaIncapacidadesActual,
      );
    } catch (error) {
      mostrarAlerta(
        alertaGeneral,
        "No se pudo conectar con ms_incapacidades (puerto 8003).",
        "error",
      );
    }
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    ocultarAlerta(alertaModal);

    const idEditar = campoIdEditar.value;
    const empleadoId = selectEmpleadoModal.value;
    const fechaInicio = inputFechaInicio.value;
    const fechaFin = inputFechaFin.value;
    const tipo = document.getElementById("tipoIncapacidad").value;
    const entidadMedica = document.getElementById("entidadMedica").value.trim();
    const diagnosticoGeneral = document
      .getElementById("diagnosticoGeneral")
      .value.trim();
    const observaciones = document.getElementById("observaciones").value.trim();

    if (
      (!idEditar && !empleadoId) ||
      !fechaInicio ||
      !fechaFin ||
      !tipo ||
      !entidadMedica ||
      !diagnosticoGeneral
    ) {
      mostrarAlerta(
        alertaModal,
        "Completa todos los campos obligatorios (*).",
        "error",
      );
      return;
    }

    if (fechaFin < fechaInicio) {
      mostrarAlerta(
        alertaModal,
        "La fecha de fin no puede ser menor que la fecha de inicio.",
        "error",
      );
      return;
    }

    const botonGuardar = document.getElementById("botonGuardarIncapacidad");
    botonGuardar.disabled = true;
    botonGuardar.textContent = "Guardando...";

    try {
      let respuesta;
      if (idEditar) {
        respuesta = await actualizarIncapacidadServicio(idEditar, {
          fecha_inicio: fechaInicio,
          fecha_fin: fechaFin,
          tipo,
          entidad_medica: entidadMedica,
          diagnostico_general: diagnosticoGeneral,
          observaciones,
          estado: document.getElementById("estadoIncapacidadModal").value,
        });
      } else {
        respuesta = await crearIncapacidadServicio({
          empleado_id: Number(empleadoId),
          fecha_inicio: fechaInicio,
          fecha_fin: fechaFin,
          tipo,
          entidad_medica: entidadMedica,
          diagnostico_general: diagnosticoGeneral,
          observaciones,
        });
      }

      if (!respuesta.exito) {
        mostrarAlerta(
          alertaModal,
          respuesta.mensaje || "No se pudo guardar la incapacidad.",
          "error",
        );
        return;
      }

      cerrarModal();
      await cargarIncapacidades();
      mostrarAlerta(alertaGeneral, respuesta.mensaje, "exito");
    } catch (error) {
      mostrarAlerta(
        alertaModal,
        "Error de conexión al guardar la incapacidad.",
        "error",
      );
    } finally {
      botonGuardar.disabled = false;
      botonGuardar.textContent = "Guardar";
    }
  });

  tablaBody.addEventListener("click", async (evento) => {
    const botonEditar = evento.target.closest(".btn-editar-incapacidad");
    if (botonEditar) {
      const id = Number(botonEditar.dataset.id);
      const incapacidad = listaIncapacidadesActual.find(
        (i) => Number(i.id) === id,
      );
      if (incapacidad) abrirModalEditar(incapacidad);
      return;
    }

    const botonFinalizar = evento.target.closest(".btn-finalizar-incapacidad");
    if (botonFinalizar) {
      const id = botonFinalizar.dataset.id;
      if (!confirm("¿Deseas marcar esta incapacidad como finalizada?")) {
        return;
      }

      try {
        const respuesta = await finalizarIncapacidadServicio(id);
        if (!respuesta.exito) {
          mostrarAlerta(
            alertaGeneral,
            respuesta.mensaje || "No se pudo finalizar.",
            "error",
          );
          return;
        }
        await cargarIncapacidades();
        mostrarAlerta(alertaGeneral, respuesta.mensaje, "exito");
      } catch (error) {
        mostrarAlerta(
          alertaGeneral,
          "Error de conexión al finalizar la incapacidad.",
          "error",
        );
      }
    }
  });

  inputFechaInicio.addEventListener("change", actualizarVistaDias);
  inputFechaFin.addEventListener("change", actualizarVistaDias);

  document
    .getElementById("botonNuevaIncapacidad")
    .addEventListener("click", abrirModalCrear);
  document
    .getElementById("cerrarModalIncapacidad")
    .addEventListener("click", cerrarModal);
  document
    .getElementById("cancelarModalIncapacidad")
    .addEventListener("click", cerrarModal);
  document
    .getElementById("botonFiltrarIncapacidades")
    .addEventListener("click", cargarIncapacidades);
  document
    .getElementById("botonLimpiarIncapacidades")
    .addEventListener("click", () => {
      filtroEmpleado.value = "";
      filtroFecha.value = "";
      filtroTipo.value = "";
      filtroEstado.value = "";
      cargarIncapacidades();
    });

  // Primero cargamos empleados para cruzar empleado_id -> nombre, luego las incapacidades
  cargarEmpleadosParaCruzar().then(cargarIncapacidades);
});
