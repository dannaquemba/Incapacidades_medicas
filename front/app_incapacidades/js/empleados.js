document.addEventListener("DOMContentLoaded", () => {
  if (!verificarSesion()) return;
  inicializarInterfazComun();

  let listaEmpleadosActual = [];
  let areasCargadas = false;

  const tablaBody = document.getElementById("tablaEmpleadosBody");
  const resumenEmpleados = document.getElementById("resumenEmpleados");
  const alertaGeneral = document.getElementById("alertaEmpleados");
  const alertaModal = document.getElementById("alertaModalEmpleado");

  const filtroDocumento = document.getElementById("filtroDocumento");
  const filtroArea = document.getElementById("filtroArea");
  const filtroEstado = document.getElementById("filtroEstado");

  const modal = document.getElementById("modalEmpleado");
  const formulario = document.getElementById("formularioEmpleado");
  const tituloModal = document.getElementById("tituloModalEmpleado");
  const campoIdEditar = document.getElementById("empleadoIdEditar");

  function mostrarAlerta(elemento, mensaje, tipo) {
    elemento.textContent = mensaje;
    elemento.className = `alerta ${tipo === "exito" ? "alerta-exito" : "alerta-error"}`;
  }

  function ocultarAlerta(elemento) {
    elemento.className = "alerta oculto";
  }

  function abrirModalCrear() {
    ocultarAlerta(alertaModal);
    formulario.reset();
    campoIdEditar.value = "";
    document.getElementById("estadoEmpleado").value = "activo";
    tituloModal.textContent = "Registrar Empleado";
    modal.classList.add("abierto");
  }

  function abrirModalEditar(empleado) {
    ocultarAlerta(alertaModal);
    campoIdEditar.value = empleado.id;
    document.getElementById("nombres").value = empleado.nombres;
    document.getElementById("apellidos").value = empleado.apellidos;
    document.getElementById("documento").value = empleado.documento;
    document.getElementById("telefono").value = empleado.telefono;
    document.getElementById("correo").value = empleado.correo;
    document.getElementById("cargo").value = empleado.cargo;
    document.getElementById("area").value = empleado.area;
    document.getElementById("fechaIngreso").value = empleado.fecha_ingreso;
    document.getElementById("estadoEmpleado").value = empleado.estado;
    tituloModal.textContent = "Editar Empleado";
    modal.classList.add("abierto");
  }

  function cerrarModal() {
    modal.classList.remove("abierto");
  }

  async function cargarEmpleados() {
    ocultarAlerta(alertaGeneral);
    const filtros = {
      documento: filtroDocumento.value.trim(),
      area: filtroArea.value,
      estado: filtroEstado.value,
    };

    try {
      const respuesta = await listarEmpleadosServicio(filtros);
      if (!respuesta.exito) {
        mostrarAlerta(
          alertaGeneral,
          respuesta.mensaje || "Error al consultar empleados.",
          "error",
        );
        return;
      }

      listaEmpleadosActual = respuesta.datos || [];
      tablaBody.innerHTML = construirFilasEmpleadosHtml(listaEmpleadosActual);
      resumenEmpleados.innerHTML =
        construirResumenEmpleadosHtml(listaEmpleadosActual);

      if (
        !areasCargadas ||
        (!filtros.documento && !filtros.area && !filtros.estado)
      ) {
        filtroArea.innerHTML = construirOpcionesAreasHtml(
          listaEmpleadosActual,
          filtros.area,
        );
        areasCargadas = true;
      }
    } catch (error) {
      mostrarAlerta(
        alertaGeneral,
        "No se pudo conectar con ms_empleados (puerto 8002).",
        "error",
      );
    }
  }

  // Guardar (crear o actualizar) desde el modal
  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    ocultarAlerta(alertaModal);

    const datos = {
      nombres: document.getElementById("nombres").value.trim(),
      apellidos: document.getElementById("apellidos").value.trim(),
      documento: document.getElementById("documento").value.trim(),
      telefono: document.getElementById("telefono").value.trim(),
      correo: document.getElementById("correo").value.trim(),
      cargo: document.getElementById("cargo").value.trim(),
      area: document.getElementById("area").value.trim(),
      fecha_ingreso: document.getElementById("fechaIngreso").value,
      estado: document.getElementById("estadoEmpleado").value,
    };

    if (
      !datos.nombres ||
      !datos.apellidos ||
      !datos.documento ||
      !datos.telefono ||
      !datos.correo ||
      !datos.cargo ||
      !datos.area ||
      !datos.fecha_ingreso
    ) {
      mostrarAlerta(
        alertaModal,
        "Todos los campos marcados con * son obligatorios.",
        "error",
      );
      return;
    }

    if (!datos.correo.includes("@")) {
      mostrarAlerta(
        alertaModal,
        "Ingresa un correo electrónico válido.",
        "error",
      );
      return;
    }

    const botonGuardar = document.getElementById("botonGuardarEmpleado");
    botonGuardar.disabled = true;
    botonGuardar.textContent = "Guardando...";

    try {
      const idEditar = campoIdEditar.value;
      const respuesta = idEditar
        ? await actualizarEmpleadoServicio(idEditar, datos)
        : await crearEmpleadoServicio(datos);

      if (!respuesta.exito) {
        mostrarAlerta(
          alertaModal,
          respuesta.mensaje || "No se pudo guardar el empleado.",
          "error",
        );
        return;
      }

      cerrarModal();
      await cargarEmpleados();
      mostrarAlerta(alertaGeneral, respuesta.mensaje, "exito");
    } catch (error) {
      mostrarAlerta(
        alertaModal,
        "Error de conexión al guardar el empleado.",
        "error",
      );
    } finally {
      botonGuardar.disabled = false;
      botonGuardar.textContent = "Guardar";
    }
  });

  // Botones de acciones dentro de la tabla (Editar / Activar-Desactivar)
  tablaBody.addEventListener("click", async (evento) => {
    const botonEditar = evento.target.closest(".btn-editar-empleado");
    if (botonEditar) {
      const id = Number(botonEditar.dataset.id);
      const empleado = listaEmpleadosActual.find(
        (emp) => Number(emp.id) === id,
      );
      if (empleado) abrirModalEditar(empleado);
      return;
    }

    const botonEstado = evento.target.closest(".btn-estado-empleado");
    if (botonEstado) {
      const id = botonEstado.dataset.id;
      const nuevoEstado = botonEstado.dataset.estado;

      if (
        !confirm(
          `¿Seguro que deseas cambiar el estado del empleado a "${nuevoEstado}"?`,
        )
      ) {
        return;
      }

      try {
        const respuesta = await cambiarEstadoEmpleadoServicio(id, nuevoEstado);
        if (!respuesta.exito) {
          mostrarAlerta(
            alertaGeneral,
            respuesta.mensaje || "No se pudo cambiar el estado.",
            "error",
          );
          return;
        }
        await cargarEmpleados();
        mostrarAlerta(alertaGeneral, respuesta.mensaje, "exito");
      } catch (error) {
        mostrarAlerta(
          alertaGeneral,
          "Error de conexión al cambiar el estado.",
          "error",
        );
      }
    }
  });

  document
    .getElementById("botonNuevoEmpleado")
    .addEventListener("click", abrirModalCrear);
  document
    .getElementById("cerrarModalEmpleado")
    .addEventListener("click", cerrarModal);
  document
    .getElementById("cancelarModalEmpleado")
    .addEventListener("click", cerrarModal);
  document
    .getElementById("botonFiltrarEmpleados")
    .addEventListener("click", cargarEmpleados);
  document
    .getElementById("botonLimpiarFiltros")
    .addEventListener("click", () => {
      filtroDocumento.value = "";
      filtroArea.value = "";
      filtroEstado.value = "";
      cargarEmpleados();
    });

  cargarEmpleados();
});
