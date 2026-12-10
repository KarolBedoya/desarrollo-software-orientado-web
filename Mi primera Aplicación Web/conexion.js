// Gestión del formulario, registro (POST) y consulta (GET) de préstamos

const prestamoForm = document.getElementById("prestamoForm");
const fechaPrestamoInput = document.getElementById("fecha_prestamo");
const fechaDevolucionInput = document.getElementById("fecha_devolucion");
const mensajeDiv = document.getElementById("mensaje");
const tablaPrestamosBody = document.getElementById("tablaPrestamosBody");
const contadorPrestamos = document.getElementById("contadorPrestamos");
const buscadorPrestamos = document.getElementById("buscadorPrestamos");
const btnActualizar = document.getElementById("btnActualizar");

// Almacena los préstamos cargados para permitir el filtrado instantáneo en el cliente
let prestamosCargados = [];

// Muestra mensajes de estado con estilo diferenciado (éxito o error)
function mostrarMensaje(texto, tipo) {
  mensajeDiv.textContent = texto;
  mensajeDiv.classList.remove("mensaje-exito", "mensaje-error");
  if (tipo === "exito") {
    mensajeDiv.classList.add("mensaje-exito");
  } else if (tipo === "error") {
    mensajeDiv.classList.add("mensaje-error");
  }
}

// Limita dinámicamente la fecha mínima de devolución según la fecha de préstamo seleccionada
if (fechaPrestamoInput && fechaDevolucionInput) {
  fechaPrestamoInput.addEventListener("change", () => {
    fechaDevolucionInput.min = fechaPrestamoInput.value;
  });
}

// Intercepta el envío del formulario y limpia el mensaje anterior al escribir
if (prestamoForm) {
  prestamoForm.addEventListener("input", () => {
    mostrarMensaje("", "");
  });

  prestamoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    registrarPrestamo();
  });
}

// Filtra los préstamos en tiempo real al escribir en el buscador
if (buscadorPrestamos) {
  buscadorPrestamos.addEventListener("input", () => {
    renderizarPrestamos(filtrarPrestamos(buscadorPrestamos.value));
  });
}

// Recarga la lista desde el servidor al pulsar "Actualizar"
if (btnActualizar) {
  btnActualizar.addEventListener("click", () => {
    cargarPrestamos();
  });
}

// Carga los préstamos automáticamente al abrir la página
document.addEventListener("DOMContentLoaded", () => {
  cargarPrestamos();
});

function filtrarPrestamos(termino) {
  const texto = termino.trim().toLowerCase();
  if (!texto) {
    return prestamosCargados;
  }
  return prestamosCargados.filter((prestamo) => {
    return (
      prestamo.nombre.toLowerCase().includes(texto) ||
      prestamo.titulo.toLowerCase().includes(texto)
    );
  });
}

function obtenerFechaHoyISO() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

