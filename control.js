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
  tbody.innerHTML = '<tr><td colspan="13" style="text-align: center; padding: 25px; color: #0b2c5b; font-weight: 600;">🔄 Cargando declaraciones desde la planilla oficial...</td></tr>';

  try {
    const res = await fetch(SCRIPT_URL);
    const json = await res.json();

    if (json.status === "success" && Array.isArray(json.data)) {
      registrosGlobales = json.data;
      poblarDesplegables(registrosGlobales);
      aplicarFiltros();
    } else {
      tbody.innerHTML = '<tr><td colspan="13" style="text-align: center; padding: 20px; color: #dc2626;">No se encontraron registros en la hoja de cálculo.</td></tr>';
    }
  } catch (err) {
    console.error("Error al cargar declaraciones:", err);
    tbody.innerHTML = '<tr><td colspan="13" style="text-align: center; padding: 20px; color: #dc2626;">Error al consultar los datos. Verificá que el Apps Script esté implementado como Nueva Versión.</td></tr>';
  }
}

/**
 * Normaliza las coordenadas guardadas en BDD a un array de polígonos [[ [lat,lng], ... ]]
 */
function parsearPoligonosLote(rawCoords) {
  if (!rawCoords || typeof rawCoords !== "string") return [];
  try {
    const parsed = JSON.parse(rawCoords.trim());
    if (!Array.isArray(parsed) || parsed.length === 0) return [];

    // Caso 1: Un solo polígono [[lat, lng], [lat, lng], ...]
    if (Array.isArray(parsed[0]) && typeof parsed[0][0] === "number") {
      return parsed.length >= 3 ? [parsed] : [];
    }

    // Caso 2: Multi-polígono [[[lat, lng], ...], [[lat, lng], ...]]
    if (Array.isArray(parsed[0]) && Array.isArray(parsed[0][0])) {
      return parsed.filter(poly => Array.isArray(poly) && poly.length >= 3);
    }

    return [];
  } catch (e) {
    return [];
  }
}

/**
 * Descarga un archivo .geojson oficial (RFC 7946) listo para Copernicus Browser / QGIS
 */
function descargarGeoJSONLote(index) {
  const r = registrosFiltrados[index];
  if (!r) return;

  const rawCoords = r["Coordenadas del Lote (Mapa)"] || r["Coordenadas del Lote"] || "";
  const poligonos = parsearPoligonosLote(rawCoords);

  if (poligonos.length === 0) {
    alert("Esta declaración no tiene coordenadas válidas registradas.");
    return;
  }

  // Convertir de [lat, lng] (Leaflet) a [lng, lat] (GeoJSON) y cerrar el anillo
  const features = poligonos.map((poly, idx) => {
    const anillo = poly.map(pt => [Number(pt[1]), Number(pt[0])]);
    const primero = anillo[0];
    const ultimo = anillo[anillo.length - 1];
    if (primero[0] !== ultimo[0] || primero[1] !== ultimo[1]) {
      anillo.push([primero[0], primero[1]]);
    }

    return {
      type: "Feature",
      properties: {
        lote_numero: idx + 1,
        total_lotes: poligonos.length,
        comprobante: r["N° Comprobante"] || "",
        productor: r["Productor / Razón Social"] || "",
        cuit: r["CUIT / CUIL"] || "",
        departamento: r["Predio Departamento"] || "",
        municipio: r["Predio Municipio"] || "",
        superficie_ha: r["Sup. Total Arroz (ha)"] || r["Sup Total Arroz (ha)"] || "",
        codigo_dea: r["CODIGO DEA"] || "",
        concesion: r["Nro. de concesión"] || "",
        fuente_agua: r["Origen de la fuente de agua"] || ""
      },
      geometry: {
        type: "Polygon",
        coordinates: [anillo]
      }
    };
  });

  const geojson = {
    type: "FeatureCollection",
    features: features
  };

  const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: "application/geo+json" });
  const url = URL.createObjectURL(blob);

  const compLimpio = (r["N° Comprobante"] || "SIN_COMP").replace(/[^a-zA-Z0-9_-]/g, "_");
  const prodLimpio = (r["Productor / Razón Social"] || "Productor")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 28);

  const a = document.createElement("a");
  a.href = url;
  a.download = `Lotes_${compLimpio}_${prodLimpio}.geojson`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Abre Copernicus Browser centrado en el centroide de los lotes marcados
 */
