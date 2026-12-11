-- Datos ficticios para una base recién creada. Importar una sola vez en local.
SET NAMES utf8mb4;
START TRANSACTION;

INSERT INTO estrella_dental.usuarios
    (id_usuario, nombre, email, password_hash, rol)
VALUES
    (1, 'Administración Demo', 'admin@estrella-dental.example', '$2y$12$EUoKZDZZIe43sdM0ChdLm.XtNyDO9JBL1dcOzD8gb7u6rOlq8K2MC', 'admin'),
    (2, 'Invitado Demo', 'invitado@estrella-dental.example', '$2y$12$xVDbksv.1yIqhYLnC.6DF.xfEqd0IRhPIgyFGB2Xga47WM4NYy/2e', 'invitado');

INSERT INTO estrella_dental.pacientes
    (id_paciente, nombres, apellidos, ci, fecha_nacimiento, telefono, email, direccion)
VALUES
    (1, 'Alma Lucía', 'Prado Niebla', 'DEMO-001', '1988-02-14', NULL, 'paciente1@estrella-dental.example', 'Calle Ficticia 1, Zona Demo'),
    (2, 'Bruno Elías', 'Río Claro', 'DEMO-002', '1995-07-09', NULL, 'paciente2@estrella-dental.example', 'Calle Ficticia 2, Zona Demo'),
    (3, 'Celia Inés', 'Vega Azul', 'DEMO-003', '1979-11-22', NULL, 'paciente3@estrella-dental.example', 'Calle Ficticia 3, Zona Demo'),
    (4, 'Darío Luis', 'Monte Alba', 'DEMO-004', '2001-04-15', NULL, 'paciente4@estrella-dental.example', 'Calle Ficticia 4, Zona Demo'),
    (5, 'Eva Sofía', 'Luna Prado', 'DEMO-005', '1992-06-21', NULL, 'paciente5@estrella-dental.example', 'Calle Ficticia 5, Zona Demo'),
    (6, 'Fabián Andrés', 'Norte Sol', 'DEMO-006', '1984-09-03', NULL, 'paciente6@estrella-dental.example', 'Calle Ficticia 6, Zona Demo'),
    (7, 'Gaia Isabel', 'Bosque Ríos', 'DEMO-007', '2005-08-18', NULL, 'paciente7@estrella-dental.example', 'Calle Ficticia 7, Zona Demo'),
    (8, 'Hugo Tomás', 'Valle Brisa', 'DEMO-008', '1968-01-12', NULL, 'paciente8@estrella-dental.example', 'Calle Ficticia 8, Zona Demo'),
    (9, 'Iris Elena', 'Campo Alba', 'DEMO-009', '2010-10-25', NULL, 'paciente9@estrella-dental.example', 'Calle Ficticia 9, Zona Demo'),
    (10, 'Julián Mateo', 'Sierra Nube', 'DEMO-010', '1999-05-07', NULL, 'paciente10@estrella-dental.example', 'Calle Ficticia 10, Zona Demo');

INSERT INTO estrella_dental.tratamientos
    (id_tratamiento, nombre, descripcion, precio, duracion_minutos)
VALUES
    (1, 'Consulta odontológica', 'Valoración inicial y revisión bucal.', 80.00, 30),
    (2, 'Profilaxis dental', 'Limpieza profesional y pulido.', 180.00, 45),
    (3, 'Restauración con resina', 'Restauración de una pieza dental.', 270.00, 60),
    (4, 'Extracción simple', 'Extracción de una pieza dental.', 320.00, 45),
    (5, 'Endodoncia unirradicular', 'Tratamiento de conducto en una pieza unirradicular.', 780.00, 90),
    (6, 'Sellado de fosas y fisuras', 'Sellado preventivo por pieza.', 130.00, 30),
    (7, 'Aplicación tópica de flúor', 'Aplicación de barniz fluorado.', 110.00, 25),
    (8, 'Blanqueamiento en consultorio', 'Sesión de blanqueamiento dental.', 950.00, 75);

INSERT INTO estrella_dental.paciente_tratamiento
    (id, id_paciente, id_tratamiento, fecha_inicio, fecha_fin, estado, observaciones, precio_acordado)
VALUES
    (1, 1, 1, '2026-12-01', '2026-12-01', 'completado', NULL, 75.00),
    (2, 1, 2, '2026-12-05', '2026-12-05', 'completado', NULL, 170.00),
    (3, 2, 3, '2026-12-03', NULL, 'en_proceso', NULL, 250.00),
    (4, 2, 1, '2026-12-02', '2026-12-02', 'completado', NULL, 80.00),
    (5, 3, 5, '2026-12-07', NULL, 'en_proceso', NULL, 750.00),
    (6, 4, 4, '2026-12-08', '2026-12-08', 'completado', NULL, 310.00),
    (7, 5, 8, '2026-12-17', NULL, 'pendiente', NULL, 900.00),
    (8, 6, 2, '2026-12-04', '2026-12-04', 'cancelado', 'Cita cancelada en el escenario de demostración.', 180.00),
    (9, 6, 1, '2026-12-06', '2026-12-06', 'completado', NULL, 80.00),
    (10, 7, 7, '2026-12-09', '2026-12-09', 'completado', NULL, 110.00),
    (11, 8, 3, '2026-12-19', NULL, 'pendiente', NULL, 270.00),
    (12, 9, 6, '2026-12-20', NULL, 'pendiente', NULL, 130.00),
    (13, 9, 7, '2026-12-10', '2026-12-10', 'completado', NULL, 105.00),
    (14, 10, 4, '2026-12-11', NULL, 'cancelado', NULL, 320.00),
    (15, 10, 2, '2026-12-12', '2026-12-12', 'completado', NULL, 175.00),
    (16, 1, 2, '2026-12-23', NULL, 'pendiente', NULL, 180.00);

COMMIT;