function renderizarPrestamos(lista) {
  tablaPrestamosBody.innerHTML = "";

  const total = lista.length;
  contadorPrestamos.textContent = total === 1 ? "1 registro" : `${total} registros`;

  if (total === 0) {
    const filaVacia = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 5;
    celda.className = "celda-vacia";
    celda.textContent = prestamosCargados.length === 0
      ? "Aún no hay préstamos registrados."
      : "No se encontraron préstamos que coincidan con tu búsqueda.";
    filaVacia.appendChild(celda);
    tablaPrestamosBody.appendChild(filaVacia);
    return;
  }

  const hoy = obtenerFechaHoyISO();

  lista.forEach((prestamo) => {
    const fila = document.createElement("tr");

    const tdNombre = document.createElement("td");
    tdNombre.dataset.label = "Estudiante";
    tdNombre.textContent = prestamo.nombre;

    const tdTitulo = document.createElement("td");
    tdTitulo.dataset.label = "Título del Libro";
    tdTitulo.textContent = prestamo.titulo;

    const tdFechaPrestamo = document.createElement("td");
    tdFechaPrestamo.dataset.label = "Préstamo";
    tdFechaPrestamo.textContent = prestamo.fecha_prestamo;

    const tdFechaDevolucion = document.createElement("td");
    tdFechaDevolucion.dataset.label = "Devolución";
    tdFechaDevolucion.textContent = prestamo.fecha_devolucion;

    const tdEstado = document.createElement("td");
    tdEstado.dataset.label = "Estado";
    const badge = document.createElement("span");
    const estaVencido = prestamo.fecha_devolucion < hoy;
    badge.className = `estado-badge ${estaVencido ? "estado-vencido" : "estado-activo"}`;
    badge.textContent = estaVencido ? "Vencido" : "Vigente";
    tdEstado.appendChild(badge);

    fila.appendChild(tdNombre);
    fila.appendChild(tdTitulo);
    fila.appendChild(tdFechaPrestamo);
    fila.appendChild(tdFechaDevolucion);
    fila.appendChild(tdEstado);

    tablaPrestamosBody.appendChild(fila);
  });
}

function cargarPrestamos() {
  fetch('/api/prestamos')
    .then(response => response.json())
    .then(result => {
      if (result.success && Array.isArray(result.data)) {
        prestamosCargados = result.data;
        const filtroActual = buscadorPrestamos ? buscadorPrestamos.value : "";
        renderizarPrestamos(filtrarPrestamos(filtroActual));
      } else {
        tablaPrestamosBody.innerHTML = "";
        const filaError = document.createElement("tr");
        const celda = document.createElement("td");
        celda.colSpan = 5;
        celda.className = "celda-vacia";
        celda.textContent = result.message || "No se pudieron cargar los préstamos.";
        filaError.appendChild(celda);
        tablaPrestamosBody.appendChild(filaError);
      }
    })
    .catch(error => {
      console.error('Error al cargar préstamos:', error);
      tablaPrestamosBody.innerHTML = "";
      const filaError = document.createElement("tr");
      const celda = document.createElement("td");
      celda.colSpan = 5;
      celda.className = "celda-vacia";
      celda.textContent = "Error de conexión al consultar los préstamos.";
      filaError.appendChild(celda);
      tablaPrestamosBody.appendChild(filaError);
    });
}

function registrarPrestamo() {
  // Obtener y limpiar los valores del formulario
  const nombre = document.getElementById("nombre").value.trim();
  const titulo = document.getElementById("titulo").value.trim();
  const fechaPrestamo = fechaPrestamoInput.value;
  const fechaDevolucion = fechaDevolucionInput.value;

  // Validación en el cliente: campos obligatorios
  if (!nombre || !titulo || !fechaPrestamo || !fechaDevolucion) {
    mostrarMensaje("Por favor, completa todos los campos obligatorios.", "error");
    return;
  }

  // Validación en el cliente: fecha de devolución no anterior a la de préstamo
  if (fechaDevolucion < fechaPrestamo) {
    mostrarMensaje("La fecha de devolución no puede ser anterior a la fecha de préstamo.", "error");
    return;
  }

  const data = {
    nombre: nombre,
    titulo: titulo,
    fecha_prestamo: fechaPrestamo,
    fecha_devolucion: fechaDevolucion
  };

  fetch('/api/registrar_prestamo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  })
    .then(response => response.json())
    .then(result => {
      if (result.success) {
        mostrarMensaje(result.message || "Préstamo registrado exitosamente.", "exito");
        prestamoForm.reset();
        fechaDevolucionInput.min = "";
        cargarPrestamos(); // Actualiza la tabla automáticamente
      } else {
        mostrarMensaje(result.message || "Error al registrar el préstamo.", "error");
      }
    })
    .catch(error => {
      console.error('Error:', error);
      mostrarMensaje("Error de conexión con el servidor.", "error");
    });
}
