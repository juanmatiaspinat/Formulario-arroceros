/**
 * ==============================================================================
 * DECLARACIÓN JURADA ARROCEROS - MINISTERIO DE PRODUCCIÓN DE CORRIENTES
 * LÓGICA PRINCIPAL (APP.JS)
 * ==============================================================================
 *
 * 1. ALTERNANCIA DINÁMICA: PERSONA FÍSICA / PERSONA JURÍDICA Y FORMATO CUIT
 * 2. MAPA LEAFLET OFICIAL (ESRI SATÉLITE + IGN + DIBUJO Y GEOLOCALIZACIÓN)
 * 3. GENERADORES DE PDF EN MEMORIA (DDJJ, COMPROBANTE Y APROBACIÓN CON JSPDF)
 * 4. ENVÍO DEL FORMULARIO Y CONSUMO DE API APPS SCRIPT
 * 5. VALIDACIÓN EN TIEMPO REAL Y CONTROL DE BADGES POR SECCIÓN
 * 6. LÓGICA DE CÓDIGO ICAA (6 DÍGITOS)
 * 7. BASE DE DATOS GEOGRÁFICA Y CASCADA DE DOMICILIO
 * 8. SECCIÓN PREDIO, TENENCIA Y MÁSCARAS ESTRICTAS (PARTIDAS Y RENSPA)
 * 9. RESTRICCIONES Y VALIDACIONES SEMÁNTICAS GLOBALES
 */

// URL DEL APPS SCRIPT PUBLICADO (WEB APP)
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx-8zlXDljjv6bjCO1RaaUblLvhO16EWuVBV_A4Jd7SqpNorZM4oFeuLrD_AGtqQlUI/exec";

// ==============================================================================
// PRECARGA Y OPTIMIZACIÓN DEL BANNER OFICIAL EN MEMORIA (EVITA QUE SE TRANQUE)
// ==============================================================================
let bannerBase64Cached = null;

async function precargarBanner() {
  try {
    const img = await cargarImagen("assets/banner.png");
    if (!img) return;

    // Reducimos el ancho máximo a 900px (nitidez perfecta para A4 y A5)
    const maxAncho = 900;
    const ratio = img.height / img.width;
    const anchoFinal = Math.min(img.width, maxAncho);
    const altoFinal = anchoFinal * ratio;

    const canvas = document.createElement("canvas");
    canvas.width = anchoFinal;
    canvas.height = altoFinal;
    const ctx = canvas.getContext("2d");

    // Fondo blanco por si el PNG original tenía transparencias
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, anchoFinal, altoFinal);

    ctx.drawImage(img, 0, 0, anchoFinal, altoFinal);

    // Lo guardamos en memoria ultra liviano (ocupa monedas de KB)
    bannerBase64Cached = canvas.toDataURL("image/jpeg", 0.75);
  } catch (e) {
    console.warn("No se pudo precargar el banner institucional:", e);
  }
}

// ==============================================================================
// 1. ALTERNANCIA DINÁMICA: PERSONA FÍSICA / PERSONA JURÍDICA
// ==============================================================================
document.addEventListener("DOMContentLoaded", () => {
  const selectTipoPersona = document.getElementById("tipo_persona");
  const bloqueFisica = document.getElementById("bloquePersonaFisica");
  const bloqueJuridica = document.getElementById("bloquePersonaJuridica");

  const selectCaracter = document.getElementById("caracter_sociedad");
  const grupoCaracterOtro = document.getElementById("grupoCaracterOtro");
  const inputCaracterOtro = document.getElementById("caracter_otro");

  function actualizarVisibilidadTipoPersona() {
    const esJuridica = selectTipoPersona.value === "Jurídica";

    if (esJuridica) {
      bloqueFisica.style.display = "none";
      bloqueJuridica.style.display = "block";

      // 1. Desactivar campos requeridos de Persona Física
      const inputProdFisica = document.getElementById("productor_fisica");
      const selectTipoDoc = document.getElementById("tipo_doc");
      const inputNumDoc = document.getElementById("num_doc");
      const inputCuitFisica = document.getElementById("cuit_fisica");
      const selectSexoFisica = document.getElementById("sexo_fisica");

      if (inputProdFisica) inputProdFisica.required = false;
      if (selectTipoDoc) selectTipoDoc.required = false;
      if (inputNumDoc) inputNumDoc.required = false;
      if (inputCuitFisica) inputCuitFisica.required = false;
      if (selectSexoFisica) selectSexoFisica.required = false;

      // 2. Activar campos requeridos de Persona Jurídica
      const inputDeclarante = document.getElementById("declarante_juridica");
      const inputCuilDeclarante = document.getElementById("cuil_declarante");
      const selectSexoJuridica = document.getElementById("sexo_juridica");
      const selectCaracter = document.getElementById("caracter_sociedad");
      const inputRazonSocial = document.getElementById("razon_social");
      const inputCuitEmpresa = document.getElementById("cuit_empresa");

      if (inputDeclarante) inputDeclarante.required = true;
      if (inputCuilDeclarante) inputCuilDeclarante.required = true;
      if (selectSexoJuridica) selectSexoJuridica.required = true;
      if (selectCaracter) selectCaracter.required = true;
      if (inputRazonSocial) inputRazonSocial.required = true;
      if (inputCuitEmpresa) inputCuitEmpresa.required = true;

    } else {
      bloqueFisica.style.display = "block";
      bloqueJuridica.style.display = "none";

      // 1. Activar campos requeridos de Persona Física
      const inputProdFisica = document.getElementById("productor_fisica");
      const selectTipoDoc = document.getElementById("tipo_doc");
      const inputNumDoc = document.getElementById("num_doc");
      const inputCuitFisica = document.getElementById("cuit_fisica");
      const selectSexoFisica = document.getElementById("sexo_fisica");

      if (inputProdFisica) inputProdFisica.required = true;
      if (selectTipoDoc) selectTipoDoc.required = true;
      if (inputNumDoc) inputNumDoc.required = true;
      if (inputCuitFisica) inputCuitFisica.required = true;
      if (selectSexoFisica) selectSexoFisica.required = true;

      // 2. Desactivar campos requeridos de Persona Jurídica
      const inputDeclarante = document.getElementById("declarante_juridica");
      const inputCuilDeclarante = document.getElementById("cuil_declarante");
      const selectSexoJuridica = document.getElementById("sexo_juridica");
      const selectCaracter = document.getElementById("caracter_sociedad");
      const inputRazonSocial = document.getElementById("razon_social");
      const inputCuitEmpresa = document.getElementById("cuit_empresa");

      if (inputDeclarante) inputDeclarante.required = false;
      if (inputCuilDeclarante) inputCuilDeclarante.required = false;
      if (selectSexoJuridica) selectSexoJuridica.required = false;
      if (selectCaracter) selectCaracter.required = false;
      if (inputRazonSocial) inputRazonSocial.required = false;
      if (inputCuitEmpresa) inputCuitEmpresa.required = false;
      if (inputCaracterOtro) inputCaracterOtro.required = false;

      // Sincronización del texto de ayuda de documento según DNI, LC o LE
      if (selectTipoDoc && inputNumDoc) {
        const ayudaDoc = inputNumDoc.nextElementSibling;
        const tipoActual = selectTipoDoc.value;
        if (ayudaDoc && ayudaDoc.tagName === "SMALL") {
          if (tipoActual === "LC" || tipoActual === "LE") {
            ayudaDoc.textContent = "6 a 8 dígitos, sin puntos ni espacios.";
          } else {
            ayudaDoc.textContent = "7 u 8 dígitos, sin puntos ni espacios.";
          }
        }
      }
    }

    // Revalidar la sección 1 para actualizar el badge de estado
    const sec1 = document.getElementById("sec-1");
    if (sec1 && typeof validarSeccion === "function") validarSeccion(sec1, "badge-sec-1");
  }

  // Listener para cuando el usuario cambia el tipo de documento (DNI / LC / LE)
  const selectTipoDocElement = document.getElementById("tipo_doc");
  if (selectTipoDocElement) {
    selectTipoDocElement.addEventListener("change", () => {
      const inputNumDoc = document.getElementById("num_doc");
      const ayudaDoc = inputNumDoc ? inputNumDoc.nextElementSibling : null;
      const selectSexoFisica = document.getElementById("sexo_fisica");
      const tipo = selectTipoDocElement.value;

      if (ayudaDoc && ayudaDoc.tagName === "SMALL") {
        if (tipo === "LC" || tipo === "LE") {
          ayudaDoc.textContent = "6 a 8 dígitos, sin puntos ni espacios.";
        } else {
          ayudaDoc.textContent = "7 u 8 dígitos, sin puntos ni espacios.";
        }
      }

      // Sugerencia automática de sexo
      if (selectSexoFisica && (!selectSexoFisica.value || selectSexoFisica.value === "")) {
        if (tipo === "LC") selectSexoFisica.value = "Femenino";
        if (tipo === "LE") selectSexoFisica.value = "Masculino";
      }

      const sec1 = document.getElementById("sec-1");
      if (sec1 && typeof validarSeccion === "function") validarSeccion(sec1, "badge-sec-1");
    });
  }

  if (selectTipoPersona) {
    selectTipoPersona.addEventListener(
      "change",
      actualizarVisibilidadTipoPersona,
    );
  }

  // Mostrar u ocultar el campo condicional "¿Con cuál?"
  if (selectCaracter) {
    selectCaracter.addEventListener("change", () => {
      if (selectCaracter.value === "Otro") {
        grupoCaracterOtro.style.display = "flex";
        inputCaracterOtro.required = true;
      } else {
        grupoCaracterOtro.style.display = "none";
        inputCaracterOtro.required = false;
        inputCaracterOtro.value = "";
      }

      const sec1 = document.getElementById("sec-1");
      if (sec1) validarSeccion(sec1, "badge-sec-1");
    });
  }

  // Formato automático de CUIT con guiones (XX-XXXXXXXX-X)
  document.querySelectorAll(".input-cuit").forEach((input) => {
    input.addEventListener("input", (e) => {
      let v = e.target.value.replace(/\D/g, "");
      if (v.length > 11) v = v.slice(0, 11);

      if (v.length > 10) {
        e.target.value = `${v.slice(0, 2)}-${v.slice(2, 10)}-${v.slice(10)}`;
      } else if (v.length > 2) {
        e.target.value = `${v.slice(0, 2)}-${v.slice(2)}`;
      } else {
        e.target.value = v;
      }
    });
  });

  // Desplegables de ayuda
  const btnToggleAyuda = document.getElementById("btnToggleDocAyuda");
  const contenidoAyuda = document.getElementById("contenidoDocAyuda");
  const flechaAyuda = document.getElementById("flechaAyuda");

  if (btnToggleAyuda && contenidoAyuda) {
    btnToggleAyuda.addEventListener("click", () => {
      contenidoAyuda.classList.toggle("abierto");
      if (flechaAyuda) flechaAyuda.classList.toggle("rotada");
    });
  }

  const btnAyudaContacto = document.getElementById("btnToggleDocAyudaContacto");
  const contAyudaContacto = document.getElementById("contenidoDocAyudaContacto");
  const flechaContacto = document.getElementById("flechaAyudaContacto");

  if (btnAyudaContacto && contAyudaContacto) {
    btnAyudaContacto.addEventListener("click", () => {
      contAyudaContacto.classList.toggle("abierto");
      if (flechaContacto) flechaContacto.classList.toggle("rotada");
    });
  }

  const btnAyudaDomicilio = document.getElementById("btnToggleDocAyudaDomicilio");
  const contAyudaDomicilio = document.getElementById("contenidoDocAyudaDomicilio");
  const flechaDomicilio = document.getElementById("flechaAyudaDomicilio");

  if (btnAyudaDomicilio && contAyudaDomicilio) {
    btnAyudaDomicilio.addEventListener("click", () => {
      contAyudaDomicilio.classList.toggle("abierto");
      if (flechaDomicilio) flechaDomicilio.classList.toggle("rotada");
    });
  }

  const btnAyudaPredio = document.getElementById("btnToggleDocAyudaPredio");
  const contAyudaPredio = document.getElementById("contenidoDocAyudaPredio");
  const flechaPredio = document.getElementById("flechaAyudaPredio");

  if (btnAyudaPredio && contAyudaPredio) {
    btnAyudaPredio.addEventListener("click", () => {
      contAyudaPredio.classList.toggle("abierto");
      if (flechaPredio) flechaPredio.classList.toggle("rotada");
    });
  }

  const btnAyudaProduccion = document.getElementById("btnToggleDocAyudaProduccion");
  const contAyudaProduccion = document.getElementById("contenidoDocAyudaProduccion");
  const flechaProduccion = document.getElementById("flechaAyudaProduccion");

  if (btnAyudaProduccion && contAyudaProduccion) {
    btnAyudaProduccion.addEventListener("click", () => {
      contAyudaProduccion.classList.toggle("abierto");
      if (flechaProduccion) flechaProduccion.classList.toggle("rotada");
    });
  }

  const btnAyudaMapa = document.getElementById("btnToggleDocAyudaMapa");
  const contAyudaMapa = document.getElementById("contenidoDocAyudaMapa");
  const flechaMapa = document.getElementById("flechaAyudaMapa");

  if (btnAyudaMapa && contAyudaMapa) {
    btnAyudaMapa.addEventListener("click", () => {
      contAyudaMapa.classList.toggle("abierto");
      if (flechaMapa) flechaMapa.classList.toggle("rotada");
    });
  }

  const btnAyudaGeneral = document.getElementById("btnToggleDocAyudaGeneral");
  const contAyudaGeneral = document.getElementById("contenidoDocAyudaGeneral");
  const flechaGeneral = document.getElementById("flechaAyudaGeneral");

  if (btnAyudaGeneral && contAyudaGeneral) {
    btnAyudaGeneral.addEventListener("click", () => {
      contAyudaGeneral.classList.toggle("abierto");
      if (flechaGeneral) flechaGeneral.classList.toggle("rotada");
    });
  }

  // Inicializaciones al cargar
  inicializarCargaDocumentacion();
  actualizarVisibilidadTipoPersona();
  inicializarControlBadges();
  inicializarCascadaDomicilio();
  inicializarPredioYTenencia();
  inicializarRestriccionesCampos();
  precargarBanner();
  actualizarBadgeMapa();
});

