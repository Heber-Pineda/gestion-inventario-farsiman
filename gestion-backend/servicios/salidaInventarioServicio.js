const { obtenerConexion, sql } = require('../configuracion/conexionBaseDatos');

async function registrarSalidaInventario(datosSalida) {

    const { usuarioCreacionId, sucursalId, productos } = datosSalida;

    if (!usuarioCreacionId || !sucursalId || !productos || productos.length === 0) {
        throw new Error('Datos incompletos para registrar la salida de inventario.');
    }

    const conexion = await obtenerConexion();
    const transaccion = new sql.Transaction(conexion);

    try {
        await transaccion.begin();

        const resultadoPerfil = await transaccion.request()
            .input('nombrePerfil', sql.NVarChar, 'Jefe de Bodega')
            .query(`
                SELECT PerfilId
                FROM Perfil
                WHERE Nombre = @nombrePerfil
                  AND Activo = 1
            `);

        if (resultadoPerfil.recordset.length === 0) {
            throw new Error('El perfil Jefe de Bodega no está configurado en el sistema.');
        }

        const perfilJefeBodegaId = resultadoPerfil.recordset[0].PerfilId;

        const resultadoUsuario = await transaccion.request()
            .input('usuarioId', sql.Int, usuarioCreacionId)
            .input('perfilId', sql.Int, perfilJefeBodegaId)
            .query(`
                SELECT UsuarioId
                FROM Usuario
                WHERE UsuarioId = @usuarioId
                  AND PerfilId = @perfilId
                  AND Activo = 1
            `);

        if (resultadoUsuario.recordset.length === 0) {
            throw new Error('El usuario no tiene permisos para registrar salidas de inventario.');
        }

        const resultadoEstadoEnviado = await transaccion.request()
            .input('nombreEstado', sql.NVarChar, 'Enviada a sucursal')
            .query(`
                SELECT EstadoSalidaInventarioId
                FROM EstadoSalidaInventario
                WHERE Nombre = @nombreEstado
            `);

        if (resultadoEstadoEnviado.recordset.length === 0) {
            throw new Error('El estado Enviada a sucursal no está configurado.');
        }

        const estadoEnviadoId = resultadoEstadoEnviado.recordset[0].EstadoSalidaInventarioId;

        const resultadoTotalPendiente = await transaccion.request()
            .input('sucursalId', sql.Int, sucursalId)
            .input('estadoId', sql.Int, estadoEnviadoId)
            .query(`
                SELECT ISNULL(SUM(TotalCosto), 0) AS TotalPendiente
                FROM SalidaInventario
                WHERE SucursalId = @sucursalId
                  AND EstadoSalidaInventarioId = @estadoId
            `);

        const totalPendiente = resultadoTotalPendiente.recordset[0].TotalPendiente;

        if (totalPendiente >= 5000) {
            throw new Error('La sucursal ya alcanzó el límite permitido de L 5000 en salidas pendientes.');
        }

        let detallesSalida = [];
        let totalUnidades = 0;
        let totalCosto = 0;

        for (const productoSolicitado of productos) {

            const { productoId, cantidad } = productoSolicitado;

            if (!productoId || cantidad === undefined || cantidad <= 0) {
                throw new Error('Datos de producto inválidos.');
            }

            const resultadoLotes = await transaccion.request()
                .input('productoId', sql.Int, productoId)
                .query(`
                    SELECT LoteProductoId, CantidadDisponible, CostoUnitario
                    FROM LoteProducto
                    WHERE ProductoId = @productoId
                      AND CantidadDisponible > 0
                      AND Activo = 1
                    ORDER BY FechaVencimiento ASC
                `);

            if (resultadoLotes.recordset.length === 0) {
                throw new Error('No hay inventario disponible para el producto solicitado.');
            }

            const lotesDisponibles = resultadoLotes.recordset;

            const cantidadDisponibleTotal = lotesDisponibles
                .reduce((suma, lote) => suma + lote.CantidadDisponible, 0);

            if (cantidadDisponibleTotal < cantidad) {
                throw new Error('Inventario insuficiente para el producto solicitado.');
            }

            let cantidadRestante = cantidad;

            for (const lote of lotesDisponibles) {

                if (cantidadRestante <= 0) {
                    break;
                }

                const cantidadTomada = Math.min(lote.CantidadDisponible, cantidadRestante);
                const costoTotalLote = cantidadTomada * lote.CostoUnitario;

                detallesSalida.push({
                    productoId: productoId,
                    loteProductoId: lote.LoteProductoId,
                    cantidad: cantidadTomada,
                    costoUnitario: lote.CostoUnitario,
                    costoTotal: costoTotalLote
                });

                totalUnidades += cantidadTomada;
                totalCosto += costoTotalLote;

                cantidadRestante -= cantidadTomada;
            }
        }

        const totalAcumuladoConNuevaSalida = totalPendiente + totalCosto;

        if (totalAcumuladoConNuevaSalida > 5000) {
            throw new Error('La salida excede el límite permitido de L 5000 para la sucursal.');
        }

        const numeroSalida = `SAL-${Date.now()}`;

        const resultadoInsercionSalida = await transaccion.request()
            .input('numeroSalida', sql.NVarChar, numeroSalida)
            .input('sucursalId', sql.Int, sucursalId)
            .input('usuarioCreacionId', sql.Int, usuarioCreacionId)
            .input('estadoSalidaInventarioId', sql.Int, estadoEnviadoId)
            .input('totalUnidades', sql.Int, totalUnidades)
            .input('totalCosto', sql.Decimal(18, 2), totalCosto)
            .query(`
                INSERT INTO SalidaInventario
                (
                    NumeroSalida,
                    FechaSalida,
                    SucursalId,
                    UsuarioCreacionId,
                    EstadoSalidaInventarioId,
                    TotalUnidades,
                    TotalCosto
                )
                OUTPUT INSERTED.SalidaInventarioId
                VALUES
                (
                    @numeroSalida,
                    SYSDATETIME(),
                    @sucursalId,
                    @usuarioCreacionId,
                    @estadoSalidaInventarioId,
                    @totalUnidades,
                    @totalCosto
                )
            `);

        const salidaInventarioId = resultadoInsercionSalida.recordset[0].SalidaInventarioId;

        for (const detalle of detallesSalida) {

            await transaccion.request()
                .input('salidaInventarioId', sql.Int, salidaInventarioId)
                .input('productoId', sql.Int, detalle.productoId)
                .input('loteProductoId', sql.Int, detalle.loteProductoId)
                .input('cantidad', sql.Int, detalle.cantidad)
                .input('costoUnitario', sql.Decimal(18, 2), detalle.costoUnitario)
                .input('costoTotal', sql.Decimal(18, 2), detalle.costoTotal)
                .query(`
                    INSERT INTO DetalleSalidaInventario
                    (
                        SalidaInventarioId,
                        ProductoId,
                        LoteProductoId,
                        Cantidad,
                        CostoUnitario,
                        CostoTotal
                    )
                    VALUES
                    (
                        @salidaInventarioId,
                        @productoId,
                        @loteProductoId,
                        @cantidad,
                        @costoUnitario,
                        @costoTotal
                    )
                `);

            await transaccion.request()
                .input('loteProductoId', sql.Int, detalle.loteProductoId)
                .input('cantidadDescontar', sql.Int, detalle.cantidad)
                .query(`
                    UPDATE LoteProducto
                    SET CantidadDisponible = CantidadDisponible - @cantidadDescontar
                    WHERE LoteProductoId = @loteProductoId
                `);
        }

        await transaccion.commit();

        return {
            mensaje: 'Salida registrada correctamente.',
            numeroSalida: numeroSalida
        };

    } catch (error) {
        await transaccion.rollback();
        throw error;
    }
}

