# Registro de Préstamos de Libros

Aplicación web cliente-servidor desarrollada para la actividad **Semana 6 – Desarrollo de Software Orientado a la Web (UNIMINUTO)**. Permite registrar préstamos bibliotecarios desde un formulario web y almacenarlos en una base de datos relacional MySQL mediante una API REST en Node.js.

## Tecnologías utilizadas

* **Frontend:** HTML5 y JavaScript nativo (`Fetch API`).
* **Backend:** Node.js, Express.js y `body-parser`.
* **Base de datos:** MySQL (`mysql2` con consultas parametrizadas).

## Estructura del proyecto

```text
desarrollo-software-orientado-web/
├── .gitignore
├── README.md
└── Mi primera Aplicación Web/
    ├── index.html       # Formulario de registro de préstamos
    ├── conexion.js      # Captura de datos del DOM y petición HTTP POST en JSON
    ├── app.js           # Servidor Express, entrega de archivos estáticos y conexión MySQL
    ├── database.sql     # Script de creación de la base de datos biblioteca y tabla prestamos
    └── package.json     # Configuración del proyecto y dependencias
```

## Puesta en marcha

1. **Crear la base de datos:** Ejecutar `database.sql` en MySQL Workbench para crear el esquema `biblioteca` y la tabla `prestamos`.
2. **Configurar credenciales:** Revisar en `app.js` los datos de conexión (`host`, `user`, `password` y `database`) acordes a la instancia local de MySQL (puerto `3306`).
3. **Instalar dependencias:**
   ```bash
   cd "Mi primera Aplicación Web"
   npm install
   ```
4. **Iniciar el servidor:**
   ```bash
   node app.js
   ```
   Abrir el navegador en `http://localhost:3000`.

## Endpoint de la API

* **`POST /api/registrar_prestamo`** — Inserta un nuevo préstamo en la tabla `prestamos`.

Ejemplo de cuerpo (`application/json`):

```json
{
  "nombre": "Juan Pérez",
  "titulo": "El Señor de los Anillos",
  "fecha_prestamo": "2023-09-01",
  "fecha_devolucion": "2023-09-15"
}
```