// ==============================================================================
// 2. MAPA LEAFLET OFICIAL (ESRI SATÉLITE + MAPA IGN + MULTI-POLÍGONOS Y GPS)
// ==============================================================================
let map;
let capaSatelite, capaIGN;
let poligonosGuardados = []; // Array de { coords: [[lat,lng],...], layer: L.polygon, haForzada: number|null }
let polygonLayer = null;     // Referencia de compatibilidad
let polylineTemporal = null;
let puntosLoteActual = [];
let marcadoresVertices = [];
let marcadorUbicacionGPS = null;
let modoDibujoActivo = false;

document.addEventListener("DOMContentLoaded", () => {
  const contenedorMapa = document.getElementById("mapaLote");
  if (!contenedorMapa) return;

  map = L.map("mapaLote").setView([-28.5, -57.8], 7);

  capaSatelite = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      attribution: "Esri, Maxar, Earthstar Geographics",
      maxZoom: 18,
    },
  ).addTo(map);

  capaIGN = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "Instituto Geográfico Nacional / OSM",
    maxZoom: 18,
  });

  document.getElementById("btnCapaSatelite").addEventListener("click", () => {
    map.removeLayer(capaIGN);
    map.addLayer(capaSatelite);
    document.getElementById("btnCapaSatelite").classList.add("active");
    document.getElementById("btnCapaIGN").classList.remove("active");
  });

  document.getElementById("btnCapaIGN").addEventListener("click", () => {
    map.removeLayer(capaSatelite);
    map.addLayer(capaIGN);
    document.getElementById("btnCapaIGN").classList.add("active");
    document.getElementById("btnCapaSatelite").classList.remove("active");
  });

  // Iniciar dibujo del primer lote
  document.getElementById("btnDibujarLote").addEventListener("click", () => {
    iniciarModoDibujo(false);
  });

  // Agregar un segundo, tercer, etc. lote sin borrar los anteriores
  const btnAgregarOtro = document.getElementById("btnAgregarOtroLote");
  if (btnAgregarOtro) {
    btnAgregarOtro.addEventListener("click", () => {
      iniciarModoDibujo(true);
    });
  }

  map.on("click", (e) => {
    if (modoDibujoActivo) {
      agregarVertice(e.latlng.lat, e.latlng.lng);
    }
  });

  map.on("dblclick", () => {
    if (modoDibujoActivo && puntosLoteActual.length >= 3) {
      cerrarPoligono();
    }
  });

  document
    .getElementById("btnDetectarUbicacion")
    .addEventListener("click", () => {
      if (!navigator.geolocation) {
        alert("Tu dispositivo no soporta geolocalización.");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;

          map.flyTo([lat, lng], 16, { animate: true, duration: 1.5 });

          if (marcadorUbicacionGPS) map.removeLayer(marcadorUbicacionGPS);
          marcadorUbicacionGPS = L.circleMarker([lat, lng], {
            radius: 7,
            color: "#ffffff",
            weight: 2,
            fillColor: "#2563eb",
            fillOpacity: 1,
          })
            .addTo(map)
            .bindPopup("Tu ubicación actual")
            .openPopup();
        },
        (err) => {
          alert("No se pudo detectar la ubicación: " + err.message);
        },
        { enableHighAccuracy: true, timeout: 10000 },
      );
    });

  document
    .getElementById("btnAbrirCargarCoords")
    .addEventListener("click", () => {
      const caja = document.getElementById("cajaCargarCoords");
      caja.style.display = caja.style.display === "none" ? "block" : "none";
    });

  const btnAgregarCoordsExtra = document.getElementById("btnAgregarCoordsExtra");
  if (btnAgregarCoordsExtra) {
    btnAgregarCoordsExtra.addEventListener("click", () => {
      const caja = document.getElementById("cajaCargarCoords");
      document.getElementById("inputCoordenadaCampo").value = "";
      caja.style.display = caja.style.display === "none" ? "block" : "none";
    });
  }

  document.getElementById("btnCancelarCoords").addEventListener("click", () => {
    document.getElementById("cajaCargarCoords").style.display = "none";
  });

  document.getElementById("btnAplicarCoords").addEventListener("click", () => {
    const textoCoords = document
      .getElementById("inputCoordenadaCampo")
      .value.trim();
    const supHa =
      parseFloat(document.getElementById("inputSuperficieLote").value) || 3.5;

    if (!textoCoords) {
      alert("Ingresá al menos una coordenada (latitud, longitud).");
      return;
    }

    const lineas = textoCoords
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (lineas.length === 1) {
      const partes = lineas[0].replace(/[^\d.,-]/g, "").split(",");
      if (partes.length >= 2) {
        const lat = parseFloat(partes[0]);
        const lng = parseFloat(partes[1]);
        if (!isNaN(lat) && !isNaN(lng)) {
          map.setView([lat, lng], 15);
          crearCuadradoAlrededorDePunto(lat, lng, supHa);
          document.getElementById("cajaCargarCoords").style.display = "none";
        } else {
          alert("Coordenada no válida. Ejemplo: -27.4691, -58.8306");
        }
      }
    } else {
      puntosLoteActual = [];
      lineas.forEach((lin) => {
        const p = lin.replace(/[^\d.,-]/g, "").split(",");
        if (p.length >= 2) {
          const lat = parseFloat(p[0]);
          const lng = parseFloat(p[1]);
          if (!isNaN(lat) && !isNaN(lng)) {
            puntosLoteActual.push([lat, lng]);
          }
        }
      });

      if (puntosLoteActual.length >= 3) {
        cerrarPoligono();
        document.getElementById("cajaCargarCoords").style.display = "none";
      } else {
        alert("Se necesitan al menos 3 vértices para formar un lote.");
      }
    }
  });

  document
    .getElementById("btnBorrarDibujo")
    .addEventListener("click", limpiarTodoElMapa);

  const btnAjustar = document.getElementById("btnAjustarEsquinas");
  if (btnAjustar) {
    btnAjustar.addEventListener("click", () => {
      activarVerticesArrastrables();
    });
  }
});

function iniciarModoDibujo(mantenerExistentes = false) {
  if (!mantenerExistentes) {
    limpiarTodoElMapa();
  } else {
    // Limpiar solo marcadores temporales si los hubiera
    if (polylineTemporal) {
      map.removeLayer(polylineTemporal);
      polylineTemporal = null;
    }
    marcadoresVertices.forEach((m) => map.removeLayer(m));
    marcadoresVertices = [];
    puntosLoteActual = [];
  }

  modoDibujoActivo = true;
  const nroLote = poligonosGuardados.length + 1;
  document.getElementById("mapaInstruccion").innerText =
    `Marcando Lote #${nroLote}: hacé clic en el mapa para marcar las esquinas y tocá el primer punto (círculo verde) para cerrarlo.`;

  const contMapa = document.getElementById("mapaLote");
  if (contMapa) contMapa.classList.add("mapa-modo-dibujo");
}

function agregarVertice(lat, lng) {
  if (puntosLoteActual.length >= 3) {
    const primerPunto = puntosLoteActual[0];
    const distancia = map.distance([lat, lng], primerPunto);
    if (distancia < 25) {
      cerrarPoligono();
      return;
    }
  }

  puntosLoteActual.push([lat, lng]);
  const esPrimerPunto = puntosLoteActual.length === 1;

  const marker = L.circleMarker([lat, lng], {
    radius: esPrimerPunto ? 7 : 5,
    color: esPrimerPunto ? "#15803d" : "#f59e0b",
    fillColor: esPrimerPunto ? "#22c55e" : "#fbbf24",
    fillOpacity: 1,
    weight: esPrimerPunto ? 3 : 2,
  }).addTo(map);

  if (esPrimerPunto) {
    marker.bindTooltip("Clic acá para cerrar este lote", {
      permanent: false,
      direction: "top",
    });
    marker.on("click", (ev) => {
      L.DomEvent.stopPropagation(ev);
      if (puntosLoteActual.length >= 3) {
        cerrarPoligono();
      }
    });
  }

  marcadoresVertices.push(marker);

  if (polylineTemporal) map.removeLayer(polylineTemporal);
  polylineTemporal = L.polyline(puntosLoteActual, {
    color: "#f59e0b",
    weight: 2,
    dashArray: "4, 4",
  }).addTo(map);
}

function cerrarPoligono(hectareasForzadas = null) {
  modoDibujoActivo = false;

  const contMapa = document.getElementById("mapaLote");
  if (contMapa) contMapa.classList.remove("mapa-modo-dibujo");

  if (polylineTemporal) {
    map.removeLayer(polylineTemporal);
    polylineTemporal = null;
  }

  marcadoresVertices.forEach((m) => map.removeLayer(m));
  marcadoresVertices = [];

  const nuevoPolyLayer = L.polygon(puntosLoteActual, {
    color: "#fbbf24",
    weight: 3,
    fillColor: "#fef08a",
    fillOpacity: 0.3,
  }).addTo(map);

  poligonosGuardados.push({
    coords: [...puntosLoteActual],
    layer: nuevoPolyLayer,
    haForzada: hectareasForzadas
  });

  puntosLoteActual = [];
  polygonLayer = nuevoPolyLayer;

  // Encuadrar todos los lotes dibujados en pantalla
  const grupoCapas = L.featureGroup(poligonosGuardados.map(p => p.layer));
  map.fitBounds(grupoCapas.getBounds(), { padding: [35, 35] });

  actualizarResumenYCoordenadas();
  activarVerticesArrastrables();
  actualizarBadgeMapa();
}

function crearCuadradoAlrededorDePunto(lat, lng, supHa) {
  const ladoGrados = Math.sqrt(supHa) * 0.0009;
  const dLat = ladoGrados / 2;
  const dLng = ladoGrados / 2;

  puntosLoteActual = [
    [lat + dLat, lng - dLng],
    [lat + dLat, lng + dLng],
    [lat - dLat, lng + dLng],
    [lat - dLat, lng - dLng],
  ];

  cerrarPoligono(supHa);
}

function activarVerticesArrastrables() {
  marcadoresVertices.forEach((m) => map.removeLayer(m));
  marcadoresVertices = [];

  poligonosGuardados.forEach((polyObj, polyIdx) => {
    polyObj.coords.forEach((pt, vertIdx) => {
      const marker = L.marker(pt, { draggable: true }).addTo(map);

      marker.on("drag", (e) => {
        polyObj.coords[vertIdx] = [e.latlng.lat, e.latlng.lng];
        polyObj.haForzada = null;
        polyObj.layer.setLatLngs(polyObj.coords);
        actualizarResumenYCoordenadas();
      });

      marcadoresVertices.push(marker);
    });
  });
}

