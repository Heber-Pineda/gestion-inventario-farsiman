const productoServicio = require('../servicios/productoServicio');

async function listarProductos(req, res) {

    try {

        const resultado = await productoServicio.listarProductos();

        return res.status(200).json(resultado);

    } catch (error) {

        return res.status(400).json({
            mensaje: error.message
        });
    }
}

module.exports = {
    listarProductos
};
