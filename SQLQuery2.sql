use GestionInventario

CREATE LOGIN appInventario
WITH PASSWORD = 'Inventario123!';
GO

USE GestionInventario;
GO

CREATE USER appInventario FOR LOGIN appInventario;
GO

ALTER ROLE db_owner ADD MEMBER appInventario;
GO

INSERT INTO Perfil (Nombre)
VALUES ('Jefe de Bodega');

SELECT * FROM Perfil;

SELECT UsuarioId, PerfilId, Activo
FROM Usuario;


UPDATE Usuario
SET PerfilId = 1
WHERE UsuarioId = 1;


SELECT 
    U.UsuarioId,
    U.NombreUsuario,
    U.PerfilId,
    P.Nombre AS NombrePerfil,
    U.Activo
FROM Usuario U
LEFT JOIN Perfil P ON U.PerfilId = P.PerfilId;

INSERT INTO Usuario
(
    NombreUsuario,
    ContrasenaHash,
    NombreCompleto,
    PerfilId,
    Activo
)
VALUES
(
    'heber',
    '123456',
    'Heber Enoc',
    (SELECT PerfilId FROM Perfil WHERE Nombre = 'Jefe de Bodega'),
    1
);


SELECT 
    U.UsuarioId,
    U.NombreUsuario,
    P.Nombre AS NombrePerfil,
    U.Activo
FROM Usuario U
INNER JOIN Perfil P ON U.PerfilId = P.PerfilId;

INSERT INTO Producto (Nombre)
VALUES ('Producto Prueba');

SELECT * FROM Producto;

INSERT INTO LoteProducto
(
    ProductoId,
    NumeroLote,
    FechaVencimiento,
    CostoUnitario,
    CantidadDisponible,
    Activo
)
VALUES
(
    1,
    'L001',
    '2026-12-31',
    100,
    50,
    1
);

SELECT * FROM LoteProducto;

INSERT INTO Sucursal
(
    Nombre,
    Direccion,
    Activa
)
VALUES
(
    'Sucursal Central',
    'Tegucigalpa',
    1
);

SELECT * FROM Sucursal;

SELECT SalidaInventarioId, NumeroSalida
FROM SalidaInventario;