function actualizarResumenYCoordenadas() {
  const totalLotes = poligonosGuardados.length;
  if (totalLotes === 0) return;

  let haTotales = 0;
  poligonosGuardados.forEach(p => {
    haTotales += p.haForzada !== null ? p.haForzada : calcularHectareas(p.coords);
  });

  const txtCant = document.getElementById("txtCantidadLotes");
  if (txtCant) {
    txtCant.innerText = totalLotes === 1 ? "1 lote marcado" : `${totalLotes} lotes marcados`;
  }

  document.getElementById("txtHectareasCalc").innerText =
    `· ${haTotales.toFixed(1).replace(".", ",")} ha de referencia`;

  document.getElementById("barraHerramientasInicial").style.display = "none";
  document.getElementById("barraHerramientasDibujado").style.display = "flex";
  document.getElementById("txtNotaLote").style.display = "block";
  document.getElementById("mapaInstruccion").innerText =
    "Podés arrastrar las esquinas para ajustar, sumar otro lote separado con «+ Agregar otro lote» o borrar todo.";

  // Si hay 1 lote guarda [[lat,lng],...]; si hay 2 o más guarda [[[lat,lng],...], [[lat,lng],...]]
  const payloadCoords = totalLotes === 1
    ? poligonosGuardados[0].coords
    : poligonosGuardados.map(p => p.coords);

  document.getElementById("coordenadas_lote").value = JSON.stringify(payloadCoords);
}

function calcularHectareas(coords) {
  if (coords.length < 3) return 0;
  let area = 0;
  for (let i = 0; i < coords.length; i++) {
    const j = (i + 1) % coords.length;
    area += coords[i][1] * coords[j][0];
    area -= coords[j][1] * coords[i][0];
  }
  area = Math.abs(area) / 2;
  const metrosCuadrados =
    area * 111320 * (111320 * Math.cos((-28.5 * Math.PI) / 180));
  return metrosCuadrados / 10000;
}

function limpiarTodoElMapa() {
  const contMapa = document.getElementById("mapaLote");
  if (contMapa) contMapa.classList.remove("mapa-modo-dibujo");

  poligonosGuardados.forEach((p) => map.removeLayer(p.layer));
  poligonosGuardados = [];
  polygonLayer = null;

  if (polylineTemporal) map.removeLayer(polylineTemporal);
  polylineTemporal = null;

  marcadoresVertices.forEach((m) => map.removeLayer(m));
  marcadoresVertices = [];
  puntosLoteActual = [];
  modoDibujoActivo = false;

  document.getElementById("barraHerramientasInicial").style.display = "flex";
  document.getElementById("barraHerramientasDibujado").style.display = "none";
  document.getElementById("txtNotaLote").style.display = "none";
  document.getElementById("cajaCargarCoords").style.display = "none";
  document.getElementById("coordenadas_lote").value = "";
  document.getElementById("mapaInstruccion").innerText =
    "Marcar el lote en el mapa es obligatorio para presentar la declaración jurada. Delimitá el contorno con «Dibujar el lote» o «Cargar coordenadas».";
  actualizarBadgeMapa();
}

// ==============================================================================
// CONTROL DE ESTADO OBLIGATORIO PARA EL MAPA
// ==============================================================================
function actualizarBadgeMapa() {
  const badge = document.getElementById("badge-sec-7");
  const inputCoords = document.getElementById("coordenadas_lote");
  if (!badge) return;

  const tieneLote = inputCoords && inputCoords.value && inputCoords.value.trim().length > 5;

  if (tieneLote) {
    badge.className = "status-badge completo";
    badge.innerHTML = `<span class="badge-icon" style="font-weight:900; font-size:11px;">✓</span> <span class="badge-txt">Completo</span>`;
  } else {
    badge.className = "status-badge incompleto";
    badge.innerHTML = `<span class="badge-icon"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><circle cx="4" cy="12" r="3"/><circle cx="12" cy="12" r="3"/><circle cx="20" cy="12" r="3"/></svg></span> <span class="badge-txt">Incompleto</span>`;
  }
}

// ==============================================================================
// HELPER PARA CARGA ASÍNCRONA DE IMÁGENES EN JSPDF
// ==============================================================================
function cargarImagen(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => {
      console.warn("No se pudo cargar la imagen en: " + url);
      resolve(null);
    };
    img.src = url;
  });
}

// ==============================================================================
// 3. GENERADORES DE PDF EN MEMORIA (OPTIMIZADOS CON COMPRESIÓN)
// ==============================================================================

/**
 * Helper para cargar imagen
 */
function cargarImagen(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => {
      console.warn("No se pudo cargar la imagen en: " + url);
      resolve(null);
    };
    img.src = url;
  });
}

/**
 * 3.A. GENERADOR DE DDJJ COMPLETA (A4) - PARA ARCHIVO EN DRIVE
 */
async function generarPdfEnMemoria(data, numComprobante, fechaHoraStr) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true
  });

  let yInicio = 15;
  if (bannerBase64Cached) {
    doc.addImage(bannerBase64Cached, "JPEG", 14, 10, 182, 24);
    yInicio = 38;
  }

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(14, yInicio, 196, yInicio);

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(30, 41, 59);
  doc.text(`Comprobante N°: ${numComprobante}`, 14, yInicio + 6);
  doc.text(`Fecha y Hora: ${fechaHoraStr}`, 196, yInicio + 6, { align: "right" });

  const esJuridica = data.tipo_persona === "Jurídica";
  const nombreProductor = esJuridica ? data.razon_social : data.productor_fisica;
  const cuitProductor = esJuridica ? data.cuit_empresa : data.cuit_fisica;
  const docIdentidad = esJuridica
    ? `Declarante: ${data.declarante_juridica || "-"} (CUIL: ${data.cuil_declarante || "-"})`
    : `${data.tipo_doc || "DNI"}: ${data.num_doc || "-"}`;
  const sexoProductor = esJuridica ? data.sexo_juridica || "-" : data.sexo_fisica || "-";
  const caracterFirma = esJuridica
    ? data.caracter_sociedad === "Otro"
      ? `Otro: ${data.caracter_otro || "-"}`
      : data.caracter_sociedad || "-"
    : "Titular";

  // TABLA 1: DATOS DEL PRODUCTOR Y CONTACTO
  const bodyTabla1 = [
    ["Apellido y Nombre / Razón Social", nombreProductor || "-"],
    ["Tipo de Persona", data.tipo_persona || "Física"],
    ["Documento de Identidad / Declarante", docIdentidad],
    ["Carácter ante la sociedad", caracterFirma],
    ["CUIT / CUIL", cuitProductor || "-"],
    ["Sexo", sexoProductor],
    ["Teléfono Principal", data.telefono1 || "-"],
    ["Correo Electrónico", data.email || "-"],
  ];

  doc.autoTable({
    startY: yInicio + 10,
    margin: { left: 14, right: 14 },
    tableWidth: 182,
    head: [["1. DATOS DEL PRODUCTOR Y CONTACTO", "DETALLE"]],
    body: bodyTabla1,
    theme: "striped",
    headStyles: {
      fillColor: [29, 86, 143],
      fontSize: 7.5,
      textColor: [255, 255, 255],
    },
    styles: { fontSize: 7.5, cellPadding: 1.8, textColor: [46, 45, 44] },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 65 } },
  });

  // TABLA 2: DOMICILIO
  const domCalle = data.domicilio_calle || data.dom_calle_ruta || "-";
  const domMuni = data.domicilio_municipio || data.dom_municipio || "-";
  const domDepto = data.domicilio_depto || data.dom_departamento || "-";
  const domProvPais = `${data.domicilio_provincia || "Corrientes"}, ${data.domicilio_pais || "Argentina"}`;

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 4,
    margin: { left: 14, right: 14 },
    tableWidth: 182,
    head: [["2. DOMICILIO (PARTICULAR O LEGAL)", "DETALLE"]],
    body: [
      ["Tipo de Domicilio", data.domicilio_tipo || "Particular"],
      ["Calle / Ruta y Número", domCalle],
      ["Municipio y Departamento", `${domMuni}, Depto: ${domDepto}`],
      ["Provincia y País", domProvPais],
    ],
    theme: "striped",
    headStyles: {
      fillColor: [29, 86, 143],
      fontSize: 7.5,
      textColor: [255, 255, 255],
    },
    styles: { fontSize: 7.5, cellPadding: 1.8, textColor: [46, 45, 44] },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 65 } },
  });

  // TABLA 3: PREDIO Y PRODUCCIÓN ARROCERA
  let partidasTexto = "-";
  if (Array.isArray(data["partida_numero[]"])) {
    partidasTexto = data["partida_numero[]"].map((p, i) => {
      const sup = (data["partida_superficie[]"] || [])[i] || "0";
      const ten = (data["partida_tenencia[]"] || [])[i] || "-";
      return `Partida: ${p} (${sup} ha, ${ten})`;
    }).join(" | ");
  }

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 4,
    margin: { left: 14, right: 14 },
    tableWidth: 182,
    head: [["3. PREDIO Y PRODUCCIÓN ARROCERA", "VALOR"]],
    body: [
      ["Departamento / Municipio del Predio", `${data.departamento || "-"} / ${data.municipio || "-"}`],
      ["Partidas Inmobiliarias declaradas", partidasTexto],
      ["N° de RENSPA", data.renspa || "No informado"],
      ["Superficie Total Afectada (ha)", `${data.prod_sup_total || 0} ha`],
      [
        "Superficie Sembrada / Regada / Cosechada",
        `Sembrada: ${data.prod_sup_sembrada || 0} ha | Regada: ${data.prod_sup_regada || 0} ha | Cosechada: ${data.prod_sup_cosechada || 0} ha`,
      ],
      [
        "Fecha Inicio Siembra / Campaña",
        `Inicio: ${data.prod_fecha_siembra || "-"} | Campaña: ${data.prod_campana || "-"}`,
      ],
      [
        "Concesión ICAA (Código DEA)",
        `${data.icaa_codigo_completo || "-"} (${data.icaa_tipo_derecho || "-"} - ${data.icaa_fuente_agua || "-"})`,
      ],
      [
        "Coordenadas del Lote (GPS)",
        data.coordenadas_lote ? "Geometría trazada en el mapa" : "No delimitado en mapa",
      ],
    ],
    theme: "striped",
    headStyles: {
      fillColor: [29, 86, 143],
      fontSize: 7.5,
      textColor: [255, 255, 255],
    },
    styles: { fontSize: 7.5, cellPadding: 1.8, textColor: [46, 45, 44] },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 65 } },
  });

  const yLegal = doc.lastAutoTable.finalY + 5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(120, 53, 15);
  const textoLegal =
    "DECLARO BAJO JURAMENTO QUE LOS DATOS CONSIGNADOS PRECEDENTEMENTE SON VERACES Y REFLEJAN LA REALIDAD DEL ESTABLECIMIENTO. ASUMO CONOCER LAS SANCIONES ESPECIFICADAS POR LA LEY QUE ME CORRESPONDE EN CASO DE VERIFICARSE FALSEDAD EN LOS DATOS (ART. 292 Y 293 CÓDIGO PENAL DE LA NACIÓN).";
  doc.text(textoLegal, 14, yLegal, { maxWidth: 182 });

  const dataUri = doc.output("datauristring");
  return dataUri.split(",")[1];
}

/**
 * 3.B. GENERADOR DE COMPROBANTE OFICIAL (A5) - PARA DESCARGA DEL PRODUCTOR
 */
