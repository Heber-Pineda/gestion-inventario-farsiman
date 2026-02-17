const express = require('express');
const sucursalControlador = require('../controladores/sucursalControlador');

const enrutador = express.Router();

enrutador.get('/', sucursalControlador.listarSucursales);

module.exports = enrutador;
