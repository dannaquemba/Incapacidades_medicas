const NOMBRES_ESTADOS = {
  registrada: "Registrada",
  en_revision: "En revisión",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
  finalizada: "Finalizada",
};

const NOMBRES_TIPOS = {
  enfermedad_general: "Enfermedad general",
  accidente_laboral: "Accidente laboral",
  licencia_medica: "Licencia médica",
  incapacidad_temporal: "Incapacidad temporal",
};

function escaparHtmlIncapacidad(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function construirEtiquetaEstadoIncapacidad(estado) {
  const texto = NOMBRES_ESTADOS[estado] || estado;
  return `<span class="etiqueta etiqueta-${escaparHtmlIncapacidad(estado)}">${escaparHtmlIncapacidad(texto)}</span>`;
}

function construirResumenIncapacidadesHtml(incapacidades) {
  const total = incapacidades.length;
  const enRevision = incapacidades.filter(
    (i) => i.estado === "en_revision",
  ).length;
  const aprobadas = incapacidades.filter((i) => i.estado === "aprobada").length;
  const finalizadas = incapacidades.filter(
    (i) => i.estado === "finalizada",
  ).length;

  return `
        <article class="tarjeta-kpi kpi-azul">
            <div class="kpi-icono">📋</div>
            <div class="kpi-info">
                <p class="kpi-titulo">Incapacidades registradas</p>
                <p class="kpi-valor">${total}</p>
            </div>
        </article>
        <article class="tarjeta-kpi kpi-rojo">
            <div class="kpi-icono">🕒</div>
            <div class="kpi-info">
                <p class="kpi-titulo">En revisión</p>
                <p class="kpi-valor">${enRevision}</p>
            </div>
        </article>
        <article class="tarjeta-kpi kpi-verde">
            <div class="kpi-icono">✅</div>
            <div class="kpi-info">
                <p class="kpi-titulo">Aprobadas</p>
                <p class="kpi-valor">${aprobadas}</p>
            </div>
        </article>
        <article class="tarjeta-kpi kpi-morado">
            <div class="kpi-icono">✔️</div>
            <div class="kpi-info">
                <p class="kpi-titulo">Finalizadas</p>
                <p class="kpi-valor">${finalizadas}</p>
            </div>
        </article>
    `;
}
function construirOpcionesEmpleadosHtml(
  empleados,
  incluirVacioTexto,
  soloActivos = false,
) {
  let html = `<option value="">${incluirVacioTexto}</option>`;

  const filtrados = soloActivos
    ? empleados.filter((emp) => emp.estado === "activo")
    : empleados;

  filtrados.forEach((emp) => {
    const nombreCompleto = `${emp.nombres} ${emp.apellidos} (${emp.documento})`;
    html += `<option value="${emp.id}">${escaparHtmlIncapacidad(nombreCompleto)}</option>`;
  });

  return html;
}

function construirFilasIncapacidadesHtml(incapacidades, mapaEmpleados) {
  if (!incapacidades || incapacidades.length === 0) {
    return `
            <tr>
                <td colspan="7" class="texto-vacio">No se encontraron incapacidades registradas.</td>
            </tr>
        `;
  }

  return incapacidades
    .map((inc) => {
      const empleado = mapaEmpleados[inc.empleado_id];
      const nombreEmpleado = empleado
        ? `${empleado.nombres} ${empleado.apellidos}`
        : `Empleado #${inc.empleado_id}`;

      const tipoLegible = NOMBRES_TIPOS[inc.tipo] || inc.tipo;
      const yaFinalizada = inc.estado === "finalizada";

      return `
            <tr>
                <td><strong>${escaparHtmlIncapacidad(nombreEmpleado)}</strong></td>
                <td>${escaparHtmlIncapacidad(tipoLegible)}</td>
                <td>
                    <div>${escaparHtmlIncapacidad(inc.fecha_inicio)}</div>
                    <small style="color: #64748b;">al ${escaparHtmlIncapacidad(inc.fecha_fin)}</small>
                </td>
                <td><strong>${inc.dias_incapacidad}</strong></td>
                <td>
                    <div>${escaparHtmlIncapacidad(inc.entidad_medica)}</div>
                    <small style="color: #64748b;">${escaparHtmlIncapacidad(inc.diagnostico_general)}</small>
                </td>
                <td>${construirEtiquetaEstadoIncapacidad(inc.estado)}</td>
                <td>
                    <div class="acciones-celda">
                        <a href="seguimiento.html?id=${inc.id}" class="btn btn-info btn-pequeno">
                            Ver seguimiento
                        </a>
                        ${
                          yaFinalizada
                            ? ""
                            : `
                            <button type="button"
                                  class="btn btn-secundario btn-pequeno btn-editar-incapacidad"
                                  data-id="${inc.id}">
                               Editar
                           </button>
                              `
                        }
                        ${
                          yaFinalizada
                            ? ""
                            : `
                            <button type="button"
                                    class="btn btn-peligro btn-pequeno btn-finalizar-incapacidad"
                                    data-id="${inc.id}">
                                Finalizar
                            </button>
                        `
                        }
                    </div>
                </td>
            </tr>
        `;
    })
    .join("");
}
