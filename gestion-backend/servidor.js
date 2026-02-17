const express = require('express');
const aplicacion = express();
const cors = require('cors');
require('dotenv').config();

aplicacion.use(cors());

aplicacion.use(express.json());

const salidaInventarioRutas = require('./rutas/salidaInventarioRutas');
const autenticacionRutas = require('./rutas/autenticacionRutas');
const sucursalRutas = require('./rutas/sucursalRutas');
const productoRutas = require('./rutas/productoRutas');


aplicacion.use('/productos', productoRutas);
aplicacion.use('/sucursales', sucursalRutas);
aplicacion.use('/salidas', salidaInventarioRutas);
aplicacion.use('/autenticacion', autenticacionRutas);

aplicacion.listen(process.env.PUERTO, () => {
    console.log(`Servidor ejecutándose en el puerto ${process.env.PUERTO}`);
});
