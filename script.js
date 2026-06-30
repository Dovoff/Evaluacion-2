/* =====================================================================
   AYSÉN VIVO — script.js
   Lógica de la plataforma: datos, render dinámico, filtros y reservas.
   Organizado en funciones reutilizables (criterio 2.1.4).
   ===================================================================== */

/* ---------------------------------------------------------------------
   3.1 DATOS: arreglo de objetos "experiencias" (criterio 2.1.3)
   Cada objeto representa una experiencia turística disponible.
   No se escriben tarjetas a mano en el HTML: todo nace de este arreglo.
   --------------------------------------------------------------------- */
const experiencias = [
  {
    id: 1,
    nombre: "Capillas de Mármol",
    categoria: "Navegación",
    lugar: "Puerto Río Tranquilo",
    precio: 35000,
    cuposDisponibles: 8,
    descripcion: "Navegación en lancha por el Lago General Carrera para ver las formaciones de mármol esculpidas por el agua durante miles de años.",
    icono: "⛵"
  },
  {
    id: 2,
    nombre: "Trekking Cerro Castillo",
    categoria: "Trekking",
    lugar: "Villa Cerro Castillo",
    precio: 28000,
    cuposDisponibles: 6,
    descripcion: "Caminata guiada por senderos de montaña con vista a las agujas graníticas del Cerro Castillo, ícono de la Patagonia.",
    icono: "🥾"
  },
  {
    id: 3,
    nombre: "Navegación Laguna San Rafael",
    categoria: "Navegación",
    lugar: "Puerto Chacabuco",
    precio: 65000,
    cuposDisponibles: 10,
    descripcion: "Día completo navegando hasta el glaciar San Rafael, uno de los más cercanos al mar en la Patagonia.",
    icono: "🧊"
  },
  {
    id: 4,
    nombre: "Pesca con Mosca en Río Baker",
    categoria: "Pesca",
    lugar: "Cochrane",
    precio: 42000,
    cuposDisponibles: 4,
    descripcion: "Jornada de pesca con mosca con guía local en uno de los ríos más caudalosos de Chile, con práctica de captura y liberación.",
    icono: "🎣"
  },
  {
    id: 5,
    nombre: "Kayak en los Fiordos de Aysén",
    categoria: "Navegación",
    lugar: "Puerto Aysén",
    precio: 38000,
    cuposDisponibles: 7,
    descripcion: "Recorrido en kayak por aguas tranquilas entre bosque siempreverde, ideal para observar aves y fauna costera.",
    icono: "🛶"
  },
  {
    id: 6,
    nombre: "Ruta Patrimonial Carretera Austral",
    categoria: "Cultura",
    lugar: "Coyhaique a Caleta Tortel",
    precio: 55000,
    cuposDisponibles: 12,
    descripcion: "Recorrido de un día por la Carretera Austral visitando comunidades locales, artesanía en ciprés y miradores patrimoniales.",
    icono: "🚐"
  },
  {
    id: 7,
    nombre: "Cosecha y Cultura en Chile Chico",
    categoria: "Cultura",
    lugar: "Chile Chico",
    precio: 30000,
    cuposDisponibles: 9,
    descripcion: "Visita a huertos y bodegas familiares a orillas del Lago General Carrera, con degustación de productos locales.",
    icono: "🍇"
  }
];

/* Umbral bajo el cual se considera que quedan "pocos cupos" */
const UMBRAL_CUPOS_BAJOS = 4;

/* Categoría actualmente seleccionada en los filtros (estado de la app) */
let categoriaActiva = "Todos";

/* ---------------------------------------------------------------------
   Referencias a elementos del DOM usadas en varias funciones
   --------------------------------------------------------------------- */
const contenedorExperiencias = document.getElementById("contenedor-experiencias");
const botonesFiltro = document.querySelectorAll(".filtro");
const selectExperiencia = document.getElementById("experiencia");
const formReserva = document.getElementById("form-reserva");
const mensajeExito = document.getElementById("mensaje-exito");


/* =======================================================================
   3.2 RENDER DINÁMICO AL DOM (criterio 2.1.1)
   Recorre el arreglo "experiencias" y genera una tarjeta por cada una
   usando createElement/appendChild (sin escribir HTML a mano).
   ======================================================================= */
