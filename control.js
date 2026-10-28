/**
 * ==============================================================================
 * PANEL DE CONTROL Y AUDITORÍA - DDJJ ARROCEROS
 * MINISTERIO DE PRODUCCIÓN DE CORRIENTES
 * ==============================================================================
 */

// URL oficial de tu Web App en Google Apps Script
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx-8zlXDljjv6bjCO1RaaUblLvhO16EWuVBV_A4Jd7SqpNorZM4oFeuLrD_AGtqQlUI/exec";

let registrosGlobales = [];
let registrosFiltrados = [];

/**
 * Carga de datos desde Google Sheets vía doGet
 */
async function cargarDeclaraciones() {
  const tbody = document.getElementById("tablaBody");
  tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 25px; color: #0b2c5b; font-weight: 600;">🔄 Cargando declaraciones desde la planilla oficial...</td></tr>';

  try {
    const res = await fetch(SCRIPT_URL);
    const json = await res.json();

    if (json.status === "success" && Array.isArray(json.data)) {
      registrosGlobales = json.data;
      poblarDesplegables(registrosGlobales);
      aplicarFiltros();
    } else {
      tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 20px; color: #dc2626;">No se encontraron registros en la hoja de cálculo.</td></tr>';
    }
  } catch (err) {
    console.error("Error al cargar declaraciones:", err);
    tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 20px; color: #dc2626;">Error al consultar los datos. Verificá que el Apps Script esté implementado como Nueva Versión.</td></tr>';
  }
}

/**
 * Renderizado de filas en la tabla
 */
function renderizarTabla(datos) {
  const tbody = document.getElementById("tablaBody");
  const stat = document.getElementById("statTotal");
  stat.innerText = `${datos.length} declaraciones`;

  if (datos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 25px; color: #64748b;">No se encontraron declaraciones con esos criterios de búsqueda.</td></tr>';
    return;
  }

  tbody.innerHTML = datos.map(r => {
    // Links a Drive
    const linkDdjj = r["Link PDF - DDJJ (Drive)"] || r["Link PDF DDJJ"] || "";
    const linkComp = r["Link PDF - COMPROBANTE (Drive)"] || r["Link PDF Comprobante"] || "";
    const linkAprob = r["Link PDF - APROBACION (Drive)"] || r["Link PDF Aprobación"] || "";

    const btnDdjj = (linkDdjj && linkDdjj.startsWith("http"))
      ? `<a href="${linkDdjj}" target="_blank" class="btn-mini-pdf btn-mini-ddjj" title="Ver DDJJ Completa">DDJJ</a>` : "";
    const btnComp = (linkComp && linkComp.startsWith("http"))
      ? `<a href="${linkComp}" target="_blank" class="btn-mini-pdf btn-mini-comp" title="Ver Comprobante">Comp.</a>` : "";
    const btnAprob = (linkAprob && linkAprob.startsWith("http"))
      ? `<a href="${linkAprob}" target="_blank" class="btn-mini-pdf btn-mini-aprob" title="Ver Certificado Aprobación">Aprob.</a>` : "";

    const celdaBotones = (btnDdjj || btnComp || btnAprob)
      ? `<div class="links-pdf-cell">${btnDdjj} ${btnComp} ${btnAprob}</div>`
      : `<span style="color:#94a3b8; font-size:0.75rem;">Sin archivos</span>`;

    const fecha = r["Marca Temporal"] || r["Fecha"] || "-";
    const comp = r["N° Comprobante"] || r["Comprobante"] || "-";
    const productor = r["Productor / Razón Social"] || r["Productor"] || "-";
    const cuit = r["CUIT / CUIL"] || r["CUIT"] || "-";
    const depto = r["Predio Departamento"] || r["Departamento"] || "-";
    const muni = r["Predio Municipio"] || r["Municipio"] || "-";
    const sup = r["Sup Total Arroz (ha)"] || r["Sup. Arroz"] || "0";
    const codDea = r["CODIGO DEA"] || "-";
    const numConcesion = r["Nro. de concesión"] || "-";
    const expediente = r["Nro. de expediente"] || "-";
    const fuente = r["Origen de la fuente de agua"] || "-";

    return `
      <tr>
        <td>${fecha}</td>
        <td><strong>${comp}</strong></td>
        <td><strong>${productor}</strong></td>
        <td>${cuit}</td>
        <td>${depto} / ${muni}</td>
        <td>${sup} ha</td>
        <td><span class="badge-dea">${codDea}</span></td>
        <td>${numConcesion}</td>
        <td>${expediente}</td>
        <td>${fuente}</td>
        <td>${celdaBotones}</td>
      </tr>
    `;
  }).join("");
}