async function generarComprobanteResumen(data, numComprobante, fechaHoraStr) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a5",
    compress: true
  });

  if (bannerBase64Cached) {
    doc.addImage(bannerBase64Cached, "JPEG", 12, 10, 124, 18);
  }

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(12, 32, 136, 32);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text("CONSTANCIA OFICIAL DE RECEPCIÓN", 12, 38);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Fecha y hora: ${fechaHoraStr}`, 12, 42.5);
  doc.text(`Comprobante: ${numComprobante}`, 136, 42.5, { align: "right" });

  const esJuridica = data.tipo_persona === "Jurídica";
  const titular = esJuridica ? (data.razon_social || "-") : (data.productor_fisica || "-");
  const cuit = esJuridica ? (data.cuit_empresa || "-") : (data.cuit_fisica || "-");
  const docIdentidad = esJuridica
    ? `Declarante: ${data.declarante_juridica || "-"} (${data.caracter_sociedad || "Representante"})`
    : `${data.tipo_doc || "DNI"}: ${data.num_doc || "-"}`;
  const ubicacion = `${data.municipio || "-"}, Depto: ${data.departamento || "-"}`;
  const renspa = data.renspa || "No informado";
  const supArroz = `${data.prod_sup_total || 0} ha`;
  const supSembrada = `${data.prod_sup_sembrada || 0} ha`;
  const campana = data.prod_campana || "2026/2027";

  doc.autoTable({
    startY: 46,
    margin: { left: 12, right: 12 },
    tableWidth: 124,
    head: [["NÚMERO DE COMPROBANTE", "ESTADO DEL TRÁMITE"]],
    body: [[numComprobante, "REGISTRADO / EN TRÁMITE"]],
    theme: "plain",
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
      halign: "center",
      cellPadding: 2.2,
    },
    styles: {
      fontSize: 9.5,
      halign: "center",
      fontStyle: "bold",
      textColor: [30, 41, 59],
      cellPadding: 3,
    },
    tableLineColor: [203, 213, 225],
    tableLineWidth: 0.2,
  });

  const bodyDetalle = [
    ["Titular / Razón Social", titular],
    ["CUIT / CUIL", cuit],
    ["Identificación / Declarante", docIdentidad],
    ["Ubicación del Establecimiento", ubicacion],
    ["N° de RENSPA", renspa],
    ["Superficie Afectada al Cultivo", supArroz],
    ["Superficie Sembrada declarada", supSembrada],
    ["Campaña Agrícola", campana]
  ];

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 4,
    margin: { left: 12, right: 12 },
    tableWidth: 124,
    head: [["DATOS PRINCIPALES", "DETALLE REGISTRADO"]],
    body: bodyDetalle,
    theme: "striped",
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 7.5,
      halign: "left",
      cellPadding: 2,
    },
    styles: {
      fontSize: 7.5,
      textColor: [30, 41, 59],
      cellPadding: 2,
    },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 50 },
      1: { cellWidth: 74 }
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    tableLineColor: [203, 213, 225],
    tableLineWidth: 0.2,
  });

  const yPie = doc.lastAutoTable.finalY + 6;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(12, yPie, 124, 18, 1, 1, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(30, 41, 59);
  doc.text("CONSTANCIA DE PRESENTACIÓN ELECTRÓNICA", 15, yPie + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  const textoLegal = "La presente certificación acredita el ingreso de la Declaración Jurada en la base de datos de la Dirección de Economía Agraria según Decreto Ley Nº 212/01. Conserve este comprobante ante cualquier requerimiento administrativo.";
  doc.text(textoLegal, 15, yPie + 9.5, { maxWidth: 118 });

  return doc;
}

/**
 * 3.C. GENERADOR DE CERTIFICADO DE APROBACIÓN (A5) - PARA ARCHIVO EN DRIVE
 */
async function generarPdfAprobacion(data, numComprobante, fechaHoraStr) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a5",
    compress: true
  });

  if (bannerBase64Cached) {
    doc.addImage(bannerBase64Cached, "JPEG", 12, 10, 124, 18);
  }

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(12, 32, 136, 32);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(30, 41, 59);
  doc.text("CERTIFICADO OFICIAL DE APROBACIÓN", 12, 38);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Fecha y hora de emisión: ${fechaHoraStr}`, 12, 42.5);
  doc.text(`Comprobante ref.: ${numComprobante}`, 136, 42.5, { align: "right" });

  // Recuadro Verde Oficial: TRÁMITE APROBADO
  doc.autoTable({
    startY: 46,
    margin: { left: 12, right: 12 },
    tableWidth: 124,
    head: [["RESOLUCIÓN DE CONCESIÓN / BENEFICIO CANON DE AGUA", "ESTADO"]],
    body: [["CERTIFICACIÓN APROBADA - DECRETO LEY Nº 212/01", "TRÁMITE APROBADO"]],
    theme: "plain",
    headStyles: {
      fillColor: [53, 111, 35], // #356F23 Verde institucional Corrientes
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
      halign: "center",
      cellPadding: 2.2,
    },
    styles: {
      fontSize: 9,
      halign: "center",
      fontStyle: "bold",
      textColor: [53, 111, 35],
      cellPadding: 3,
    },
    tableLineColor: [187, 247, 208],
    tableLineWidth: 0.3,
  });

  const esJuridica = data.tipo_persona === "Jurídica";
  const titular = esJuridica ? (data.razon_social || "-") : (data.productor_fisica || "-");
  const cuit = esJuridica ? (data.cuit_empresa || "-") : (data.cuit_fisica || "-");
  const documento = esJuridica ? (data.cuil_declarante || "-") : (data.num_doc || "-");
  const ubicacion = `${data.municipio || "-"}, Depto: ${data.departamento || "-"}`;
  const supAprobada = `${data.prod_sup_total || 0} ha`;
  const campana = data.prod_campana || "2026/2027";
  const codIcaa = data.icaa_codigo_completo || "-";

  const bodyDetalle = [
    ["Titular / Razón Social", titular],
    ["CUIT / CUIL", cuit],
    ["Identificación / Documento", documento],
    ["Ubicación del Establecimiento", ubicacion],
    ["Superficie Arrocera Certificada", supAprobada],
    ["Campaña Agrícola", campana],
    ["Código ICAA Homologado", codIcaa]
  ];

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 4,
    margin: { left: 12, right: 12 },
    tableWidth: 124,
    head: [["CONCEPTO", "DETALLE DE APROBACIÓN"]],
    body: bodyDetalle,
    theme: "striped",
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 7.5,
      halign: "left",
      cellPadding: 2,
    },
    styles: {
      fontSize: 7.5,
      textColor: [30, 41, 59],
      cellPadding: 2,
    },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 50 },
      1: { cellWidth: 74 }
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    tableLineColor: [203, 213, 225],
    tableLineWidth: 0.2,
  });

  const yPie = doc.lastAutoTable.finalY + 6;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(12, yPie, 124, 22, 1, 1, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(30, 41, 59);
  doc.text("CONSTANCIA DE HOMOLOGACIÓN - DIRECCIÓN DE ECONOMÍA AGRARIA", 15, yPie + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  const textoLegal = "Se deja constancia de que la documentación y los datos declarados han sido verificados por el área técnica correspondiente, otorgándose la aprobación para la gestión de los beneficios sobre el canon de agua ante el ICAA.";
  doc.text(textoLegal, 15, yPie + 9.5, { maxWidth: 118 });

  return doc;
}

// ==============================================================================
// GESTIÓN DE ARCHIVOS ADJUNTOS (SECCIÓN 8: DOCUMENTACIÓN)
// ==============================================================================
let archivosDocumentacionSeleccionados = [];
const MAX_PESO_TOTAL_BYTES = 25 * 1024 * 1024; // 25 MB

function inicializarCargaDocumentacion() {
  const inputArchivos = document.getElementById("inputArchivosDoc");
  if (!inputArchivos) return;

  inputArchivos.addEventListener("change", (e) => {
    const nuevos = Array.from(e.target.files || []);
    if (nuevos.length === 0) return;

    let pesoAcumulado = archivosDocumentacionSeleccionados.reduce((acc, f) => acc + f.size, 0);

    for (const file of nuevos) {
      if (pesoAcumulado + file.size > MAX_PESO_TOTAL_BYTES) {
        alert(`El archivo "${file.name}" supera el límite total permitido de 25 MB. Podés quitar algún archivo o comprimirlo antes de subir.`);
        break;
      }
      // Evitar duplicados exactos
      const yaExiste = archivosDocumentacionSeleccionados.some(f => f.name === file.name && f.size === file.size);
      if (!yaExiste) {
        archivosDocumentacionSeleccionados.push(file);
        pesoAcumulado += file.size;
      }
    }

    inputArchivos.value = ""; // Permite volver a elegir más archivos luego
    renderizarListaArchivos();
  });
}

function renderizarListaArchivos() {
  const contenedor = document.getElementById("listaArchivosAdjuntos");
  const ul = document.getElementById("ulArchivosAdjuntos");
  const txtPeso = document.getElementById("pesoTotalArchivos");
  const badge = document.getElementById("badge-sec-8");

  if (!contenedor || !ul) return;

  if (archivosDocumentacionSeleccionados.length === 0) {
    contenedor.style.display = "none";
    ul.innerHTML = "";
    if (badge) {
      badge.className = "status-badge completo";
      badge.innerHTML = `<span class="badge-icon" style="font-weight:900; font-size:11px;">✓</span> <span class="badge-txt">Opcional</span>`;
    }
    return;
  }

  contenedor.style.display = "block";
  const pesoTotal = archivosDocumentacionSeleccionados.reduce((acc, f) => acc + f.size, 0);
  const mbStr = (pesoTotal / (1024 * 1024)).toFixed(2);
  if (txtPeso) txtPeso.innerText = `${mbStr} MB / 25 MB`;

  if (badge) {
    badge.className = "status-badge completo";
    badge.innerHTML = `<span class="badge-icon" style="font-weight:900; font-size:11px;">✓</span> <span class="badge-txt">${archivosDocumentacionSeleccionados.length} archivo(s)</span>`;
  }

  ul.innerHTML = archivosDocumentacionSeleccionados.map((file, idx) => {
    const sizeKb = file.size > 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.round(file.size / 1024)} KB`;

    return `
      <li style="display:flex; justify-content:space-between; align-items:center; background:#f8fafc; border:1px solid #e2e8f0; padding:7px 12px; border-radius:6px; font-size:0.83rem;">
        <span style="color:#1e293b; font-weight:500; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:75%;">
          📎 ${file.name} <span style="color:#64748b; font-size:0.76rem;">(${sizeKb})</span>
        </span>
        <button type="button" onclick="quitarArchivoDocumentacion(${idx})" style="background:#fee2e2; color:#b91c1c; border:none; border-radius:4px; padding:3px 8px; font-size:0.75rem; font-weight:700; cursor:pointer;">
          Quitar
        </button>
      </li>
    `;
  }).join("");
}

window.quitarArchivoDocumentacion = function (index) {
  archivosDocumentacionSeleccionados.splice(index, 1);
  renderizarListaArchivos();
};

function convertirArchivoABase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(",")[1];
      resolve({
        nombre: file.name,
        mimeType: file.type || "application/octet-stream",
        base64: base64
      });
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

// ==============================================================================
// 4. ENVÍO DEL FORMULARIO Y CONSUMO DE API APPS SCRIPT
// ==============================================================================
document.getElementById("arrozForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  // 1. Verificación global de todas las secciones antes de enviar (Secciones 1 a 6)
  const secciones = [
    { sec: document.getElementById("sec-1"), badge: "badge-sec-1" },
    { sec: document.getElementById("sec-2"), badge: "badge-sec-2" },
    { sec: document.getElementById("sec-3"), badge: "badge-sec-3" },
    { sec: document.getElementById("sec-4"), badge: "badge-sec-4" },
    { sec: document.getElementById("sec-5"), badge: "badge-sec-5" },
    { sec: document.getElementById("sec-6"), badge: "badge-sec-6" },
  ];

  let hayErrores = false;
  secciones.forEach(({ sec, badge }) => {
    if (sec && typeof validarSeccion === "function" && !validarSeccion(sec, badge)) {
      hayErrores = true;
    }
  });

  // Verificación obligatoria de la Sección 7 (Mapa)
  const inputCoordsLote = document.getElementById("coordenadas_lote");
  const tieneLoteTrazado = inputCoordsLote && inputCoordsLote.value && inputCoordsLote.value.trim().length > 5;
  if (!tieneLoteTrazado) {
    hayErrores = true;
    actualizarBadgeMapa();
  }

  if (hayErrores) {
    alert("Por favor revisá los campos señalados con error o incompletos. Recordá que marcar o cargar las coordenadas del lote en el mapa es obligatorio.");
    return;
  }

  const btn = document.getElementById("btnSubmit");
  btn.disabled = true;
  btn.innerText = "Registrando y enviando declaración...";

  const form = e.target;
  const formData = new FormData(form);
  const data = {};

  // 2. Captura segura de campos múltiples (Partidas dinámicas)
  data["partida_numero[]"] = formData.getAll("partida_numero[]");
  data["partida_superficie[]"] = formData.getAll("partida_superficie[]");
  data["partida_tenencia[]"] = formData.getAll("partida_tenencia[]");

  // Captura de campos simples
  for (let [key, val] of formData.entries()) {
    if (!key.endsWith("[]")) {
      data[key] = val;
    }
  }

  // REGLA ESTRICTA ICAA: Concesión=1, Permiso=2 | Superficial=01, Subterráneo=02
  const tipoDerecho = (data.icaa_tipo_derecho || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const fuenteAgua = (data.icaa_fuente_agua || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const numSolo = (data.icaa_num_expediente || "").replace(/\D/g, "").slice(0, 3);

  let digitoTipo = "";
  if (tipoDerecho === "concesion") digitoTipo = "1";
  else if (tipoDerecho === "permiso") digitoTipo = "2";

  let digitoFuente = "";
  if (fuenteAgua === "superficial") digitoFuente = "01";
  else if (fuenteAgua === "subterraneo") digitoFuente = "02";

  if (digitoTipo && digitoFuente && numSolo.length > 0) {
    data.icaa_codigo_completo = `${digitoTipo}${digitoFuente}${numSolo.padStart(3, "0")}`;
  } else {
    data.icaa_codigo_completo = "No hallado";
  }

  // 3. Generación de Comprobante oficial: 6 números + 1 letra (ej: 640771H)
  const numRandom = Math.floor(100000 + Math.random() * 900000);
  const letrasValidas = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const letraRandom = letrasValidas.charAt(Math.floor(Math.random() * letrasValidas.length));
  const numComprobante = `${numRandom}${letraRandom}`;

  const ahora = new Date();
  const fechaHoraStr =
    ahora.toLocaleDateString("es-AR") +
    " " +
    ahora.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });

  data.comprobante = numComprobante;
  data.fecha_presentacion = fechaHoraStr;

  // Helpers para normalización de nombres de archivo
  const limpiarTexto = (str) => {
    return (str || "")
      .toString()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  };

  const formatearNombre = (str) => {
    return limpiarTexto(str)
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  const sanitizar = (str) => {
    return limpiarTexto(str)
      .replace(/[^a-zA-Z0-9]/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");
  };

  const dia = String(ahora.getDate()).padStart(2, "0");
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const anio = ahora.getFullYear();
  const fechaHoyStr = `${dia}-${mes}-${anio}`;

  const esJuridica = data.tipo_persona === "Jurídica";
  const sujeto = esJuridica ? (data.razon_social || "Empresa") : (data.productor_fisica || "Productor");
  const documento = esJuridica ? (data.cuit_empresa || "") : (data.num_doc || data.cuit_fisica || "");
  const muni = data.municipio || "Municipio";
  const depto = data.departamento || "Depto";

  // Nomenclatura simétrica oficial:
  // [TIPO]_[COMPROBANTE]_[TITULAR]_[DOC]_[MUNICIPIO]_[DEPTO]_[FECHA].pdf
  const titularSlug = formatearNombre(sujeto);
  const docSlug = sanitizar(documento);
  const muniSlug = sanitizar(muni);
  const deptoSlug = sanitizar(depto);

  const baseNombre = `${numComprobante}_${titularSlug}_${docSlug}_${muniSlug}_${deptoSlug}_${fechaHoyStr}`;
  const nombreArchivoDDJJ = `DDJJ_${baseNombre}.pdf`;
  const nombreArchivoComprobante = `COMPROBANTE_${baseNombre}.pdf`;
  const nombreArchivoAprobacion = `APROBACION_${baseNombre}.pdf`;

  // 4. Generación ultra veloz en paralelo de los 3 PDFs
  let pdfBase64 = null;
  let comprobantePdfBase64 = null;
  let aprobacionPdfBase64 = null;
  let docComprobanteObj = null;

  try {
    const [ddjjRes, compDoc, aprobDoc] = await Promise.all([
      typeof generarPdfEnMemoria === "function" ? generarPdfEnMemoria(data, numComprobante, fechaHoraStr) : null,
      typeof generarComprobanteResumen === "function" ? generarComprobanteResumen(data, numComprobante, fechaHoraStr) : null,
      typeof generarPdfAprobacion === "function" ? generarPdfAprobacion(data, numComprobante, fechaHoraStr) : null
    ]);

    pdfBase64 = ddjjRes;

    if (compDoc) {
      docComprobanteObj = compDoc;
      const dataUriComp = compDoc.output("datauristring");
      comprobantePdfBase64 = dataUriComp.split(",")[1];
    }

    if (aprobDoc) {
      const dataUriAprob = aprobDoc.output("datauristring");
      aprobacionPdfBase64 = dataUriAprob.split(",")[1];
    }
  } catch (errPdf) {
    console.warn("Error generando archivos PDF en memoria:", errPdf);
  }

  // 4.B. Procesar archivos adjuntos de Documentación (si el productor cargó alguno)
  let archivosAdjuntosPayload = [];
  if (archivosDocumentacionSeleccionados.length > 0) {
    btn.innerText = `Subiendo documentación (${archivosDocumentacionSeleccionados.length} archivo/s)...`;
    try {
      archivosAdjuntosPayload = await Promise.all(
        archivosDocumentacionSeleccionados.map(file => convertirArchivoABase64(file))
      );
    } catch (errFiles) {
      console.error("Error procesando archivos adjuntos:", errFiles);
      alert("Hubo un problema leyendo uno de los archivos adjuntos. Verificá que no estén dañados.");
      btn.disabled = false;
      btn.innerText = "Presentar Declaración Jurada";
      return;
    }
  }

  const payload = {
    ...data,
    nombre_archivo_ddjj: nombreArchivoDDJJ,
    pdfBase64: pdfBase64,
    nombre_archivo_comprobante: nombreArchivoComprobante,
    comprobantePdfBase64: comprobantePdfBase64,
    nombre_archivo_aprobacion: nombreArchivoAprobacion,
    aprobacionPdfBase64: aprobacionPdfBase64,
    nombre_carpeta_documentacion: baseNombre,
    archivos_documentacion: archivosAdjuntosPayload
  };

  // 5. Envío al backend de Google Apps Script
  try {
    const res = await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify(payload)
    });

    const resultado = await res.json();

    if (resultado.status === "error") {
      throw new Error(resultado.message || "Error informado por el servidor");
    }

    // --- PANTALLA DE ÉXITO ---
    form.style.display = "none";

    const cajaAyudaGeneral = document.getElementById("boxDocAyudaGeneral");
    if (cajaAyudaGeneral) cajaAyudaGeneral.style.display = "none";

    const lineaHeader = document.getElementById("lineaHeader");
    if (lineaHeader) lineaHeader.style.display = "none";

    const bloqueTituloHeader = document.getElementById("bloqueTituloHeader");
    if (bloqueTituloHeader) bloqueTituloHeader.style.display = "none";

    const seccionHeaderCard = document.querySelector(".seccion-header-card");
    if (seccionHeaderCard) seccionHeaderCard.style.paddingBottom = "0px";

    const msg = document.getElementById("mensajeExito");
    const txtComp = document.getElementById("txtComprobante");

    if (txtComp) {
      txtComp.innerText = `N° de Comprobante: ${numComprobante}`;
      txtComp.style.fontSize = "22px";
      txtComp.style.fontWeight = "700";
      txtComp.style.color = "#111827";

      let contenedorAccion = document.getElementById("contenedorAccionComprobante");
      if (!contenedorAccion) {
        contenedorAccion = document.createElement("div");
        contenedorAccion.id = "contenedorAccionComprobante";
        contenedorAccion.style.margin = "20px 0 14px 0";
        contenedorAccion.style.textAlign = "center";

        const btnDescargar = document.createElement("button");
        btnDescargar.type = "button";
        btnDescargar.id = "btnDescargarComprobante";
        btnDescargar.style.cssText = `
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          background-color: #0b2c5b;
          color: #ffffff;
          padding: 12px 28px;
          font-size: 15px;
          font-weight: 600;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          box-shadow: 0 4px 6px -1px rgba(11, 44, 91, 0.2);
          transition: background-color 0.2s ease;
        `;

        btnDescargar.onmouseenter = () => btnDescargar.style.backgroundColor = "#081f42";
        btnDescargar.onmouseleave = () => btnDescargar.style.backgroundColor = "#0b2c5b";

        btnDescargar.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          Descargar Comprobante
        `;

        btnDescargar.onclick = () => {
          try {
            if (docComprobanteObj) {
              docComprobanteObj.save(nombreArchivoComprobante);
            } else if (comprobantePdfBase64) {
              const link = document.createElement("a");
              link.href = "data:application/pdf;base64," + comprobantePdfBase64;
              link.download = nombreArchivoComprobante;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }
          } catch (e) {
            console.error("Error al descargar comprobante:", e);
            alert("No se pudo procesar la descarga en este momento.");
          }
        };

        const alertaRoja = document.createElement("p");
        alertaRoja.id = "alertaGuardarComprobante";
        alertaRoja.style.cssText = `
          color: #dc2626;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.5px;
          margin-top: 14px;
          margin-bottom: 0;
          text-transform: uppercase;
        `;
        alertaRoja.innerText = "¡MUY IMPORTANTE: GUARDAR N° DE COMPROBANTE!";

        contenedorAccion.appendChild(btnDescargar);
        contenedorAccion.appendChild(alertaRoja);
        txtComp.insertAdjacentElement("afterend", contenedorAccion);
      }
    }

    if (msg) msg.style.display = "block";
    window.scrollTo({ top: 0, behavior: "smooth" });

  } catch (error) {
    console.error("Error al enviar la declaración:", error);
    alert("Ocurrió un error al registrar la presentación. Por favor verificá tu conexión e intentalo nuevamente.");
    btn.disabled = false;
    btn.innerText = "Presentar Declaración Jurada";
  }
});

