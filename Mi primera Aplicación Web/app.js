const path = require('path');
const express = require('express');
const mysql = require('mysql2');

// Carga las variables de entorno desde el archivo .env (soporte nativo en Node.js >= 20.12)
try {
  process.loadEnvFile(path.join(__dirname, '.env'));
} catch (err) {
  if (err.code !== 'ENOENT') {
    console.warn('Advertencia al cargar el archivo .env:', err.message);
  }
}

const app = express();
const port = Number(process.env.PORT) || 3000;

// Configura la conexión a la base de datos usando variables de entorno
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'biblioteca'
});

// Conéctate a la base de datos
db.connect((err) => {
  if (err) {
    console.error('Error al conectar a la base de datos:', err);
    throw err;
  }
  console.log('Conexión a la base de datos MySQL exitosa');
});

// Configura el middleware integrado de Express para analizar cuerpos JSON
app.use(express.json());

// Sirve los archivos estáticos del proyecto bloqueando archivos ocultos como .env
app.use(express.static(__dirname, { dotfiles: 'deny' }));

// Expresión regular para validar fechas en formato YYYY-MM-DD
const formatoFechaRegex = /^\d{4}-\d{2}-\d{2}$/;

// Ruta para listar todos los préstamos registrados (ordenados del más reciente al más antiguo)
app.get('/api/prestamos', (req, res) => {
  const sql = `
    SELECT
      id,
      nombre,
      titulo,
      DATE_FORMAT(fecha_prestamo, '%Y-%m-%d') AS fecha_prestamo,
      DATE_FORMAT(fecha_devolucion, '%Y-%m-%d') AS fecha_devolucion
    FROM prestamos
    ORDER BY id DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error al consultar los préstamos:', err);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener la lista de préstamos.'
      });
    }

    return res.status(200).json({
      success: true,
      data: results
    });
  });
});

// Ruta para registrar un préstamo de libro
app.post('/api/registrar_prestamo', (req, res) => {
  const { nombre, titulo, fecha_prestamo, fecha_devolucion } = req.body || {};

  const nombreLimpio = typeof nombre === 'string' ? nombre.trim() : '';
  const tituloLimpio = typeof titulo === 'string' ? titulo.trim() : '';

  // Validación de campos obligatorios
  if (!nombreLimpio || !tituloLimpio || !fecha_prestamo || !fecha_devolucion) {
    return res.status(400).json({
      success: false,
      message: 'Todos los campos son obligatorios.'
    });
  }

  // Validación de formato de fechas
  if (!formatoFechaRegex.test(fecha_prestamo) || !formatoFechaRegex.test(fecha_devolucion)) {
    return res.status(400).json({
      success: false,
      message: 'Las fechas deben tener un formato válido (AAAA-MM-DD).'
    });
  }

  // Validación de rango de fechas: la devolución no puede ser anterior al préstamo
  if (fecha_devolucion < fecha_prestamo) {
    return res.status(400).json({
      success: false,
      message: 'La fecha de devolución no puede ser anterior a la fecha de préstamo.'
    });
  }

  // Inserta el préstamo en la base de datos con consulta parametrizada.
  const sql = 'INSERT INTO prestamos(nombre, titulo, fecha_prestamo, fecha_devolucion) VALUES(?, ?, ?, ?)';
  const values = [nombreLimpio, tituloLimpio, fecha_prestamo, fecha_devolucion];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('Error al registrar el préstamo:', err);
      return res.status(500).json({
        success: false,
        message: 'Error al registrar el préstamo.'
      });
    }

    console.log('Préstamo registrado con éxito:', result);
    return res.status(200).json({
      success: true,
      message: 'Préstamo registrado con éxito.'
    });
  });
});

app.listen(port, () => {
  console.log(`Servidor en ejecución en http://localhost:${port}`);
});
