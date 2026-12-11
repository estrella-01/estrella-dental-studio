-- MariaDB 10.11 · ejecutar una vez en una instalación nueva.
CREATE DATABASE estrella_dental
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE estrella_dental.usuarios (
    id_usuario INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password_hash VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    rol ENUM('admin', 'invitado') NOT NULL DEFAULT 'invitado',
    activo TINYINT UNSIGNED NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_usuario),
    CONSTRAINT uq_usuarios_email UNIQUE (email),
    CONSTRAINT chk_usuarios_rol CHECK (rol IN ('admin', 'invitado')),
    CONSTRAINT chk_usuarios_activo CHECK (activo IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE estrella_dental.pacientes (
    id_paciente INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    ci VARCHAR(30) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    telefono VARCHAR(30) NULL,
    email VARCHAR(254) NULL,
    direccion VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_paciente),
    CONSTRAINT uq_pacientes_ci UNIQUE (ci)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE estrella_dental.tratamientos (
    id_tratamiento INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    duracion_minutos SMALLINT UNSIGNED NOT NULL,
    activo TINYINT UNSIGNED NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_tratamiento),
    CONSTRAINT chk_tratamientos_precio CHECK (precio >= 0),
    CONSTRAINT chk_tratamientos_duracion CHECK (duracion_minutos > 0),
    CONSTRAINT chk_tratamientos_activo CHECK (activo IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE estrella_dental.paciente_tratamiento (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_paciente INT UNSIGNED NOT NULL,
    id_tratamiento INT UNSIGNED NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NULL,
    estado ENUM('pendiente', 'en_proceso', 'completado', 'cancelado')
        NOT NULL DEFAULT 'pendiente',
    observaciones TEXT NULL,
    precio_acordado DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (id),
    KEY idx_pt_paciente_fecha (id_paciente, fecha_inicio),
    KEY idx_pt_tratamiento (id_tratamiento),
    KEY idx_pt_estado_fecha (estado, fecha_inicio),
    CONSTRAINT fk_pt_paciente FOREIGN KEY (id_paciente)
        REFERENCES estrella_dental.pacientes (id_paciente)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_pt_tratamiento FOREIGN KEY (id_tratamiento)
        REFERENCES estrella_dental.tratamientos (id_tratamiento)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT chk_pt_precio CHECK (precio_acordado >= 0),
    CONSTRAINT chk_pt_fechas CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio),
    CONSTRAINT chk_pt_estado CHECK (estado IN ('pendiente', 'en_proceso', 'completado', 'cancelado'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