// ==============================================================================
// 5. VALIDACIÓN EN TIEMPO REAL Y CONTROL DE BADGES POR SECCIÓN
// ==============================================================================
function validarSeccion(sectionElement, badgeId) {
  const badge = document.getElementById(badgeId);
  if (!sectionElement || !badge) return false;

  const inputs = Array.from(
    sectionElement.querySelectorAll("input, select, textarea"),
  ).filter(
    (el) => el.type !== "hidden" && el.offsetParent !== null && !el.disabled,
  );

  let tieneError = false;
  let tieneCamposVacios = false;
  let camposRequeridosContados = 0;
  let camposCompletosContados = 0;

  for (const input of inputs) {
    const val = input.value ? input.value.trim() : "";

    if (input.required) {
      camposRequeridosContados++;
      if (!val) {
        tieneCamposVacios = true;
      } else {
        camposCompletosContados++;
      }
    }

    if (val && !input.checkValidity()) {
      tieneError = true;
      break;
    }

    if (input.classList.contains("input-cuit") && val) {
      const limpio = val.replace(/\D/g, "");
      if (limpio.length !== 11 || !validarAlgoritmoCUIT(limpio)) {
        tieneError = true;
        break;
      }
    }

    if (input.id === "num_doc" && val) {
      const selectTipoDoc = document.getElementById("tipo_doc");
      const tipo = selectTipoDoc ? selectTipoDoc.value : "DNI";
      const numValor = parseInt(val, 10);

      if (tipo === "LC" || tipo === "LE") {
        if (!/^\d{6,7}$/.test(val) || numValor >= 10000000) {
          tieneError = true;
          break;
        }
      } else {
        if (!/^\d{7,8}$/.test(val)) {
          tieneError = true;
          break;
        }
      }
    }

    if (input.type === "email" && val) {
      if (!validarFormatoEmail(val)) {
        tieneError = true;
        break;
      }
    }

    if ((input.type === "tel" || input.name?.includes("telefono")) && val) {
      if (!validarFormatoTelefono(val)) {
        tieneError = true;
        break;
      }
    }

    if (input.classList.contains("input-partida") && val) {
      if (!/^[A-ZÑ]\d\s\d{6}-[1-3]$/i.test(val)) {
        tieneError = true;
        break;
      }
    }

    if (input.id === "renspa" && val) {
      if (!/^04\.\d{3}\.\d{1}\.\d{5}\/\d{2}$/.test(val)) {
        tieneError = true;
        break;
      }
    }
  }

  if (
    camposRequeridosContados > 0 &&
    camposCompletosContados < camposRequeridosContados
  ) {
    tieneCamposVacios = true;
  }

  const iconoPuntos = `<span class="badge-icon"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><circle cx="4" cy="12" r="3"/><circle cx="12" cy="12" r="3"/><circle cx="20" cy="12" r="3"/></svg></span>`;
  const iconoExclamacion = `<span class="badge-icon" style="font-weight:900; font-size:11px;">!</span>`;
  const iconoCheck = `<span class="badge-icon" style="font-weight:900; font-size:11px;">✓</span>`;

  if (tieneError) {
    badge.className = "status-badge error";
    badge.innerHTML = `${iconoExclamacion} <span class="badge-txt">Con errores</span>`;
    return false;
  } else if (tieneCamposVacios || camposRequeridosContados === 0) {
    badge.className = "status-badge incompleto";
    badge.innerHTML = `${iconoPuntos} <span class="badge-txt">Incompleto</span>`;
    return false;
  } else {
    badge.className = "status-badge completo";
    badge.innerHTML = `${iconoCheck} <span class="badge-txt">Completo</span>`;
    return true;
  }
}

