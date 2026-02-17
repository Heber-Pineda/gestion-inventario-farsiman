const { obtenerConexion, sql } = require('../configuracion/conexionBaseDatos');

async function iniciarSesion(nombreUsuario, contrasena) {

    if (!nombreUsuario || !contrasena) {
        throw new Error('Debe proporcionar nombre de usuario y contraseña.');
    }

    const conexion = await obtenerConexion();

    const resultado = await conexion.request()
        .input('nombreUsuario', sql.NVarChar, nombreUsuario)
        .query(`
            SELECT 
                U.UsuarioId,
                U.NombreUsuario,
                U.ContrasenaHash,
                U.NombreCompleto,
                U.Activo,
                P.Nombre AS Perfil
            FROM Usuario U
            INNER JOIN Perfil P ON U.PerfilId = P.PerfilId
            WHERE U.NombreUsuario = @nombreUsuario
        `);

    if (resultado.recordset.length === 0) {
        throw new Error('Usuario o contraseña incorrectos.');
    }

    const usuario = resultado.recordset[0];

    if (!usuario.Activo) {
        throw new Error('El usuario está inactivo.');
    }

    if (usuario.ContrasenaHash !== contrasena) {
        throw new Error('Usuario o contraseña incorrectos.');
    }

    return {
        usuarioId: usuario.UsuarioId,
        nombreUsuario: usuario.NombreUsuario,
        nombreCompleto: usuario.NombreCompleto,
        perfil: usuario.Perfil
    };
}

module.exports = {
    iniciarSesion
};
