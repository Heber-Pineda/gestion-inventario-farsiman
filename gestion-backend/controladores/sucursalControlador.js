const sucursalServicio = require('../servicios/sucursalServicio');

async function listarSucursales(req, res) {

    try {

        const resultado = await sucursalServicio.listarSucursales();

        return res.status(200).json(resultado);

    } catch (error) {

        return res.status(400).json({
            mensaje: error.message
        });
    }
}

module.exports = {
    listarSucursales
};