function inicializarControlBadges() {
  const secciones = [
    { sec: document.getElementById("sec-1"), badge: "badge-sec-1" },
    { sec: document.getElementById("sec-2"), badge: "badge-sec-2" },
    { sec: document.getElementById("sec-3"), badge: "badge-sec-3" },
    { sec: document.getElementById("sec-4"), badge: "badge-sec-4" },
    { sec: document.getElementById("sec-5"), badge: "badge-sec-5" },
    { sec: document.getElementById("sec-6"), badge: "badge-sec-6" }
  ];

  secciones.forEach(({ sec, badge }) => {
    if (!sec) return;

    sec.addEventListener("input", () => validarSeccion(sec, badge));
    sec.addEventListener("change", () => validarSeccion(sec, badge));

    validarSeccion(sec, badge);
  });
}

// ==============================================================================
// 6. LÓGICA DE CÓDIGO ICAA (6 DÍGITOS)
// ==============================================================================
const selIcaaTipo = document.getElementById("icaa_tipo_derecho");
const selIcaaFuente = document.getElementById("icaa_fuente_agua");
const inputIcaaNum = document.getElementById("icaa_num_expediente");
const hiddenIcaaCodigo = document.getElementById("icaa_codigo_completo");

function actualizarCodigoIcaa() {
  if (!inputIcaaNum) return;

  // 1. Limitar solo números (máximo 3 dígitos)
  let valNum = inputIcaaNum.value.replace(/\D/g, "").slice(0, 3);

  // 2. Si tiene contenido, rellenar con ceros a 3 dígitos (ej: 24 -> 024)
  if (valNum.length > 0) {
    valNum = valNum.padStart(3, "0");
  }
  inputIcaaNum.value = valNum;

  // 3. Normalizar valores para evitar fallos por tildes o mayúsculas
  const tipoVal = selIcaaTipo ? selIcaaTipo.value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "";
  const fuenteVal = selIcaaFuente ? selIcaaFuente.value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "";

  // Concesión = 1 | Permiso = 2
  let codTipo = "";
  if (tipoVal === "concesion") codTipo = "1";
  else if (tipoVal === "permiso") codTipo = "2";

  // Superficial = 01 | Subterráneo = 02
  let codFuente = "";
  if (fuenteVal === "superficial") codFuente = "01";
  else if (fuenteVal === "subterraneo") codFuente = "02";

  // 4. Si están los 3 datos listos genera los 6 dígitos exactos. Si falta el número, pone "No hallado"
  if (codTipo && codFuente && valNum.length === 3) {
    if (hiddenIcaaCodigo) hiddenIcaaCodigo.value = `${codTipo}${codFuente}${valNum}`;
  } else {
    if (hiddenIcaaCodigo) hiddenIcaaCodigo.value = "No hallado";
  }

  // Revalidar el badge de la sección 6
  const sec6 = document.getElementById("sec-6");
  if (sec6 && typeof validarSeccion === "function") {
    validarSeccion(sec6, "badge-sec-6");
  }
}

if (inputIcaaNum) {
  inputIcaaNum.addEventListener("blur", actualizarCodigoIcaa);
  inputIcaaNum.addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 3);
  });
}

if (selIcaaTipo) selIcaaTipo.addEventListener("change", actualizarCodigoIcaa);
if (selIcaaFuente) selIcaaFuente.addEventListener("change", actualizarCodigoIcaa);

const btnToggleDocAyudaIcaa = document.getElementById("btnToggleDocAyudaIcaa");
const contenidoDocAyudaIcaa = document.getElementById("contenidoDocAyudaIcaa");
const flechaAyudaIcaa = document.getElementById("flechaAyudaIcaa");

if (btnToggleDocAyudaIcaa && contenidoDocAyudaIcaa) {
  btnToggleDocAyudaIcaa.addEventListener("click", () => {
    const abierto = contenidoDocAyudaIcaa.classList.toggle("abierto");
    if (flechaAyudaIcaa) flechaAyudaIcaa.classList.toggle("rotada", abierto);
  });
}

// ==============================================================================
// 7. BASE DE DATOS GEOGRÁFICA Y CASCADA DINÁMICA DE DOMICILIO
// ==============================================================================
const PAISES_MUNDO = [
  "Afganistán", "Albania", "Alemania", "Andorra", "Angola", "Antigua y Barbuda",
  "Arabia Saudita", "Argelia", "Argentina", "Armenia", "Australia", "Austria",
  "Azerbaiyán", "Bahamas", "Bangladés", "Barbados", "Baréin", "Bélgica", "Belice",
  "Benín", "Bielorrusia", "Birmania", "Bolivia", "Bosnia y Herzegovina", "Botsuana",
  "Brasil", "Brunéi", "Bulgaria", "Burkina Faso", "Burundi", "Bután", "Cabo Verde",
  "Camboya", "Camerún", "Canadá", "Catar", "Chad", "Chile", "China", "Chipre",
  "Colombia", "Comoras", "Corea del Norte", "Corea del Sur", "Costa de Marfil",
  "Costa Rica", "Croacia", "Cuba", "Dinamarca", "Dominica", "Ecuador", "Egipto",
  "El Salvador", "Emiratos Árabes Unidos", "Eritrea", "Eslovaquia", "Eslovenia",
  "España", "Estados Unidos", "Estonia", "Esuatini", "Etiopía", "Filipinas",
  "Finlandia", "Fiyi", "Francia", "Gabón", "Gambia", "Georgia", "Ghana", "Granada",
  "Grecia", "Guatemala", "Guinea", "Guinea-Bisáu", "Guinea Ecuatorial", "Guyana",
  "Haití", "Honduras", "Hungría", "India", "Indonesia", "Irak", "Irán", "Irlanda",
  "Islandia", "Islas Marshall", "Islas Salomón", "Israel", "Italia", "Jamaica",
  "Japón", "Jordania", "Kazajistán", "Kenia", "Kirguistán", "Kiribati", "Kuwait",
  "Laos", "Lesoto", "Letonia", "Líbano", "Liberia", "Libia", "Liechtenstein",
  "Lituania", "Luxemburgo", "Macedonia del Norte", "Madagascar", "Malasia",
  "Malaui", "Maldivas", "Malí", "Malta", "Marruecos", "Mauricio", "Mauritania",
  "México", "Micronesia", "Moldavia", "Mónaco", "Mongolia", "Montenegro",
  "Mozambique", "Namibia", "Nauru", "Nepal", "Nicaragua", "Níger", "Nigeria",
  "Noruega", "Nueva Zelanda", "Omán", "Países Bajos", "Pakistán", "Palaos",
  "Panamá", "Papúa Nueva Guinea", "Paraguay", "Perú", "Polonia", "Portugal",
  "Reino Unido", "República Centroafricana", "República Checa",
  "República del Congo", "República Democrática del Congo", "República Dominicana",
  "Ruanda", "Rumania", "Rusia", "Samoa", "San Cristóbal y Nieves", "San Marino",
  "San Vicente y las Granadinas", "Santa Lucía", "Santo Tomé y Príncipe", "Senegal",
  "Serbia", "Seychelles", "Sierra Leona", "Singapur", "Siria", "Somalia",
  "Sri Lanka", "Sudáfrica", "Sudán", "Sudán del Sur", "Suecia", "Suiza", "Surinam",
  "Tailandia", "Tanzania", "Tayikistán", "Timor Oriental", "Togo", "Tonga",
  "Trinidad y Tobago", "Túnez", "Turkmenistán", "Turquía", "Tuvalu", "Ucrania",
  "Uganda", "Uruguay", "Uzbekistán", "Vanuatu", "Vaticano", "Venezuela",
  "Vietnam", "Yemen", "Yibuti", "Zambia", "Zimbabue",
];

const PROVINCIAS_ARG = [
  "Buenos Aires", "Ciudad Autónoma de Buenos Aires", "Catamarca", "Chaco",
  "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy",
  "La Pampa", "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro",
  "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe",
  "Santiago del Estero", "Tierra del Fuego", "Tucumán",
];

const DEPTOS_Y_MUNICIPIOS_CORRIENTES = {
  "Bella Vista": ["Bella Vista", "Tres de Abril"],
  "Berón de Astrada": ["Berón de Astrada"],
  Capital: ["Corrientes", "Riachuelo"],
  Concepción: ["Concepción del Yaguareté Corá", "Santa Rosa", "Tabay", "Tatacuá"],
  "Curuzú Cuatiá": ["Cazadores Correntinos", "Curuzú Cuatiá", "Perugorría"],
  Empedrado: ["El Sombrero", "Empedrado", "Manuel Derqui"],
  Esquina: ["Esquina", "Malvinas", "Pueblo Libertador"],
  "General Alvear": ["Alvear", "Torrent"],
  "General Paz": ["Caá Catí", "Itá Ibaté", "Lomas de Vallejos", "Palmar Grande"],
  Goya: ["Colonia Carolina", "Goya", "San Isidro"],
  Itatí: ["Itatí", "Ramada Paso"],
  Ituzaingó: ["Colonia Liebig", "Ituzaingó", "San Antonio de Apipé", "San Carlos", "Villa Olivari"],
  Lavalle: ["Cecilio Echavarría", "Cruz de los Milagros", "Gobernador Martínez", "Lavalle", "Santa Lucía", "Yataytí Calle"],
  Mburucuyá: ["Mburucuyá"],
  Mercedes: ["Felipe Yofré", "Mariano I. Loza", "Mercedes"],
  "Monte Caseros": ["Colonia Libertad", "Juan Pujol", "Mocoretá", "Monte Caseros"],
  "Paso de los Libres": ["Bonpland", "Parada Pucheta", "Paso de los Libres", "Tapebicuá"],
  Saladas: ["Pago de los Deseos", "Saladas", "San Lorenzo"],
  "San Cosme": ["Paso de la Patria", "San Cosme", "Santa Ana de los Guácaras"],
  "San Luis del Palmar": ["Herlitzka", "San Luis del Palmar"],
  "San Martín": ["Colonia Carlos Pellegrini", "Guaviraví", "La Cruz", "Yapeyú"],
  "San Miguel": ["El Caimán", "Loreto", "San Miguel"],
  "San Roque": ["9 de Julio", "Chavarría", "Colonia Pando", "Mantilla", "San Roque"],
  "Santo Tomé": ["Garaví", "Garruchos", "Gobernador Virasoro", "Santo Tomé"],
  Sauce: ["Sauce"],
};

function inicializarCascadaDomicilio() {
  const selectPais = document.getElementById("domicilio_pais");
  if (!selectPais) return;

  selectPais.innerHTML = "";
  PAISES_MUNDO.sort((a, b) => a.localeCompare("es")).forEach((pais) => {
    const opt = document.createElement("option");
    opt.value = pais;
    opt.textContent = pais;
    if (pais === "Argentina") opt.selected = true;
    selectPais.appendChild(opt);
  });

  const contProv = document.getElementById("contenedor_provincia");
  const contDepto = document.getElementById("contenedor_depto");
  const contMuni = document.getElementById("contenedor_municipio");

  function configurarCamposSegunPais() {
    const esArg = selectPais.value === "Argentina";

    if (esArg) {
      contProv.innerHTML = `<label for="domicilio_provincia">Provincia</label><select name="domicilio_provincia" id="domicilio_provincia" required></select>`;
      const selProv = document.getElementById("domicilio_provincia");

      PROVINCIAS_ARG.sort((a, b) => a.localeCompare("es")).forEach((p) => {
        const opt = document.createElement("option");
        opt.value = p;
        opt.textContent = p;
        if (p === "Corrientes") opt.selected = true;
        selProv.appendChild(opt);
      });

      configurarCamposSegunProvincia();
      selProv.addEventListener("change", configurarCamposSegunProvincia);
    } else {
      contProv.innerHTML = `<label for="domicilio_provincia">Provincia / Estado / Región</label><input type="text" name="domicilio_provincia" id="domicilio_provincia" required>`;
      contDepto.innerHTML = `<label for="domicilio_depto">Departamento / Condado</label><input type="text" name="domicilio_depto" id="domicilio_depto" required>`;
      contMuni.innerHTML = `<label for="domicilio_municipio">Municipio / Ciudad</label><input type="text" name="domicilio_municipio" id="domicilio_municipio" required>`;

      const sec3 = document.getElementById("sec-3");
      if (sec3) validarSeccion(sec3, "badge-sec-3");
    }
  }

  function configurarCamposSegunProvincia() {
    const selProv = document.getElementById("domicilio_provincia");
    const esCorrientes = selProv && selProv.value === "Corrientes";

    if (esCorrientes) {
      contDepto.innerHTML = `<label for="domicilio_depto">Departamento</label><select name="domicilio_depto" id="domicilio_depto" required></select>`;
      const selDepto = document.getElementById("domicilio_depto");

      const optVacia = document.createElement("option");
      optVacia.value = "";
      optVacia.textContent = "Seleccionar...";
      selDepto.appendChild(optVacia);

      Object.keys(DEPTOS_Y_MUNICIPIOS_CORRIENTES)
        .sort((a, b) => a.localeCompare("es"))
        .forEach((depto) => {
          const opt = document.createElement("option");
          opt.value = depto;
          opt.textContent = depto;
          selDepto.appendChild(opt);
        });

      contMuni.innerHTML = `<label for="domicilio_municipio">Municipio</label><select name="domicilio_municipio" id="domicilio_municipio" required><option value="">Elegir departamento primero...</option></select>`;
      const selMuni = document.getElementById("domicilio_municipio");

      selDepto.addEventListener("change", () => {
        const deptoElegido = selDepto.value;
        selMuni.innerHTML = "";

        if (deptoElegido && DEPTOS_Y_MUNICIPIOS_CORRIENTES[deptoElegido]) {
          const optDef = document.createElement("option");
          optDef.value = "";
          optDef.textContent = "Seleccionar...";
          selMuni.appendChild(optDef);

          DEPTOS_Y_MUNICIPIOS_CORRIENTES[deptoElegido].forEach((muni) => {
            const opt = document.createElement("option");
            opt.value = muni;
            opt.textContent = muni;
            selMuni.appendChild(opt);
          });
        } else {
          const optNone = document.createElement("option");
          optNone.value = "";
          optNone.textContent = "Elegir departamento primero...";
          selMuni.appendChild(optNone);
        }

        const sec3 = document.getElementById("sec-3");
        if (sec3) validarSeccion(sec3, "badge-sec-3");
      });
    } else {
      contDepto.innerHTML = `<label for="domicilio_depto">Departamento / Partido</label><input type="text" name="domicilio_depto" id="domicilio_depto" required>`;
      contMuni.innerHTML = `<label for="domicilio_municipio">Municipio / Localidad</label><input type="text" name="domicilio_municipio" id="domicilio_municipio" required>`;
    }

    const sec3 = document.getElementById("sec-3");
    if (sec3) validarSeccion(sec3, "badge-sec-3");
  }

  selectPais.addEventListener("change", configurarCamposSegunPais);
  configurarCamposSegunPais();
}