function renderExperiencias(lista) {
  // Limpiamos el contenedor antes de volver a dibujar las tarjetas
  contenedorExperiencias.innerHTML = "";

  if (lista.length === 0) {
    const vacio = document.createElement("p");
    vacio.textContent = "No hay experiencias disponibles en esta categoría por ahora.";
    contenedorExperiencias.appendChild(vacio);
    return;
  }

  lista.forEach((exp) => {
    // Contenedor principal de la tarjeta
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta";

    // Ícono / emoji de la experiencia
    const icono = document.createElement("div");
    icono.className = "tarjeta__icono";
    icono.setAttribute("aria-hidden", "true");
    icono.textContent = exp.icono;

    // Etiqueta de categoría
    const categoria = document.createElement("span");
    categoria.className = "tarjeta__categoria";
    categoria.textContent = exp.categoria;

    // Nombre de la experiencia
    const nombre = document.createElement("h3");
    nombre.className = "tarjeta__nombre";
    nombre.textContent = exp.nombre; // textContent evita inyectar HTML (seguridad)

    // Lugar
    const lugar = document.createElement("p");
    lugar.className = "tarjeta__lugar";
    lugar.textContent = "📍 " + exp.lugar;

    // Fila con precio y cupos disponibles
    const datos = document.createElement("div");
    datos.className = "tarjeta__datos";

    const precio = document.createElement("span");
    precio.className = "tarjeta__precio";
    precio.textContent = "$" + exp.precio.toLocaleString("es-CL");

    const cupos = document.createElement("span");
    cupos.className = "tarjeta__cupos";
    cupos.textContent = exp.cuposDisponibles + " cupos";
    // Si quedan pocos cupos, resaltamos visualmente la tarjeta (clay/alerta)
    if (exp.cuposDisponibles <= UMBRAL_CUPOS_BAJOS && exp.cuposDisponibles > 0) {
      cupos.classList.add("cupos-bajos");
    }
    if (exp.cuposDisponibles === 0) {
      cupos.textContent = "Sin cupos";
      cupos.classList.add("cupos-bajos");
    }

    datos.appendChild(precio);
    datos.appendChild(cupos);

    // Descripción, oculta por defecto (se muestra con "Ver más")
    const descripcion = document.createElement("p");
    descripcion.className = "tarjeta__descripcion oculto";
    descripcion.id = "descripcion-" + exp.id;
    descripcion.textContent = exp.descripcion;

    // Botón "Ver más / Ver menos" (criterio 3.3, classList.toggle)
    const botonToggle = document.createElement("button");
    botonToggle.className = "tarjeta__toggle";
    botonToggle.type = "button";
    botonToggle.textContent = "Ver más";
    botonToggle.setAttribute("aria-expanded", "false");
    botonToggle.addEventListener("click", () => {
      const expandido = descripcion.classList.toggle("oculto") === false;
      botonToggle.textContent = expandido ? "Ver menos" : "Ver más";
      botonToggle.setAttribute("aria-expanded", String(expandido));
    });

    // Ensamblamos la tarjeta completa
    tarjeta.appendChild(icono);
    tarjeta.appendChild(categoria);
    tarjeta.appendChild(nombre);
    tarjeta.appendChild(lugar);
    tarjeta.appendChild(datos);
    tarjeta.appendChild(descripcion);
    tarjeta.appendChild(botonToggle);

    contenedorExperiencias.appendChild(tarjeta);
  });
}


/* =======================================================================
   3.3 FILTROS POR CATEGORÍA (criterio 2.1.3 / Semana 5: classList)
   ======================================================================= */
function filtrarPorCategoria(categoria) {
  categoriaActiva = categoria;

  // "Todos" muestra el arreglo completo; cualquier otra categoría filtra
  const listaFiltrada = categoria === "Todos"
    ? experiencias
    : experiencias.filter((exp) => exp.categoria === categoria);

  renderExperiencias(listaFiltrada);
}

// Conectamos cada botón de filtro a su categoría mediante addEventListener
botonesFiltro.forEach((boton) => {
  boton.addEventListener("click", () => {
    // Quitamos la clase "activo" de todos los botones...
    botonesFiltro.forEach((b) => b.classList.remove("activo"));
    // ...y la agregamos solo al botón presionado
    boton.classList.add("activo");

    const categoria = boton.dataset.categoria;
    filtrarPorCategoria(categoria);
  });
});


/* =======================================================================
   3.4 FORMULARIO DE RESERVA — poblar el <select> con las experiencias
   ======================================================================= */
function poblarSelectExperiencias() {
  // Quitamos opciones previas (excepto la opción placeholder inicial)
  selectExperiencia.innerHTML = '<option value="">Selecciona una experiencia…</option>';

  experiencias.forEach((exp) => {
    const opcion = document.createElement("option");
    opcion.value = exp.id;
    const textoCupos = exp.cuposDisponibles > 0
      ? `${exp.cuposDisponibles} cupos`
      : "sin cupos";
    opcion.textContent = `${exp.nombre} — $${exp.precio.toLocaleString("es-CL")} (${textoCupos})`;
    // Si no quedan cupos, deshabilitamos esa opción para no poder elegirla
    if (exp.cuposDisponibles === 0) {
      opcion.disabled = true;
    }
    selectExperiencia.appendChild(opcion);
  });
}


/* =======================================================================
   Funciones de apoyo para mostrar / limpiar errores junto a cada campo
   ======================================================================= */