async function listarSalidasInventario(filtros) {

    const { fechaInicio, fechaFin, sucursalId } = filtros;

    const conexion = await obtenerConexion();

    try {

        let consulta = `
            SELECT
                SI.SalidaInventarioId,
                SI.NumeroSalida,
                SI.FechaSalida,
                SI.TotalUnidades,
                SI.TotalCosto,
                ESI.Nombre AS Estado,
                UR.NombreCompleto AS UsuarioRecepcion,
                SI.FechaRecepcion
            FROM SalidaInventario SI
            INNER JOIN EstadoSalidaInventario ESI 
                ON SI.EstadoSalidaInventarioId = ESI.EstadoSalidaInventarioId
            LEFT JOIN Usuario UR 
                ON SI.UsuarioRecepcionId = UR.UsuarioId
            WHERE 1 = 1
        `;

        const solicitud = conexion.request();

        if (fechaInicio) {
            consulta += ` AND SI.FechaSalida >= @fechaInicio`;
            solicitud.input('fechaInicio', sql.DateTime2, fechaInicio);
        }

        if (fechaFin) {
            consulta += ` AND SI.FechaSalida <= @fechaFin`;
            solicitud.input('fechaFin', sql.DateTime2, fechaFin);
        }

        if (sucursalId) {
            consulta += ` AND SI.SucursalId = @sucursalId`;
            solicitud.input('sucursalId', sql.Int, sucursalId);
        }

        consulta += ` ORDER BY SI.FechaSalida DESC`;

        const resultado = await solicitud.query(consulta);

        return resultado.recordset;

    } catch (error) {
        throw error;
    }
}

