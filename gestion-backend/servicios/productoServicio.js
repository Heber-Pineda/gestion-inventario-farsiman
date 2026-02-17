const { obtenerConexion, sql } = require('../configuracion/conexionBaseDatos');

async function listarProductos() {

    const conexion = await obtenerConexion();

    const resultado = await conexion.request()
        .query(`
            SELECT ProductoId, Nombre
            FROM Producto
            WHERE Activo = 1
            ORDER BY Nombre
        `);

    return resultado.recordset;
}

module.exports = {
    listarProductos
};
