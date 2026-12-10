# Registro de Préstamos de Libros

Aplicación web cliente-servidor desarrollada para la asignatura **Desarrollo de Software Orientado a la Web (UNIMINUTO)**. Permite registrar préstamos bibliotecarios desde un formulario web validado, almacenarlos en una base de datos relacional MySQL mediante una API REST en Node.js/Express y consultar el historial en tiempo real desde una interfaz responsiva.

## Tecnologías utilizadas

* **Frontend:** HTML5 semántico, CSS3 (variables CSS `:root`, CSS Grid, `@media` queries y tarjetas responsivas) y JavaScript nativo (`Fetch API`).
* **Backend:** Node.js (carga nativa de variables de entorno con `process.loadEnvFile()`) y Express.js (`express.json()` integrado y servicio de archivos estáticos con bloqueo de archivos ocultos).
* **Base de datos:** MySQL (`mysql2` con consultas parametrizadas y usuario dedicado con permisos mínimos).

## Funcionalidades y mejoras implementadas

* **Seguridad y configuración:**
  * Usuario dedicado de MySQL (`biblioteca_app`) con permisos mínimos (`SELECT`, `INSERT`) únicamente sobre la base de datos `biblioteca`.
  * Manejo de credenciales mediante archivo `.env` (excluido en `.gitignore`) y plantilla `.env.example`.
  * Bloqueo de acceso público a archivos ocultos (`express.static(__dirname, { dotfiles: 'deny' })`).
* **Backend y API REST (`app.js`):**
  * Reemplazo de `body-parser` por el middleware nativo `express.json()`.
  * Validación en el servidor de campos obligatorios, formato de fecha (`AAAA-MM-DD`) y rango lógico (`fecha_devolucion >= fecha_prestamo`), respondiendo con código HTTP `400` ante datos inválidos.
  * Nuevo endpoint `GET /api/prestamos` para listar los registros almacenados ordenados del más reciente al más antiguo.
* **Interfaz, estilos y experiencia de usuario (`index.html`, `styles.css`, `conexion.js`):**
  * Hoja de estilos externa `styles.css` vinculada en el `<head>`, con paleta definida en variables CSS, `box-sizing: border-box`, estados `:hover`/`:focus-visible` y mensajes diferenciados de éxito y error.
  * Diseño responsivo con CSS Grid (dos columnas en escritorio y una columna en móviles) donde la tabla de préstamos se adapta a tarjetas verticales en pantallas pequeñas (`<= 640px`).
  * Validación en el cliente con `type="submit"`, atributo `required`, ajuste dinámico de la fecha mínima de devolución (`min`) y limpieza automática de mensajes al editar el formulario.
  * Consulta automática al cargar la página, actualización inmediata tras cada registro, buscador en tiempo real por estudiante o título, contador de registros e insignias de estado (`Vigente` / `Vencido`).

## Estructura del proyecto

```text
desarrollo-software-orientado-web/
├── .gitignore
├── README.md
└── Mi primera Aplicación Web/
    ├── index.html       # Estructura semántica HTML5 (formulario y listado de préstamos)
    ├── styles.css       # Hoja de estilos responsiva, variables CSS y estados visuales
    ├── conexion.js      # Validaciones del cliente, peticiones POST/GET con Fetch API y buscador
    ├── app.js           # Servidor Express, carga de .env, endpoints REST y conexión MySQL
    ├── database.sql     # Creación de BD biblioteca, tabla prestamos y usuario biblioteca_app
    ├── .env.example     # Plantilla de variables de entorno para la conexión a MySQL
    └── package.json     # Configuración del proyecto, scripts y dependencias
```

> **Nota:** Los archivos locales `.env`, `node_modules/` y `package-lock.json` están excluidos del repositorio mediante `.gitignore`.

## Puesta en marcha

**Requisitos previos:** Node.js `>= 20.12` (para `process.loadEnvFile()`) y MySQL Server / MySQL Workbench.

1. **Crear la base de datos y el usuario dedicado:**
   Ejecutar `database.sql` en MySQL Workbench para crear el esquema `biblioteca`, la tabla `prestamos` y el usuario `biblioteca_app` con permisos `SELECT, INSERT` (reemplazando `tu_contrasena_segura` por la contraseña que elijas).
2. **Configurar variables de entorno:**
   Dentro de `Mi primera Aplicación Web/`, copiar `.env.example` como `.env` y colocar las credenciales reales:
   ```env
   DB_HOST=localhost
   DB_USER=biblioteca_app
   DB_PASSWORD=tu_contrasena_segura
   DB_NAME=biblioteca
   PORT=3000
   ```
3. **Instalar dependencias:**
   ```bash
   cd "Mi primera Aplicación Web"
   npm install
   ```
4. **Iniciar el servidor:**
   ```bash
   npm start
   ```
   Abrir el navegador en `http://localhost:3000`.

## Endpoints de la API

### `GET /api/prestamos`

Obtiene la lista de préstamos registrados ordenados del más reciente al más antiguo (`ORDER BY id DESC`).

Ejemplo de respuesta (`200 OK`):

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "nombre": "Gabriel García",
      "titulo": "Cien Años de Soledad",
      "fecha_prestamo": "2026-11-24",
      "fecha_devolucion": "2026-12-05"
    }
  ]
}
```

### `POST /api/registrar_prestamo`

Valida e inserta un nuevo préstamo en la tabla `prestamos` mediante consulta parametrizada.

Ejemplo de cuerpo (`application/json`):

```json
{
  "nombre": "Juan Pérez",
  "titulo": "El Señor de los Anillos",
  "fecha_prestamo": "2026-12-01",
  "fecha_devolucion": "2026-12-15"
}
```

Respuestas posibles:
* **`200 OK`:** Préstamo registrado con éxito (`{ "success": true, "message": "Préstamo registrado con éxito." }`).
* **`400 Bad Request`:** Faltan campos obligatorios, el formato de fecha no es `AAAA-MM-DD` o la fecha de devolución es anterior a la de préstamo.
* **`500 Internal Server Error`:** Error al ejecutar la inserción en la base de datos.
