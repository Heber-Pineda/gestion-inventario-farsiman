const sql = require('mssql');
require('dotenv').config();

const configuracion = {
    user: process.env.BD_USUARIO,
    password: process.env.BD_CONTRASENA,
    server: process.env.BD_SERVIDOR,
    database: process.env.BD_BASEDATOS,
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

async function obtenerConexion() {
    try {
        const conexion = await sql.connect(configuracion);
        return conexion;
    } catch (error) {
        console.error('Error al conectar a la base de datos:', error);
        throw error;
    }
}

module.exports = {
    obtenerConexion,
    sql
};