/**
 * Llena los selects con valores únicos existentes en la hoja
 */
function poblarDesplegables(datos) {
  // Departamentos
  const selectDepto = document.getElementById("filtroDepto");
  const deptos = Array.from(new Set(datos.map(d => d["Predio Departamento"] || d["Departamento"]).filter(Boolean))).sort();
  selectDepto.innerHTML = '<option value="">Todos los Departamentos</option>' +
    deptos.map(d => `<option value="${d}">${d}</option>`).join("");

  // Campañas
  const selectCampana = document.getElementById("filtroCampana");
  const campanas = Array.from(new Set(datos.map(d => {
    const raw = d["Fecha Siembra / Campaña"] || "";
    const match = raw.match(/Campaña:\s*([^\s|]+)/i);
    return match ? match[1] : (raw.includes("2026/2027") ? "2026/2027" : null);
  }).filter(Boolean))).sort();

  selectCampana.innerHTML = '<option value="">Todas las campañas</option>' +
    campanas.map(c => `<option value="${c}">${c}</option>`).join("");
}

/**
 * Filtro cruzado en vivo
 */
function aplicarFiltros() {
  const texto = document.getElementById("buscadorGeneral").value.toLowerCase().trim();
  const depto = document.getElementById("filtroDepto").value;
  const fuente = document.getElementById("filtroFuente").value;
  const campana = document.getElementById("filtroCampana").value;

  registrosFiltrados = registrosGlobales.filter(r => {
    const prod = (r["Productor / Razón Social"] || "").toLowerCase();
    const cuit = (r["CUIT / CUIL"] || "").toLowerCase();
    const comp = (r["N° Comprobante"] || "").toLowerCase();
    const dea = (r["CODIGO DEA"] || "").toLowerCase();
    const rDepto = r["Predio Departamento"] || r["Departamento"] || "";
    const rFuente = r["Origen de la fuente de agua"] || "";
    const rCampana = r["Fecha Siembra / Campaña"] || "";

    const coincideTexto = !texto || prod.includes(texto) || cuit.includes(texto) || comp.includes(texto) || dea.includes(texto);
    const coincideDepto = !depto || rDepto === depto;
    const coincideFuente = !fuente || rFuente.includes(fuente);
    const coincideCampana = !campana || rCampana.includes(campana);

    return coincideTexto && coincideDepto && coincideFuente && coincideCampana;
  });

  renderizarTabla(registrosFiltrados);
}

/**
 * EXPORTAR A EXCEL (.XLSX)
 */
