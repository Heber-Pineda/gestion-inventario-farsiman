CREATE DATABASE GestionInventario;
GO

USE GestionInventario;
GO

CREATE TABLE Perfil
(
    PerfilId INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(100) NOT NULL,
    Activo BIT NOT NULL DEFAULT 1,

    CONSTRAINT UQ_Perfil_Nombre UNIQUE (Nombre)
);
GO

CREATE TABLE Usuario
(
    UsuarioId INT IDENTITY(1,1) PRIMARY KEY,
    NombreUsuario NVARCHAR(100) NOT NULL,
    ContrasenaHash NVARCHAR(255) NOT NULL,
    NombreCompleto NVARCHAR(150) NOT NULL,
    PerfilId INT NOT NULL,
    Activo BIT NOT NULL DEFAULT 1,
    FechaCreacion DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    CONSTRAINT UQ_Usuario_NombreUsuario UNIQUE (NombreUsuario),

    CONSTRAINT FK_Usuario_Perfil
        FOREIGN KEY (PerfilId)
        REFERENCES Perfil(PerfilId)
);
GO

CREATE TABLE Sucursal
(
    SucursalId INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(150) NOT NULL,
    Direccion NVARCHAR(250) NOT NULL,
    Activa BIT NOT NULL DEFAULT 1
);
GO


CREATE TABLE Producto
(
    ProductoId INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(150) NOT NULL,
    Activo BIT NOT NULL DEFAULT 1
);
GO


CREATE TABLE LoteProducto
(
    LoteProductoId INT IDENTITY(1,1) PRIMARY KEY,
    ProductoId INT NOT NULL,
    NumeroLote NVARCHAR(100) NOT NULL,
    FechaVencimiento DATE NOT NULL,
    CostoUnitario DECIMAL(18,2) NOT NULL,
    CantidadDisponible INT NOT NULL,
    Activo BIT NOT NULL DEFAULT 1,

    CONSTRAINT FK_LoteProducto_Producto
        FOREIGN KEY (ProductoId)
        REFERENCES Producto(ProductoId),

    CONSTRAINT CK_LoteProducto_CostoUnitario
        CHECK (CostoUnitario >= 0),

    CONSTRAINT CK_LoteProducto_CantidadDisponible
        CHECK (CantidadDisponible >= 0)
);
GO


CREATE TABLE EstadoSalidaInventario
(
    EstadoSalidaInventarioId INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(150) NOT NULL,

    CONSTRAINT UQ_EstadoSalidaInventario_Nombre UNIQUE (Nombre)
);
GO


INSERT INTO EstadoSalidaInventario (Nombre)
VALUES 
('Enviada a sucursal'),
('Recibida en sucursal');
GO

CREATE TABLE SalidaInventario
(
    SalidaInventarioId INT IDENTITY(1,1) PRIMARY KEY,
    NumeroSalida NVARCHAR(50) NOT NULL,
    FechaSalida DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    SucursalId INT NOT NULL,
    UsuarioCreacionId INT NOT NULL,
    EstadoSalidaInventarioId INT NOT NULL,
    FechaRecepcion DATETIME2 NULL,
    UsuarioRecepcionId INT NULL,
    TotalUnidades INT NOT NULL DEFAULT 0,
    TotalCosto DECIMAL(18,2) NOT NULL DEFAULT 0,

    CONSTRAINT UQ_SalidaInventario_NumeroSalida UNIQUE (NumeroSalida),

    CONSTRAINT FK_SalidaInventario_Sucursal
        FOREIGN KEY (SucursalId)
        REFERENCES Sucursal(SucursalId),

    CONSTRAINT FK_SalidaInventario_UsuarioCreacion
        FOREIGN KEY (UsuarioCreacionId)
        REFERENCES Usuario(UsuarioId),

    CONSTRAINT FK_SalidaInventario_UsuarioRecepcion
        FOREIGN KEY (UsuarioRecepcionId)
        REFERENCES Usuario(UsuarioId),

    CONSTRAINT FK_SalidaInventario_Estado
        FOREIGN KEY (EstadoSalidaInventarioId)
        REFERENCES EstadoSalidaInventario(EstadoSalidaInventarioId),

    CONSTRAINT CK_SalidaInventario_TotalUnidades
        CHECK (TotalUnidades >= 0),

    CONSTRAINT CK_SalidaInventario_TotalCosto
        CHECK (TotalCosto >= 0)
);
GO

CREATE TABLE DetalleSalidaInventario
(
    DetalleSalidaInventarioId INT IDENTITY(1,1) PRIMARY KEY,
    SalidaInventarioId INT NOT NULL,
    ProductoId INT NOT NULL,
    LoteProductoId INT NOT NULL,
    Cantidad INT NOT NULL,
    CostoUnitario DECIMAL(18,2) NOT NULL,
    CostoTotal DECIMAL(18,2) NOT NULL,

    CONSTRAINT FK_DetalleSalidaInventario_Salida
        FOREIGN KEY (SalidaInventarioId)
        REFERENCES SalidaInventario(SalidaInventarioId),

    CONSTRAINT FK_DetalleSalidaInventario_Producto
        FOREIGN KEY (ProductoId)
        REFERENCES Producto(ProductoId),

    CONSTRAINT FK_DetalleSalidaInventario_Lote
        FOREIGN KEY (LoteProductoId)
        REFERENCES LoteProducto(LoteProductoId),

    CONSTRAINT CK_DetalleSalidaInventario_Cantidad
        CHECK (Cantidad > 0),

    CONSTRAINT CK_DetalleSalidaInventario_CostoUnitario
        CHECK (CostoUnitario >= 0),

    CONSTRAINT CK_DetalleSalidaInventario_CostoTotal
        CHECK (CostoTotal >= 0)
);
GO

SELECT * FROM sys.tables;