function mostrarError(idCampo, mensaje) {
  const input = document.getElementById(idCampo);
  const spanError = document.getElementById("error-" + idCampo);
  input.closest(".campo").classList.add("campo--error");
  spanError.textContent = mensaje;
}

function limpiarError(idCampo) {
  const input = document.getElementById(idCampo);
  const spanError = document.getElementById("error-" + idCampo);
  input.closest(".campo").classList.remove("campo--error");
  spanError.textContent = "";
}

function limpiarTodosLosErrores() {
  ["nombre", "email", "experiencia", "personas", "fecha"].forEach(limpiarError);
}


/* =======================================================================
   Descuenta cupos de la experiencia reservada y vuelve a dibujar
   la grilla de tarjetas y el <select> con los cupos actualizados.
   ======================================================================= */
function descontarCupo(idExperiencia, cantidadPersonas) {
  const experiencia = experiencias.find((exp) => exp.id === Number(idExperiencia));
  if (!experiencia) return;

  experiencia.cuposDisponibles -= cantidadPersonas;
  if (experiencia.cuposDisponibles < 0) {
    experiencia.cuposDisponibles = 0;
  }

  // Volvemos a renderizar respetando el filtro de categoría activo
  filtrarPorCategoria(categoriaActiva);
  poblarSelectExperiencias();
}


/* =======================================================================
   3.5 VALIDACIÓN DEL FORMULARIO (criterio 2.1.2)
   Toda la validación ocurre en JavaScript, no solo con atributos HTML.
   ======================================================================= */
function validarFormulario(evento) {
  evento.preventDefault(); // Evita que la página se recargue al enviar

  limpiarTodosLosErrores();
  mensajeExito.classList.add("oculto");

  let formularioValido = true;

  // --- Leemos los valores actuales del formulario ---
  const nombre = document.getElementById("nombre").value.trim();
  const email = document.getElementById("email").value.trim();
  const idExperiencia = document.getElementById("experiencia").value;
  const personasTexto = document.getElementById("personas").value.trim();
  const fecha = document.getElementById("fecha").value;

  // --- 1) Nombre completo: campo obligatorio ---
  if (nombre === "") {
    mostrarError("nombre", "Ingresa tu nombre completo.");
    formularioValido = false;
  }

  // --- 2) Email: obligatorio y con formato válido ---
  const formatoEmailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (email === "") {
    mostrarError("email", "Ingresa tu correo electrónico.");
    formularioValido = false;
  } else if (!formatoEmailValido) {
    mostrarError("email", "El formato del correo no es válido.");
    formularioValido = false;
  }

  // --- 3) Experiencia: debe estar seleccionada ---
  if (idExperiencia === "") {
    mostrarError("experiencia", "Selecciona una experiencia.");
    formularioValido = false;
  }

  // --- 4) Número de personas: obligatorio, numérico y dentro del cupo ---
  const numeroPersonas = Number(personasTexto);
  if (personasTexto === "") {
    mostrarError("personas", "Indica el número de personas.");
    formularioValido = false;
  } else if (!Number.isInteger(numeroPersonas) || numeroPersonas <= 0) {
    mostrarError("personas", "Ingresa un número entero mayor a 0.");
    formularioValido = false;
  } else if (idExperiencia !== "") {
    // Solo podemos validar contra el cupo si ya se eligió una experiencia
    const experiencia = experiencias.find((exp) => exp.id === Number(idExperiencia));
    if (experiencia && numeroPersonas > experiencia.cuposDisponibles) {
      mostrarError(
        "personas",
        `Solo quedan ${experiencia.cuposDisponibles} cupos para "${experiencia.nombre}".`
      );
      formularioValido = false;
    }
  }

  // --- 5) Fecha: campo obligatorio ---
  if (fecha === "") {
    mostrarError("fecha", "Selecciona una fecha.");
    formularioValido = false;
  }

  // --- Si todo es válido: confirmamos la reserva y descontamos el cupo ---
  if (formularioValido) {
    const experiencia = experiencias.find((exp) => exp.id === Number(idExperiencia));

    descontarCupo(idExperiencia, numeroPersonas);

    // Usamos textContent (no innerHTML) para no insertar texto de usuario sin limpiar
    mensajeExito.textContent =
      `¡Listo, ${nombre}! Reservaste ${numeroPersonas} cupo(s) para "${experiencia.nombre}" el ${fecha}. ` +
      `Te escribiremos a ${email} con los detalles.`;
    mensajeExito.classList.remove("oculto");

    formReserva.reset();
  }
}

// Escuchamos el envío del formulario y delegamos la lógica a validarFormulario()
formReserva.addEventListener("submit", validarFormulario);


/* =======================================================================
   INICIALIZACIÓN: se ejecuta una vez cargado el script
   ======================================================================= */
function inicializar() {
  renderExperiencias(experiencias);   // Dibuja todas las tarjetas al cargar
  poblarSelectExperiencias();         // Llena el <select> del formulario
}

inicializar();
