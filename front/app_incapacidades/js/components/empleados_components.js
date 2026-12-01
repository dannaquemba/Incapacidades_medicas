function escaparHtmlEmpleado(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function construirEtiquetaEstadoEmpleado(estado) {
  const texto = estado === "activo" ? "Activo" : "Inactivo";
  const clase = estado === "activo" ? "etiqueta-activo" : "etiqueta-inactivo";
  return `<span class="etiqueta ${clase}">${texto}</span>`;
}

function construirResumenEmpleadosHtml(empleados) {
  const total = empleados.length;
  const activos = empleados.filter((emp) => emp.estado === "activo").length;
  const inactivos = total - activos;

  return `
        <article class="tarjeta-kpi kpi-azul">
            <div class="kpi-icono">👥</div>
            <div class="kpi-info">
                <p class="kpi-titulo">Total empleados</p>
                <p class="kpi-valor">${total}</p>
            </div>
        </article>
        <article class="tarjeta-kpi kpi-verde">
            <div class="kpi-icono">✅</div>
            <div class="kpi-info">
                <p class="kpi-titulo">Empleados activos</p>
                <p class="kpi-valor">${activos}</p>
            </div>
        </article>
        <article class="tarjeta-kpi kpi-rojo">
            <div class="kpi-icono">⏸️</div>
            <div class="kpi-info">
                <p class="kpi-titulo">Empleados inactivos</p>
                <p class="kpi-valor">${inactivos}</p>
            </div>
        </article>
    `;
}
function construirFilasEmpleadosHtml(empleados) {
  if (!empleados || empleados.length === 0) {
    return `
            <tr>
                <td colspan="8" class="texto-vacio">No se encontraron empleados con esos filtros.</td>
            </tr>
        `;
  }

  return empleados
    .map((emp) => {
      const esActivo = emp.estado === "activo";
      const textoBotonEstado = esActivo ? "Desactivar" : "Activar";
      const claseBotonEstado = esActivo ? "btn-peligro" : "btn-info";
      const nuevoEstado = esActivo ? "inactivo" : "activo";

      return `
            <tr>
                <td>${escaparHtmlEmpleado(emp.documento)}</td>
                <td><strong>${escaparHtmlEmpleado(emp.nombres)} ${escaparHtmlEmpleado(emp.apellidos)}</strong></td>
                <td>
                    <div>${escaparHtmlEmpleado(emp.cargo)}</div>
                    <small style="color: #64748b;">${escaparHtmlEmpleado(emp.area)}</small>
                </td>
                <td>${escaparHtmlEmpleado(emp.correo)}</td>
                <td>${escaparHtmlEmpleado(emp.telefono)}</td>
                <td>${escaparHtmlEmpleado(emp.fecha_ingreso)}</td>
                <td>${construirEtiquetaEstadoEmpleado(emp.estado)}</td>
                <td>
                    <div class="acciones-celda">
                        <button type="button"
                                class="btn btn-secundario btn-pequeno btn-editar-empleado"
                                data-id="${emp.id}">
                            Editar
                        </button>
                        <button type="button"
                                class="btn ${claseBotonEstado} btn-pequeno btn-estado-empleado"
                                data-id="${emp.id}"
                                data-estado="${nuevoEstado}">
                            ${textoBotonEstado}
                        </button>
                    </div>
                </td>
            </tr>
        `;
    })
    .join("");
}

function construirOpcionesAreasHtml(empleados, areaSeleccionada = "") {
  const areasUnicas = [
    ...new Set(empleados.map((e) => e.area).filter(Boolean)),
  ].sort();
  let html = `<option value="">Todas las áreas</option>`;

  areasUnicas.forEach((area) => {
    const seleccionado = area === areaSeleccionada ? "selected" : "";
    html += `<option value="${escaparHtmlEmpleado(area)}" ${seleccionado}>${escaparHtmlEmpleado(area)}</option>`;
  });

  return html;
}
