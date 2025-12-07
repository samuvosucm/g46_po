const pool = require('../db');

function createVehicle(v, callback) {
    pool.getConnection(function (err, con) {
        if (err) return callback(err);

        // Check if a vehicle with the same matricula exists
        const checkSql = `SELECT id_vehiculo, activo FROM vehiculos WHERE matricula = ? LIMIT 1`;
        con.query(checkSql, [v.matricula], function (err, result) {
            if (err) {
                con.release();
                return callback(err);
            }

            if (result.length > 0) {
                const existingVehicle = result[0];

                if (existingVehicle.activo === 1) {
                    con.release();
                    const err = new Error('El vehículo ya existe');
                    err.code = 'ALREADY_EXISTS';
                    err.id = existingVehicle.id_vehiculo;
                    
                    return callback(err);
                } else {
                    // Reactivate and update inactive vehicle
                    const reactivateSql = `
                        UPDATE vehiculos
                        SET marca = ?, modelo = ?, anio_matriculacion = ?, numero_plazas = ?, id_concesionario = ?, imagen = ?, autonomia_km = ?, color = ?, activo = 1
                        WHERE id_vehiculo = ?
                    `;
                    con.query(
                        reactivateSql,
                        [v.marca, v.modelo, v.anio_matriculacion, v.numero_plazas, v.id_concesionario, v.imagen, v.autonomia_km, v.color, existingVehicle.id_vehiculo],
                        function (err, result) {
                            con.release();
                            if (err) return callback(err);
                            callback(null, { action: 'reactivated', id: existingVehicle.id_vehiculo });
                        }
                    );
                }
            } else {
                // Create new vehicle
                const insertSql = `
                    INSERT INTO vehiculos(matricula, marca, modelo, anio_matriculacion, numero_plazas, id_concesionario, imagen, color, autonomia_km, activo)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
                `;
                con.query(
                    insertSql,
                    [v.matricula, v.marca, v.modelo, v.anio_matriculacion, v.numero_plazas, v.id_concesionario, v.imagen, v.color, v.autonomia_km],
                    function (err, result) {
                        con.release();
                        if (err) return callback(err);
                        callback(null, { action: 'created', id: result.insertId });
                    }
                );
            }
        });
    });
}

function getAllVehicles(filtros = {}, callback) {
    pool.getConnection(function (err, con) {
        if (err)
            callback(err);
        else {
            let sql = `
                SELECT
                    v.id_vehiculo,
                    v.matricula,
                    v.marca,
                    v.modelo,
                    v.anio_matriculacion,
                    v.numero_plazas,
                    v.autonomia_km,
                    v.color,
                    v.imagen,
                    v.estado,
                    v.id_concesionario,
                    c.nombre AS nombre_concesionario
                FROM vehiculos v
                LEFT JOIN concesionarios c
                ON v.id_concesionario = c.id_concesionario
                WHERE v.activo = 1

            `;

            const params = [];

            if (filtros.concesionario) {
                sql += 'AND v.id_concesionario = ?';
                params.push(filtros.concesionario);
            };

            if (filtros.ciudad) {
                sql += 'AND c.ciudad LIKE ?';
                params.push(`%${filtros.ciudad}%`);
            }


            if (filtros.autonomiaMin) {
                sql += ' AND v.autonomia_km >= ?';
                params.push(filtros.autonomiaMin);
            }

            if (filtros.plazas) {
                sql += ' AND v.numero_plazas = ?';
                params.push(filtros.plazas);
            }

            if (filtros.color) {
                sql += ' AND v.color LIKE ?';
                params.push(`%${filtros.color}%`);
            }


            con.query(sql, params, function (err, result) {
                con.release();
                if (err)
                    callback(err);
                else
                    callback(null, result);
            });
        }
    });
}


