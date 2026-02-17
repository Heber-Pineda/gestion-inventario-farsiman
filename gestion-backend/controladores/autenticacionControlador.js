const autenticacionServicio = require('../servicios/autenticacionServicio');

async function iniciarSesion(req, res) {

    try {

        const { nombreUsuario, contrasena } = req.body;

        const resultado = await autenticacionServicio.iniciarSesion(
            nombreUsuario,
            contrasena
        );

        return res.status(200).json(resultado);

    } catch (error) {

        return res.status(400).json({
            mensaje: error.message
        });
    }
}

module.exports = {
    iniciarSesion
};
