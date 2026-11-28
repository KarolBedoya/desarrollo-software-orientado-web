//Documento con código, errores de sintaxis que existían y funcionamiento.

/*Se corrigió nombre del archivo porque en el archivo index.html (punto 3), la etiqueta está escrita sin tilde
  y también como buena práctica, el estándar internacional de desarrollo web exige no usar tildes, 
  caracteres especiales (ñ) ni espacios en nombres de archivos de código. 
  Se unificó como conexion.js (sin tilde).
*/

function registrarPrestamo() {
  // Obtener los valores del formulario
  const nombre = document.getElementById("nombre").value;
  const titulo = document.getElementById("titulo").value;
  const fechaPrestamo = document.getElementById("fecha_prestamo").value;

  // ERROR DE SINTAXIS / FORMATO EN GUÍA: En el PDF venía cortado en dos líneas de forma abrupta
  const fechaDevolucion = document.getElementById("fecha_devolucion").value;

  // Realizar la conexión a la base de datos y enviar los datos
  // Esto es un ejemplo simplificado y debe adaptarse a tu entorno de servidor y base de datos.
  // Aquí se asume que estás utilizando una API de servidor para la conexión a la base de datos.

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
    body: JSON.stringify(data) // Convierte el objeto a cadena JSON válida
  })
    .then(response => response.json()) // Parsea la respuesta del servidor en JSON
    .then(result => {
      // Mostrar un mensaje de éxito o error al usuario
      const mensajeDiv = document.getElementById("mensaje");
      if (result.success) {
        mensajeDiv.innerHTML = "Préstamo registrado exitosamente.";
      } else {
        mensajeDiv.innerHTML = "Error al registrar el préstamo.";
      }
    })
    .catch(error => {
      console.error('Error:', error);
    });
}