function abrirEnCopernicus(index) {
  const r = registrosFiltrados[index];
  if (!r) return;

  const rawCoords = r["Coordenadas del Lote (Mapa)"] || r["Coordenadas del Lote"] || "";
  const poligonos = parsearPoligonosLote(rawCoords);

  if (poligonos.length === 0) {
    alert("Esta declaración no tiene coordenadas válidas registradas.");
    return;
  }

  // Calcular centroide promedio de todos los vértices
  let sumLat = 0;
  let sumLng = 0;
  let count = 0;
  poligonos.forEach(poly => {
    poly.forEach(pt => {
      sumLat += Number(pt[0]);
      sumLng += Number(pt[1]);
      count++;
    });
  });

  const latCentro = (sumLat / count).toFixed(6);
  const lngCentro = (sumLng / count).toFixed(6);

  const urlCopernicus = `https://browser.dataspace.copernicus.eu/?zoom=14&lat=${latCentro}&lng=${lngCentro}&themeId=DEFAULT-THEME&visualizationUrl=U2FsdGVkX1%2B%2F...`;
  window.open(`https://browser.dataspace.copernicus.eu/?zoom=14&lat=${latCentro}&lng=${lngCentro}`, "_blank", "noopener,noreferrer");
}

// ==============================================================================
// VISOR RÁPIDO DE POLÍGONOS EN MODAL (LEAFLET)
// ==============================================================================
let mapaModalControl = null;
let capaModalSatelite = null;
let capaModalIGN = null;
let grupoPoligonosModal = null;

function calcularHectareasModal(coords) {
  if (coords.length < 3) return 0;
  let area = 0;
  for (let i = 0; i < coords.length; i++) {
    const j = (i + 1) % coords.length;
    area += coords[i][1] * coords[j][0];
    area -= coords[j][1] * coords[i][0];
  }
  area = Math.abs(area) / 2;
  const m2 = area * 111320 * (111320 * Math.cos((-28.5 * Math.PI) / 180));
  return m2 / 10000;
}

function verPoligonosEnMapa(index) {
  const r = registrosFiltrados[index];
  if (!r) return;

  const rawCoords = r["Coordenadas del Lote (Mapa)"] || r["Coordenadas del Lote"] || "";
  const poligonos = parsearPoligonosLote(rawCoords);

  if (poligonos.length === 0) {
    alert("Esta declaración no tiene coordenadas válidas registradas.");
    return;
  }

  const productor = r["Productor / Razón Social"] || "Productor";
  const comp = r["N° Comprobante"] || "-";
  const depto = r["Predio Departamento"] || "-";
  const muni = r["Predio Municipio"] || "-";
  const supDecl = r["Sup. Total Arroz (ha)"] || r["Sup Total Arroz (ha)"] || "0";

  document.getElementById("modalMapaTitulo").innerText = `${productor} — Comprobante N° ${comp}`;
  document.getElementById("modalMapaSubtitulo").innerText = `Predio: ${muni}, Depto. ${depto} | Superficie declarada: ${supDecl} ha`;

  const modal = document.getElementById("modalVisorPoligonos");
  modal.classList.add("abierto");

  // Inicializar mapa Leaflet la primera vez
  if (!mapaModalControl) {
    mapaModalControl = L.map("mapaVisorControl").setView([-28.5, -57.8], 7);

    capaModalSatelite = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Esri, Maxar, Earthstar Geographics", maxZoom: 18 }
    ).addTo(mapaModalControl);

    capaModalIGN = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      { attribution: "OSM / IGN", maxZoom: 18 }
    );

    grupoPoligonosModal = L.featureGroup().addTo(mapaModalControl);
  }

  // Limpiar polígonos anteriores y dibujar los actuales
  grupoPoligonosModal.clearLayers();
  let haRefTotal = 0;

  poligonos.forEach((poly, idx) => {
    const haLote = calcularHectareasModal(poly);
    haRefTotal += haLote;

    const capaPoly = L.polygon(poly, {
      color: "#fbbf24",
      weight: 3,
      fillColor: "#fef08a",
      fillOpacity: 0.32
    });

    capaPoly.bindTooltip(
      `<strong>Lote #${idx + 1}</strong> · ${haLote.toFixed(1).replace(".", ",")} ha de ref.`,
      { sticky: true }
    );

    grupoPoligonosModal.addLayer(capaPoly);
  });

  document.getElementById("modalMapaResumenLotes").innerText =
    `${poligonos.length === 1 ? "1 polígono marcado" : poligonos.length + " polígonos marcados"} · ${haRefTotal.toFixed(1).replace(".", ",")} ha de referencia`;

  // Recalcular tamaño del contenedor tras abrir el modal y encuadrar los lotes
  setTimeout(() => {
    mapaModalControl.invalidateSize();
    mapaModalControl.fitBounds(grupoPoligonosModal.getBounds(), { padding: [40, 40] });
  }, 80);
}

