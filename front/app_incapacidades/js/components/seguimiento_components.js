const ETIQUETAS_ESTADOS_SEG = {
  registrada: "Registrada",
  en_revision: "En revisión",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
  finalizada: "Finalizada",
};

const ETIQUETAS_TIPOS_SEG = {
  enfermedad_general: "Enfermedad general",
  accidente_laboral: "Accidente laboral",
  licencia_medica: "Licencia médica",
  incapacidad_temporal: "Incapacidad temporal",
};

function escaparHtmlSeg(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function construirBadgeEstadoSeg(estado) {
  const texto = ETIQUETAS_ESTADOS_SEG[estado] || estado;
  return `<span class="etiqueta etiqueta-${escaparHtmlSeg(estado)}">${escaparHtmlSeg(texto)}</span>`;
}

function construirDetalleIncapacidadHtml(incapacidad, empleado) {
  const nombreEmpleado = empleado
    ? `${empleado.nombres} ${empleado.apellidos} (${empleado.documento})`
    : `Empleado #${incapacidad.empleado_id}`;

  const tipoLegible = ETIQUETAS_TIPOS_SEG[incapacidad.tipo] || incapacidad.tipo;

  return `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
            <h2>Incapacidad #${incapacidad.id} — ${escaparHtmlSeg(nombreEmpleado)}</h2>
            ${construirBadgeEstadoSeg(incapacidad.estado)}
        </div>

        <div class="info-incapacidad-grid">
            <div class="dato-detalle">
                <span>Tipo</span>
                <strong>${escaparHtmlSeg(tipoLegible)}</strong>
            </div>
            <div class="dato-detalle">
                <span>Fecha de inicio</span>
                <strong>${escaparHtmlSeg(incapacidad.fecha_inicio)}</strong>
            </div>
            <div class="dato-detalle">
                <span>Fecha de fin</span>
                <strong>${escaparHtmlSeg(incapacidad.fecha_fin)}</strong>
            </div>
            <div class="dato-detalle">
                <span>Días totales</span>
                <strong>${incapacidad.dias_incapacidad} día(s)</strong>
            </div>
            <div class="dato-detalle">
                <span>Entidad médica</span>
                <strong>${escaparHtmlSeg(incapacidad.entidad_medica)}</strong>
            </div>
            <div class="dato-detalle">
                <span>Diagnóstico</span>
                <strong>${escaparHtmlSeg(incapacidad.diagnostico_general)}</strong>
            </div>
        </div>

        ${
          incapacidad.observaciones
            ? `
            <p style="margin-top: 14px; font-size: 0.9rem; color: #475569;">
                <strong>Observaciones:</strong> ${escaparHtmlSeg(incapacidad.observaciones)}
            </p>
        `
            : ""
        }
    `;
}

function construirHistorialSeguimientosHtml(seguimientos) {
  if (!seguimientos || seguimientos.length === 0) {
    return `<p class="texto-vacio">Aún no hay seguimientos registrados para esta incapacidad.</p>`;
  }

  return seguimientos
    .map(
      (seg) => `
        <article class="item-seguimiento">
            <div class="item-seguimiento-cabecera">
                ${construirBadgeEstadoSeg(seg.estado)}
                <small style="color: #64748b;">${escaparHtmlSeg(seg.fecha)}</small>
            </div>
            <p>${escaparHtmlSeg(seg.comentario)}</p>
            <p class="item-seguimiento-meta">
                Registrado por: <strong>${escaparHtmlSeg(seg.usuario_responsable)}</strong>
            </p>
        </article>
    `,
    )
    .join("");
}

function construirOpcionesIncapacidadesHtml(incapacidades, mapaEmpleados) {
  if (!incapacidades || incapacidades.length === 0) {
    return `<option value="">No hay incapacidades registradas</option>`;
  }

  let html = `<option value="">Selecciona una incapacidad...</option>`;
  incapacidades.forEach((inc) => {
    const emp = mapaEmpleados[inc.empleado_id];
    const nombre = emp
      ? `${emp.nombres} ${emp.apellidos}`
      : `Empleado #${inc.empleado_id}`;
    const estadoTexto = ETIQUETAS_ESTADOS_SEG[inc.estado] || inc.estado;
    html += `<option value="${inc.id}">#${inc.id} — ${escaparHtmlSeg(nombre)} (${inc.fecha_inicio} / ${estadoTexto})</option>`;
  });

  return html;
}