function exportarExcel() {
  if (!registrosFiltrados || registrosFiltrados.length === 0) {
    alert("No hay registros para exportar con los filtros actuales.");
    return;
  }

  // Mapeamos los datos limpios para la planilla Excel
  const datosExcel = registrosFiltrados.map(r => ({
    "Fecha": r["Marca Temporal"] || "",
    "Comprobante": r["N° Comprobante"] || "",
    "Tipo Persona": r["Tipo de Persona"] || "",
    "Productor / Razón Social": r["Productor / Razón Social"] || "",
    "CUIT / CUIL": r["CUIT / CUIL"] || "",
    "Documento / Declarante": r["Documento / Declarante"] || "",
    "Teléfono": r["Teléfono"] || "",
    "Email": r["Correo Electrónico"] || "",
    "Departamento Predio": r["Predio Departamento"] || "",
    "Municipio Predio": r["Predio Municipio"] || "",
    "Partidas": r["Partidas Inmobiliarias"] || "",
    "RENSPA": r["RENSPA"] || "",
    "Superficie Total (ha)": r["Sup Total Arroz (ha)"] || "",
    "Producción": r["Sup Sembrada/Regada/Cosechada"] || "",
    "Campaña / Siembra": r["Fecha Siembra / Campaña"] || "",
    "Código DEA": r["CODIGO DEA"] || "",
    "N° Concesión": r["Nro. de concesión"] || "",
    "Expediente": r["Nro. de expediente"] || "",
    "Tipo Concesión": r["Tipo de concesión"] || "",
    "Fuente de Agua": r["Origen de la fuente de agua"] || "",
    "Link PDF DDJJ": r["Link PDF - DDJJ (Drive)"] || r["Link PDF DDJJ"] || "",
    "Link Comprobante": r["Link PDF - COMPROBANTE (Drive)"] || r["Link PDF Comprobante"] || "",
    "Link Aprobación": r["Link PDF - APROBACION (Drive)"] || r["Link PDF Aprobación"] || ""
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(datosExcel);
  XLSX.utils.book_append_sheet(wb, ws, "DDJJ_Arroceros");

  const hoy = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `Auditoria_DDJJ_Arroceros_${hoy}.xlsx`);
}

/**
 * EXPORTAR A PDF (REPORTE OFICIAL EN HORIZONTAL)
 */
function exportarPdf() {
  if (!registrosFiltrados || registrosFiltrados.length === 0) {
    alert("No hay registros para exportar con los filtros actuales.");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text("GOBIERNO DE LA PROVINCIA DE CORRIENTES — MINISTERIO DE PRODUCCIÓN", 14, 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  const ahora = new Date().toLocaleString("es-AR");
  doc.text(`Auditoría de Declaraciones Juradas Arroceras (Ley Nº 212/01) — Emitido: ${ahora}`, 14, 19);

  const columnas = [
    "Fecha", "Comprobante", "Productor / Razón Social", "CUIT", "Depto", "Sup (ha)", "Cód DEA", "Concesión", "Expediente"
  ];

  const filas = registrosFiltrados.map(r => [
    (r["Marca Temporal"] || "").slice(0, 10),
    r["N° Comprobante"] || "-",
    r["Productor / Razón Social"] || "-",
    r["CUIT / CUIL"] || "-",
    r["Predio Departamento"] || "-",
    `${r["Sup Total Arroz (ha)"] || "0"} ha`,
    r["CODIGO DEA"] || "-",
    r["Nro. de concesión"] || "-",
    r["Nro. de expediente"] || "-"
  ]);

  doc.autoTable({
    startY: 23,
    head: [columnas],
    body: filas,
    theme: "striped",
    headStyles: { fillColor: [11, 44, 91], fontSize: 8, halign: "center" },
    styles: { fontSize: 7.5, cellPadding: 2 },
    columnStyles: {
      0: { cellWidth: 20 },
      1: { cellWidth: 24, fontStyle: "bold" },
      2: { cellWidth: 55 },
      3: { cellWidth: 26 },
      4: { cellWidth: 28 },
      5: { cellWidth: 18, halign: "right" },
      6: { cellWidth: 22, halign: "center" },
      7: { cellWidth: 25 },
      8: { cellWidth: 28 }
    }
  });

  const hoy = new Date().toISOString().slice(0, 10);
  doc.save(`Reporte_Auditoria_DDJJ_Arroceros_${hoy}.pdf`);
}

// Event Listeners
document.getElementById("buscadorGeneral").addEventListener("input", aplicarFiltros);
document.getElementById("filtroDepto").addEventListener("change", aplicarFiltros);
document.getElementById("filtroFuente").addEventListener("change", aplicarFiltros);
document.getElementById("filtroCampana").addEventListener("change", aplicarFiltros);
document.getElementById("btnRecargar").addEventListener("click", cargarDeclaraciones);
document.getElementById("btnExportarExcel").addEventListener("click", exportarExcel);
document.getElementById("btnExportarPdf").addEventListener("click", exportarPdf);

// Carga inicial
document.addEventListener("DOMContentLoaded", cargarDeclaraciones);