// ==============================================================================
// MAPEOS OFICIALES: CATASTRO Y RENSPA SENASA CORRIENTES
// ==============================================================================
const CODIGOS_CATASTRO_CORRIENTES = {
  Alvear: { Alvear: "T2", Torrent: "T6", "Estación Torrent": "T6" },
  "General Alvear": { Alvear: "T2", Torrent: "T6", "Estación Torrent": "T6" },
  "Bella Vista": { "Bella Vista": "B1", "Tres de Abril": "B2" },
  "Berón de Astrada": { "Berón de Astrada": "C1" },
  Capital: { Capital: "A1", Corrientes: "A1", Riachuelo: "A2" },
  Concepción: { "Concepción del Yaguareté Corá": "D1", Concepción: "D1", Tabay: "D2", "Santa Rosa": "D3", Tatacuá: "D4" },
  "Curuzú Cuatiá": { "Curuzú Cuatiá": "E1", Perugorría: "E2" },
  Empedrado: { Empedrado: "F1", "El Sombrero": "F2", "Manuel Derqui": "F1" },
  Esquina: { Esquina: "G1", "Pueblo Libertador": "G2", Malvinas: "G1" },
  "General Paz": { "Caá Catí": "H1", "Itá Ibaté": "H2", "Lomas de Vallejos": "H3", "Palmar Grande": "H4" },
  Goya: { Goya: "I1", "Colonia Carolina": "I2", "San Isidro": "I3" },
  Itatí: { Itatí: "J1", "Ramada Paso": "J2" },
  Ituzaingó: { Ituzaingó: "K1", "San Carlos": "K2", "Colonia Liebig": "K3", "Villa Olivari": "K5", "Colonia San Antonio": "K6", "San Antonio de Apipé": "K6" },
  Lavalle: { "Santa Lucía": "L1", "Gobernador Martínez": "L2", Lavalle: "L4", "Cruz de los Milagros": "L5", "Yataytí Calle": "L7", "Cecilio Echavarría": "L4" },
  Mburucuyá: { Mburucuyá: "M1" },
  Mercedes: { Mercedes: "N1", "Felipe Yofré": "N2", "Mariano I. Loza": "N3" },
  "Monte Caseros": { "Monte Caseros": "O1", Mocoretá: "O2", "Colonia Libertad": "O3", "Juan Pujol": "O4" },
  "Paso de los Libres": { "Paso de los Libres": "P1", Bonpland: "P3", "Parada Pucheta": "P4", Tapebicuá: "P5" },
  Saladas: { Saladas: "Q1", "San Lorenzo": "Q2", "Pago de los Deseos": "Q3" },
  "San Cosme": { "San Cosme": "R1", "Santa Ana de los Guácaras": "R2", "Santa Ana": "R2", "Paso de la Patria": "R3" },
  "San Luis del Palmar": { "San Luis del Palmar": "S1", Herlitzka: "S2" },
  "San Martín": { "La Cruz": "T1", Yapeyú: "T3", "Colonia Carlos Pellegrini": "T4", "Cnia. Carlos Pellegrini": "T4", Guaviraví: "T5" },
  "San Miguel": { "San Miguel": "U1", Loreto: "U2", "El Caimán": "U1" },
  "San Roque": { Chavarría: "V1", "9 de Julio": "V2", "San Roque": "V3", Mantilla: "V4", "Pedro R. Fernandez": "V4", "Colonia Pando": "V5" },
  "Santo Tomé": { "Santo Tomé": "W1", Garruchos: "W2", Garaví: "W2", "Gobernador Virasoro": "W3", "Jose R. Gomez": "W4" },
  Sauce: { Sauce: "X1" },
};

const CODIGOS_RENSPA_CORRIENTES = {
  "Bella Vista": "001", "Berón de Astrada": "002", Capital: "003", Concepción: "004",
  "Curuzú Cuatiá": "005", Empedrado: "006", Esquina: "007", "General Alvear": "008",
  Alvear: "008", "General Paz": "009", Goya: "010", Itatí: "011", Ituzaingó: "012",
  Lavalle: "013", Mburucuyá: "014", Mercedes: "015", "Monte Caseros": "016",
  "Paso de los Libres": "017", Saladas: "018", "San Cosme": "019", "San Luis del Palmar": "020",
  "San Martín": "021", "San Miguel": "022", "San Roque": "023", "Santo Tomé": "024", Sauce: "025",
};

