# Sistema de Gestión de Inventario

Proyecto desarrollado como parte de la Evaluación

## Tecnologías utilizadas

- Node.js
- Express
- SQL Server
- Arquitectura en capas (Controladores, Servicios, Configuración)

## Configuración del proyecto

1. Clonar el repositorio
2. Instalar dependencias:

   npm install

3. Crear archivo .env con el siguiente contenido:

   PUERTO=3000
   BD_SERVIDOR=localhost\\SQLEXPRESS
   BD_USUARIO=appInventario
   BD_CONTRASENA=Inventario123!
   BD_BASEDATOS=GestionInventario

4. Ejecutar el servidor:

   node servidor.js

## Endpoints disponibles

### Autenticación

POST /autenticacion/login

Body:
{
  "nombreUsuario": "heber",
  "contrasena": "123456"
}

---

### Registrar salida

POST /salidas/registrar

Body:
{
  "usuarioCreacionId": 1,
  "sucursalId": 1,
  "productos": [
    {
      "productoId": 1,
      "cantidad": 5
    }
  ]
}

---

### Listar salidas

GET /salidas

Filtros opcionales:
- fechaInicio
- fechaFin
- sucursalId

---

### Recibir salida

PUT /salidas/{id}/recibir

Body:
{
  "usuarioRecepcionId": 1
}
