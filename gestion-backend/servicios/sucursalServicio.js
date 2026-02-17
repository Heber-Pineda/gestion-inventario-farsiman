const { obtenerConexion, sql } = require('../configuracion/conexionBaseDatos');

async function listarSucursales() {

    const conexion = await obtenerConexion();

    const resultado = await conexion.request()
        .query(`
            SELECT SucursalId, Nombre
            FROM Sucursal
            WHERE Activa = 1
            ORDER BY Nombre
        `);

    return resultado.recordset;
}

module.exports = {
    listarSucursales
};
