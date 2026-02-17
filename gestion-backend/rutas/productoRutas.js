const express = require('express');
const productoControlador = require('../controladores/productoControlador');

const enrutador = express.Router();

enrutador.get('/', productoControlador.listarProductos);

module.exports = enrutador;
