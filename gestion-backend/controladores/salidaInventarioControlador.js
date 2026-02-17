const salidaInventarioServicio = require('../servicios/salidaInventarioServicio');

async function registrarSalidaInventario(req, res) {

    try {
        const datosSalida = req.body;

        const resultado = await salidaInventarioServicio.registrarSalidaInventario(datosSalida);

        return res.status(200).json(resultado);

    } catch (error) {
        return res.status(400).json({
            mensaje: error.message
        });
    }
}

async function listarSalidasInventario(req, res) {

    try {

        const filtros = {
            fechaInicio: req.query.fechaInicio,
            fechaFin: req.query.fechaFin,
            sucursalId: req.query.sucursalId
        };

        const resultado = await salidaInventarioServicio.listarSalidasInventario(filtros);

        return res.status(200).json(resultado);

    } catch (error) {
        return res.status(400).json({
            mensaje: error.message
        });
    }
}

async function recibirSalidaInventario(req, res) {

    try {

        const salidaInventarioId = parseInt(req.params.id);
        const { usuarioRecepcionId } = req.body;

        const resultado = await salidaInventarioServicio.recibirSalidaInventario(
            salidaInventarioId,
            usuarioRecepcionId
        );

        return res.status(200).json(resultado);

    } catch (error) {
        return res.status(400).json({
            mensaje: error.message
        });
    }
}

module.exports = {
    registrarSalidaInventario,
    listarSalidasInventario,
    recibirSalidaInventario
};
