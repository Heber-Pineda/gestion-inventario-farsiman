const express = require('express');
const autenticacionControlador = require('../controladores/autenticacionControlador');

const enrutador = express.Router();

enrutador.post('/login', autenticacionControlador.iniciarSesion);

module.exports = enrutador;