function getVehiculosByConcesionarioId({ concesionarioId, filtros = {} }, callback) {
    pool.getConnection(function (err, con) {
        if (err)
            callback(err);
        else {
            let sql = `
            SELECT
                v.id_vehiculo,
                v.matricula,
                v.marca,
                v.modelo,
                v.anio_matriculacion,
                v.numero_plazas,
                v.autonomia_km,
                v.color,
                v.imagen,
                v.estado,
                v.id_concesionario,
                c.nombre AS nombre_concesionario
            FROM vehiculos v
            LEFT JOIN concesionarios c
            ON v.id_concesionario = c.id_concesionario
            WHERE v.activo = 1
            AND v.estado = 'disponible'
            AND v.id_concesionario = ?
        `;

            const params = [concesionarioId,];

            if (filtros.autonomiaMin) {
                sql += ' AND v.autonomia_km >= ?';
                params.push(filtros.autonomiaMin);
            }

            if (filtros.plazas) {
                sql += ' AND v.numero_plazas = ?';
                params.push(filtros.plazas);
            }

            if (filtros.color) {
                sql += ' AND v.color LIKE ?';
                params.push(`%${filtros.color}%`);
            }

            con.query(sql, params, function (err, result) {
                con.release();
                if (err)
                    callback(err);
                else
                    callback(null, result);
            });
        }
    });
};

function countVehicles(callback) {
    pool.getConnection(function (err, con) {
        if (err)
            callback(err);
        else {
            const sql = "SELECT COUNT(*) AS total FROM vehiculos WHERE v.activo = 1";

            con.query(sql, function (err, result) {
                con.release();
                if (err)
                    callback(err);
                else
                    callback(null, result[0].total);
            })
        }
    })
};

function deleteVehiculoById(id, callback) {
    pool.getConnection(function (err, con) {
        if (err)
            callback(err);
        else {
            const sql = "UPDATE vehiculos SET activo = 0 WHERE id_vehiculo = ?";

            con.query(sql, [id], function (err, result) {
                con.release();
                if (err)
                    callback(err);
                else
                    callback(null, result.affectedRows);
            })
        }
    })
};

function updateVehiculoById(id, v, callback) {
    pool.getConnection(function (err, con) {
        if (err) return callback(err);

        let sql = 'UPDATE vehiculos SET matricula = ?, marca = ?, modelo = ?, anio_matriculacion = ?, numero_plazas = ?, autonomia_km = ?, color = ?, estado = ?, id_concesionario = ?';
        const params = [v.matricula, v.marca, v.modelo, v.anio_matriculacion, v.numero_plazas, v.autonomia_km, v.color, v.estado, v.id_concesionario];

        // Only update imagen if v.imagen is not null
        if (v.imagen) {
            sql += ', imagen = ?';
            params.push(v.imagen);
        }

        sql += ' WHERE id_vehiculo = ?';
        params.push(id);

        con.query(sql, params, function (err, result) {
            con.release();
            if (err) callback(err);
            else callback(null, result.affectedRows);
        });
    });
}

function getVehicleById(id, callback) {
    pool.getConnection(function (err, con) {
        if (err) {
            callback(err);
        } else {
            const sql = `
                SELECT
                    v.id_vehiculo,
                    v.matricula,
                    v.marca,
                    v.modelo,
                    v.anio_matriculacion,
                    v.numero_plazas,
                    v.autonomia_km,
                    v.color,
                    v.imagen,
                    v.estado,
                    v.id_concesionario,
                    c.nombre AS nombre_concesionario
                FROM vehiculos v
                LEFT JOIN concesionarios c
                ON v.id_concesionario = c.id_concesionario
                WHERE v.activo = 1
                AND v.id_vehiculo = ?
            `;

            con.query(sql, [id], function (err, result) {
                con.release();
                if (err) {
                    callback(err);
                } else {
                    callback(null, result[0]); // return single vehicle
                }
            });
        }
    });
}


module.exports = { getVehicleById, createVehicle, countVehicles, getVehiculosByConcesionarioId, getAllVehicles, updateVehiculoById, deleteVehiculoById }