async function recibirSalidaInventario(salidaInventarioId, usuarioRecepcionId) {

    if (!salidaInventarioId || !usuarioRecepcionId) {
        throw new Error('Datos incompletos para recibir la salida.');
    }

    const conexion = await obtenerConexion();
    const transaccion = new sql.Transaction(conexion);

    try {
        await transaccion.begin();

        const resultadoSalida = await transaccion.request()
            .input('salidaInventarioId', sql.Int, salidaInventarioId)
            .query(`
                SELECT EstadoSalidaInventarioId
                FROM SalidaInventario
                WHERE SalidaInventarioId = @salidaInventarioId
            `);

        if (resultadoSalida.recordset.length === 0) {
            throw new Error('La salida de inventario no existe.');
        }

        const resultadoEstadoEnviado = await transaccion.request()
            .input('nombreEstado', sql.NVarChar, 'Enviada a sucursal')
            .query(`
                SELECT EstadoSalidaInventarioId
                FROM EstadoSalidaInventario
                WHERE Nombre = @nombreEstado
            `);

        const estadoEnviadoId = resultadoEstadoEnviado.recordset[0].EstadoSalidaInventarioId;

        const estadoActualId = resultadoSalida.recordset[0].EstadoSalidaInventarioId;

        if (estadoActualId !== estadoEnviadoId) {
            throw new Error('La salida no puede ser recibida porque no está en estado Enviada a sucursal.');
        }

        const resultadoEstadoRecibido = await transaccion.request()
            .input('nombreEstado', sql.NVarChar, 'Recibida en sucursal')
            .query(`
                SELECT EstadoSalidaInventarioId
                FROM EstadoSalidaInventario
                WHERE Nombre = @nombreEstado
            `);

        const estadoRecibidoId = resultadoEstadoRecibido.recordset[0].EstadoSalidaInventarioId;

        await transaccion.request()
            .input('salidaInventarioId', sql.Int, salidaInventarioId)
            .input('estadoRecibidoId', sql.Int, estadoRecibidoId)
            .input('usuarioRecepcionId', sql.Int, usuarioRecepcionId)
            .query(`
                UPDATE SalidaInventario
                SET 
                    EstadoSalidaInventarioId = @estadoRecibidoId,
                    FechaRecepcion = SYSDATETIME(),
                    UsuarioRecepcionId = @usuarioRecepcionId
                WHERE SalidaInventarioId = @salidaInventarioId
            `);

        await transaccion.commit();

        return { mensaje: 'Salida recibida correctamente.' };

    } catch (error) {
        await transaccion.rollback();
        throw error;
    }
}


module.exports = {
    registrarSalidaInventario,
    listarSalidasInventario,
    recibirSalidaInventario
};