function cambiarCapaModal(tipo) {
  if (!mapaModalControl) return;
  const btnSat = document.getElementById("btnModalSatelite");
  const btnIgn = document.getElementById("btnModalIGN");

  if (tipo === "satelite") {
    mapaModalControl.removeLayer(capaModalIGN);
    mapaModalControl.addLayer(capaModalSatelite);
    btnSat.classList.add("active");
    btnIgn.classList.remove("active");
  } else {
    mapaModalControl.removeLayer(capaModalSatelite);
    mapaModalControl.addLayer(capaModalIGN);
    btnIgn.classList.add("active");
    btnSat.classList.remove("active");
  }
}

function cerrarVisorPoligonos() {
  const modal = document.getElementById("modalVisorPoligonos");
  if (modal) modal.classList.remove("abierto");
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") cerrarVisorPoligonos();
});

/**
 * Renderizado de filas en la tabla
 */
function renderizarTabla(datos) {
  const tbody = document.getElementById("tablaBody");
  const stat = document.getElementById("statTotal");
  stat.innerText = `${datos.length} declaraciones`;

  if (datos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="13" style="text-align: center; padding: 25px; color: #64748b;">No se encontraron declaraciones con esos criterios de búsqueda.</td></tr>';
    return;
  }

  tbody.innerHTML = datos.map((r, index) => {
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

    // Botones GeoJSON / Copernicus
    const rawCoords = r["Coordenadas del Lote (Mapa)"] || r["Coordenadas del Lote"] || "";
    const poligonos = parsearPoligonosLote(rawCoords);
    const cantLotes = poligonos.length;

    const celdaMapa = cantLotes > 0
      ? `<div class="links-pdf-cell">
          <button type="button" onclick="descargarGeoJSONLote(${index})" class="btn-mini-pdf btn-mini-geojson" style="border:none; cursor:pointer;" title="Descargar GeoJSON (${cantLotes} lote/s) para cargar en Copernicus o QGIS">⬇ GeoJSON (${cantLotes})</button>
          <button type="button" onclick="abrirEnCopernicus(${index})" class="btn-mini-pdf btn-mini-copernicus" style="border:none; cursor:pointer;" title="Abrir ubicación exacta en Copernicus Browser">🛰️ Copernicus</button>
        </div>`
      : `<span style="color:#94a3b8; font-size:0.75rem;">Sin mapa</span>`;

    const celdaPoligonos = cantLotes > 0
      ? `<button type="button" onclick="verPoligonosEnMapa(${index})" class="btn-mini-pdf btn-mini-ver-poly" title="Visualizar ${cantLotes} polígono(s) en mapa satelital">👁️ Ver</button>`
      : `<span style="color:#94a3b8; font-size:0.75rem;">-</span>`;

    const fecha = r["Marca Temporal"] || r["Fecha"] || "-";
    const comp = r["N° Comprobante"] || r["Comprobante"] || "-";
    const productor = r["Productor / Razón Social"] || r["Productor"] || "-";
    const cuit = r["CUIT / CUIL"] || r["CUIT"] || "-";
    const depto = r["Predio Departamento"] || r["Departamento"] || "-";
    const muni = r["Predio Municipio"] || r["Municipio"] || "-";
    const sup = r["Sup. Total Arroz (ha)"] || r["Sup Total Arroz (ha)"] || r["Superficie Total Arroz (ha)"] || r["Sup. Arroz"] || "0";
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
        <td>${celdaMapa}</td>
        <td>${celdaPoligonos}</td>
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