// ==============================================================================
// 8. SECCIÓN PREDIO, TENENCIA Y MÁSCARAS ESTRICTAS (PARTIDAS ADREMA Y RENSPA)
// ==============================================================================
function inicializarPredioYTenencia() {
  const selDepto = document.getElementById("departamento");
  const selMuni = document.getElementById("municipio");
  const contenedorPartidas = document.getElementById("contenedorPartidas");
  const btnAgregar = document.getElementById("btnAgregarPartida");
  const inputRenspa = document.getElementById("renspa");

  function obtenerPrefijoActual() {
    const depto = selDepto ? selDepto.value : "";
    const muni = selMuni ? selMuni.value : "";
    if (
      depto &&
      muni &&
      CODIGOS_CATASTRO_CORRIENTES[depto] &&
      CODIGOS_CATASTRO_CORRIENTES[depto][muni]
    ) {
      return CODIGOS_CATASTRO_CORRIENTES[depto][muni];
    }
    return "";
  }

  function mostrarErrorPartida(input, mensaje) {
    let msgEl = input.parentElement.querySelector(".error-partida-msg");
    if (mensaje) {
      if (!msgEl) {
        msgEl = document.createElement("small");
        msgEl.className = "error-partida-msg";
        msgEl.style.cssText =
          "display:block; color:#b91c1c; background:#fef2f2; border:1px solid #fecaca; border-radius:5px; padding:5px 8px; margin-top:5px; font-size:0.76rem; font-weight:600; line-height:1.3;";
        input.parentElement.appendChild(msgEl);
      }
      msgEl.innerHTML = mensaje.replace("Formato incorrecto. ", "Formato incorrecto.<br>");
      input.setCustomValidity(mensaje);
    } else {
      if (msgEl) msgEl.remove();
      input.setCustomValidity("");
    }
  }

  function aplicarMascaraPartida(input) {
    input.setAttribute("maxlength", "11");
    input.setAttribute("placeholder", "Ej: Q1 242432-1");
    input.setAttribute("pattern", "^[A-ZÑa-zñ]\\d\\s\\d{6}-[1-3]$");

    input.addEventListener("input", (e) => {
      let val = e.target.value;
      const prefijo = obtenerPrefijoActual();
      mostrarErrorPartida(e.target, "");

      if (prefijo) {
        let soloNumeros = val
          .toUpperCase()
          .replace(prefijo, "")
          .replace(/\D/g, "");
        let resultado = prefijo;

        if (soloNumeros.length > 0) {
          resultado += " " + soloNumeros.slice(0, 6);
        }

        if (soloNumeros.length >= 7) {
          const digitoFinal = soloNumeros.charAt(6);
          if (["1", "2", "3"].includes(digitoFinal)) {
            resultado += "-" + digitoFinal;
          } else {
            mostrarErrorPartida(
              e.target,
              "Formato incorrecto. El último número debe estar dentro de la clasificación de inmueble (1: Urbano | 2: Suburbano | 3: Rural)."
            );
          }
        }

        e.target.value = resultado;
      } else {
        let primerLetra = val.charAt(0).toUpperCase();
        if (!/[A-ZÑ]/.test(primerLetra)) {
          e.target.value = "";
          return;
        }

        let resto = val.slice(1).replace(/\D/g, "");
        let resultado = primerLetra;

        if (resto.length > 0) resultado += resto.charAt(0);
        if (resto.length > 1) resultado += " " + resto.slice(1, 7);
        if (resto.length >= 8) {
          const digVerif = resto.charAt(7);
          if (["1", "2", "3"].includes(digVerif)) {
            resultado += "-" + digVerif;
          } else {
            mostrarErrorPartida(
              e.target,
              "Formato incorrecto. El último número debe estar dentro de la clasificación de inmueble (1: Urbano | 2: Suburbano | 3: Rural)."
            );
          }
        }
        e.target.value = resultado;
      }

      const sec4 = document.getElementById("sec-4");
      if (sec4 && typeof validarSeccion === "function")
        validarSeccion(sec4, "badge-sec-4");
    });

    // Autocompletado con ceros a la izquierda y validación al salir del campo (blur)
    input.addEventListener("blur", (e) => {
      const val = e.target.value.trim().toUpperCase();
      const prefijo = obtenerPrefijoActual();

      // Si solo tiene el prefijo vacío (ej: "E1"), limpiar error y no autocompletar
      if (!val || (prefijo && val === prefijo)) {
        mostrarErrorPartida(e.target, "");
        return;
      }

      let prefijoFinal = prefijo;
      let restoTexto = val;

      if (prefijo && val.startsWith(prefijo)) {
        restoTexto = val.slice(prefijo.length);
      } else {
        const matchPref = val.match(/^([A-ZÑ]\d)\s*(.*)$/);
        if (matchPref) {
          prefijoFinal = matchPref[1];
          restoTexto = matchPref[2];
        }
      }

      const digitos = restoTexto.replace(/\D/g, "").slice(0, 7);

      // Si tiene entre 1 y 6 dígitos, autocompleta ceros adelante dejando el último tras el guion
      if (prefijoFinal && digitos.length >= 1 && digitos.length < 7) {
        const digitoFinal = digitos.slice(-1);
        const cuerpo = digitos.slice(0, -1).padStart(6, "0");
        e.target.value = `${prefijoFinal} ${cuerpo}-${digitoFinal}`;
      }

      // Verificar si el formato final es válido; si el último dígito no es 1, 2 o 3, mostrar cartelito claro
      const valorFinal = e.target.value.trim();
      if (!/^[A-ZÑ]\d\s\d{6}-[1-3]$/.test(valorFinal)) {
        mostrarErrorPartida(
          e.target,
          "Formato incorrecto. El último número debe estar dentro de la clasificación de inmueble (1: Urbano | 2: Suburbano | 3: Rural)."
        );
      } else {
        mostrarErrorPartida(e.target, "");
      }

      const sec4 = document.getElementById("sec-4");
      if (sec4 && typeof validarSeccion === "function")
        validarSeccion(sec4, "badge-sec-4");
    });
  }

  function actualizarPrefijoEnPartidas() {
    const prefijo = obtenerPrefijoActual();
    if (!prefijo) return;

    const inputs = contenedorPartidas.querySelectorAll(".input-partida");
    inputs.forEach((input) => {
      let val = input.value.trim();
      let sinPrefijo = val.replace(/^[A-ZÑ]\d\s*/i, "").trim();
      let match = sinPrefijo.match(/^(\d{1,6})(?:-([1-3]))?$/);

      if (match && match[1]) {
        let numeros = match[1];
        let digito = match[2] ? `-${match[2]}` : "";
        input.value = `${prefijo} ${numeros}${digito}`;
      } else {
        input.value = `${prefijo} `;
      }
    });

    const sec4 = document.getElementById("sec-4");
    if (sec4 && typeof validarSeccion === "function")
      validarSeccion(sec4, "badge-sec-4");
  }

  function formatearRenspa(valorNumerico, codigoDepto) {
    let num = valorNumerico.replace(/\D/g, "");

    if (codigoDepto) {
      const prefijoFijo = "04" + codigoDepto;
      if (num.startsWith(prefijoFijo)) {
        num = prefijoFijo + num.slice(prefijoFijo.length);
      } else if (num.startsWith("04")) {
        num =
          prefijoFijo + num.slice(2).replace(new RegExp("^" + codigoDepto), "");
      } else {
        num = prefijoFijo + num;
      }
    }

    if (num.length > 13) num = num.slice(0, 13);

    let res = "";
    if (num.length > 0) res += num.slice(0, 2);
    if (num.length > 2) res += "." + num.slice(2, 5);
    if (num.length > 5) res += "." + num.slice(5, 6);
    if (num.length > 6) res += "." + num.slice(6, 11);
    if (num.length > 11) res += "/" + num.slice(11, 13);

    return res;
  }

  function actualizarPrefijoRenspa() {
    if (!inputRenspa) return;
    const depto = selDepto ? selDepto.value : "";
    const codigoDepto = CODIGOS_RENSPA_CORRIENTES[depto] || "";
    if (!codigoDepto) return;

    let v = inputRenspa.value.replace(/\D/g, "");
    let resto = v.length > 5 ? v.slice(5) : "";

    if (!resto) {
      inputRenspa.value = `04.${codigoDepto}.`;
    } else {
      inputRenspa.value = formatearRenspa(
        "04" + codigoDepto + resto,
        codigoDepto,
      );
    }

    const sec4 = document.getElementById("sec-4");
    if (sec4 && typeof validarSeccion === "function")
      validarSeccion(sec4, "badge-sec-4");
  }

  if (inputRenspa) {
    inputRenspa.setAttribute("maxlength", "17");
    inputRenspa.setAttribute("placeholder", "04.000.0.00000/00");
    inputRenspa.setAttribute(
      "pattern",
      "^04\\.\\d{3}\\.\\d{1}\\.\\d{5}\\/\\d{2}$",
    );

    inputRenspa.addEventListener("input", (e) => {
      const depto = selDepto ? selDepto.value : "";
      const codigoDepto = CODIGOS_RENSPA_CORRIENTES[depto] || "";

      let formateado = formatearRenspa(e.target.value, codigoDepto);

      if (codigoDepto && formateado === `04.${codigoDepto}`) {
        formateado = `04.${codigoDepto}.`;
      }

      e.target.value = formateado;

      const sec4 = document.getElementById("sec-4");
      if (sec4 && typeof validarSeccion === "function")
        validarSeccion(sec4, "badge-sec-4");
    });
  }

  const primerInputPartida = document.querySelector(".input-partida");
  if (primerInputPartida) {
    aplicarMascaraPartida(primerInputPartida);
  }

  if (
    selDepto &&
    selMuni &&
    typeof DEPTOS_Y_MUNICIPIOS_CORRIENTES !== "undefined"
  ) {
    selDepto.innerHTML = `<option value="">Seleccionar departamento...</option>`;
    Object.keys(DEPTOS_Y_MUNICIPIOS_CORRIENTES)
      .sort((a, b) => a.localeCompare("es"))
      .forEach((depto) => {
        const opt = document.createElement("option");
        opt.value = depto;
        opt.textContent = depto;
        selDepto.appendChild(opt);
      });

    selDepto.addEventListener("change", () => {
      const deptoElegido = selDepto.value;
      selMuni.innerHTML = "";

      if (deptoElegido && DEPTOS_Y_MUNICIPIOS_CORRIENTES[deptoElegido]) {
        const optDef = document.createElement("option");
        optDef.value = "";
        optDef.textContent = "Seleccionar municipio...";
        selMuni.appendChild(optDef);

        DEPTOS_Y_MUNICIPIOS_CORRIENTES[deptoElegido].forEach((muni) => {
          const opt = document.createElement("option");
          opt.value = muni;
          opt.textContent = muni;
          selMuni.appendChild(opt);
        });
      } else {
        const optNone = document.createElement("option");
        optNone.value = "";
        optNone.textContent = "Elegir departamento primero...";
        selMuni.appendChild(optNone);
      }

      actualizarPrefijoEnPartidas();
      actualizarPrefijoRenspa();
    });

    selMuni.addEventListener("change", () => {
      actualizarPrefijoEnPartidas();
    });
  }

  if (btnAgregar && contenedorPartidas) {
    const opcionesTenenciaHTML = `
      <option value="">Seleccionar...</option>
      <option value="P — Propietario">P — Propietario</option>
      <option value="S — Sucesión indivisa">S — Sucesión indivisa</option>
      <option value="A — Arrendatario">A — Arrendatario</option>
      <option value="AP — Aparcería">AP — Aparcería</option>
      <option value="CA — Contrato accidental">CA — Contrato accidental</option>
      <option value="OP — Ocupación con permiso">OP — Ocupación con permiso</option>
      <option value="OH — Ocupación de hecho">OH — Ocupación de hecho</option>
      <option value="OG — Ocupación gratuita">OG — Ocupación gratuita</option>
      <option value="O — Otros">O — Otros</option>
    `;

    function actualizarNumeracionPartidas() {
      const bloques = contenedorPartidas.querySelectorAll(
        ".item-bloque-partida",
      );
      bloques.forEach((bloque, idx) => {
        const num = idx + 1;
        bloque.setAttribute("data-partida-index", num);
        const lblTenencia = bloque.querySelector(".label-tenencia-dinamica");
        if (lblTenencia) {
          lblTenencia.textContent = `Tenencia de la partida ${num}`;
        }
      });
    }

    btnAgregar.addEventListener("click", () => {
      const totalActual = contenedorPartidas.querySelectorAll(
        ".item-bloque-partida",
      ).length;
      const nuevoIndice = totalActual + 1;
      const prefijo = obtenerPrefijoActual();

      const filaExtra = document.createElement("div");
      filaExtra.className = "item-bloque-partida item-bloque-partida-extra";
      filaExtra.setAttribute("data-partida-index", nuevoIndice);
      filaExtra.innerHTML = `
        <div class="grid-partida-superficie">
          <div class="input-group">
            <label>Número de partida (Adrema)</label>
            <input type="text" name="partida_numero[]" class="input-partida" value="${prefijo ? prefijo + " " : ""}" pattern="^[A-ZÑa-zñ]\\d\\s\\d{6}-[1-3]$" required>
          </div>
          <div class="input-group">
            <label>Superficie (ha)</label>
            <input type="number" step="any" name="partida_superficie[]" class="input-superficie" required>
          </div>
        </div>

        <div class="input-group">
          <label class="label-tenencia-dinamica">Tenencia de la partida ${nuevoIndice}</label>
          <select name="partida_tenencia[]" class="select-tenencia" required>
            ${opcionesTenenciaHTML}
          </select>
        </div>

        <div class="quitar-partida-row">
          <button type="button" class="btn-quitar-map">Quitar</button>
        </div>
      `;

      const inputNuevo = filaExtra.querySelector(".input-partida");
      if (inputNuevo) {
        aplicarMascaraPartida(inputNuevo);
      }

      filaExtra
        .querySelector(".btn-quitar-map")
        .addEventListener("click", () => {
          filaExtra.remove();
          actualizarNumeracionPartidas();
          const sec4 = document.getElementById("sec-4");
          if (sec4 && typeof validarSeccion === "function")
            validarSeccion(sec4, "badge-sec-4");
        });

      contenedorPartidas.appendChild(filaExtra);

      const sec4 = document.getElementById("sec-4");
      if (sec4 && typeof validarSeccion === "function")
        validarSeccion(sec4, "badge-sec-4");
    });
  }
}

// ==============================================================================
// 9. RESTRICCIONES Y VALIDACIONES SEMÁNTICAS GLOBALES
// ==============================================================================

function validarAlgoritmoCUIT(cuitLimpio) {
  if (!/^\d{11}$/.test(cuitLimpio)) return false;

  const prefijosValidos = ["20", "23", "24", "27", "30", "33", "34"];
  if (!prefijosValidos.includes(cuitLimpio.slice(0, 2))) return false;

  const multiplicadores = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  let suma = 0;

  for (let i = 0; i < 10; i++) {
    suma += parseInt(cuitLimpio.charAt(i), 10) * multiplicadores[i];
  }

  let digitoCalculado = 11 - (suma % 11);
  if (digitoCalculado === 11) digitoCalculado = 0;
  if (digitoCalculado === 10) digitoCalculado = 9;

  return digitoCalculado === parseInt(cuitLimpio.charAt(10), 10);
}

function validarFormatoEmail(email) {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(String(email).toLowerCase().trim());
}

function validarFormatoTelefono(tel) {
  const soloNumeros = tel.replace(/\D/g, "");
  return soloNumeros.length >= 8 && soloNumeros.length <= 13;
}

function inicializarRestriccionesCampos() {
  const inputsDni = document.querySelectorAll("#num_doc, [name='num_doc']");
  const inputsTelefono = document.querySelectorAll(
    "input[type='tel'], #telefono1, #telefono2, [name='telefono1'], [name='telefono2']",
  );
  const inputsTextoNombre = document.querySelectorAll(
    "#productor_fisica, #declarante_juridica, #razon_social, #caracter_otro, [name='productor_fisica'], [name='declarante_juridica'], [name='razon_social']",
  );
  const inputsSuperficie = document.querySelectorAll(
    "input[type='number'], .input-superficie, #sup_arroz, #sup_sembrada, #sup_regada",
  );

  inputsDni.forEach((input) => {
    input.setAttribute("inputmode", "numeric");
    input.addEventListener("input", (e) => {
      const selectTipoDoc = document.getElementById("tipo_doc");
      const tipo = selectTipoDoc ? selectTipoDoc.value : "DNI";
      const maxLen = (tipo === "LC" || tipo === "LE") ? 7 : 8;

      input.setAttribute("maxlength", String(maxLen));
      e.target.value = e.target.value.replace(/\D/g, "").slice(0, maxLen);
    });
  });

  inputsTelefono.forEach((input) => {
    input.setAttribute("maxlength", "18");
    input.setAttribute("inputmode", "tel");
    input.addEventListener("input", (e) => {
      let val = e.target.value;
      let tieneMas = val.startsWith("+");
      let limpio = val.replace(/[^\d\s-]/g, "");
      e.target.value = (tieneMas ? "+" : "") + limpio.replace(/^\+/, "");
    });
  });

  inputsTextoNombre.forEach((input) => {
    input.addEventListener("input", (e) => {
      e.target.value = e.target.value.replace(
        /[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s.,&'-]/g,
        "",
      );
    });
  });

  inputsSuperficie.forEach((input) => {
    input.addEventListener("input", (e) => {
      if (parseFloat(e.target.value) < 0) {
        e.target.value = "";
      }
    });
  });
}

// ==============================================================================
// DESPLEGABLE DE AYUDA - SECCIÓN 8 (DOCUMENTACIÓN)
// ==============================================================================
(function configurarAcordeonDocumentacion() {
  const activar = () => {
    const btnAyudaDoc = document.getElementById("btnToggleDocAyudaDocumentacion");
    const contAyudaDoc = document.getElementById("contenidoDocAyudaDocumentacion");
    const flechaDoc = document.getElementById("flechaAyudaDocumentacion");

    if (btnAyudaDoc && contAyudaDoc && !btnAyudaDoc.dataset.listenerActivo) {
      btnAyudaDoc.dataset.listenerActivo = "true";
      btnAyudaDoc.addEventListener("click", () => {
        const abierto = contAyudaDoc.classList.toggle("abierto");
        if (flechaDoc) flechaDoc.classList.toggle("rotada", abierto);
      });
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", activar);
  } else {
    activar();
  }
})();
