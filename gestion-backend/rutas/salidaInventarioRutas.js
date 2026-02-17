const express = require('express');
const salidaInventarioControlador = require('../controladores/salidaInventarioControlador');

const enrutador = express.Router();

enrutador.post('/registrar', salidaInventarioControlador.registrarSalidaInventario);
enrutador.get('/', salidaInventarioControlador.listarSalidasInventario);
enrutador.put('/:id/recibir', salidaInventarioControlador.recibirSalidaInventario);

module.exports = enrutador;
