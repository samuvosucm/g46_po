const pool = require('../db');

function createConcesionario(concesionario, callback) {
    pool.getConnection(function (err, con) {
        if (err) return callback(err);

        const telefono = concesionario.telefono_contacto ? concesionario.telefono_contacto : null;

        // Check if a concesionario with the same nombre exists
        const checkSql = `SELECT id_concesionario, activo FROM concesionarios WHERE nombre = ? LIMIT 1`;
        con.query(checkSql, [concesionario.nombre], function (err, result) {
            if (err) {
                con.release();
                return callback(err);
            }

            if (result.length > 0) {
                const existingConcesionario = result[0];

                if (existingConcesionario.activo === 1) {
                    con.release();
                    return callback(new Error('Concesionario already exists'));
                } else {
                    // Reactivate and update inactive concesionario
                    const reactivateSql = `
                        UPDATE concesionarios
                        SET nombre = ?, ciudad = ?, direccion = ?, telefono_contacto = ?, activo = 1
                        WHERE id_concesionario = ?
                    `;
                    con.query(
                        reactivateSql,
                        [concesionario.nombre, concesionario.ciudad, concesionario.direccion, telefono, existingConcesionario.id_concesionario],
                        function (err, result) {
                            con.release();
                            if (err) return callback(err);
                            callback(null, { action: 'reactivated', id: existingConcesionario.id_concesionario });
                        }
                    );
                }
            } else {
                // Create new concesionario
                const insertSql = `
                    INSERT INTO concesionarios(nombre, ciudad, direccion, telefono_contacto, activo)
                    VALUES (?, ?, ?, ?, 1)
                `;
                con.query(
                    insertSql,
                    [concesionario.nombre, concesionario.ciudad, concesionario.direccion, telefono],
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



function findUserByEmailAndPassword(email, password, callback) {
    pool.getConnection(function (err, con) {
        if (err) return callback(err);

        const sql = `
            SELECT 
                u.id_usuario,
                u.nombre,
                u.correo,
                u.contrasena,
                u.telefono,
                u.rol,
                u.id_concesionario,
                c.nombre AS nombre_concesionario
            FROM usuarios u
            LEFT JOIN concesionarios c 
                ON u.id_concesionario = c.id_concesionario
            WHERE u.correo = ? AND u.contrasena = ? AND u.activo = 1
            LIMIT 1
        `;

        con.query(sql, [email, password], function (err, result) {
            con.release();
            if (err) return callback(err);
            else if (result.length === 0) return callback(null, null);
            else return callback(null, result[0]);
        });
    });
};


function getAllUsers(callback) {
    pool.getConnection(function (err, con) {
        if (err)
            callback(err);
        else {
            const sql = `
                SELECT 
                    u.id_usuario,
                    u.nombre,
                    u.correo,
                    u.contrasena,
                    u.telefono,
                    u.rol,
                    u.id_concesionario,
                    c.nombre AS nombre_concesionario
                FROM usuarios u
                LEFT JOIN concesionarios c 
                ON u.id_concesionario = c.id_concesionario
                WHERE u.activo = 1
            `;

            con.query(sql, function (err, result) {
                con.release();
                if (err)
                    callback(err);
                else
                    callback(null, result);
            });
        }
    });
}


function deleteUserById(id, callback) {
    pool.getConnection(function (err, con) {
        if (err) return callback(err);

        const sql = "UPDATE usuarios SET activo = 0 WHERE id_usuario = ?";

        con.query(sql, [id], function (err, result) {
            con.release();
            if (err) return callback(err);
            callback(null, result.affectedRows);
        });
    });
}

function updateUserById(id, user, callback) {
    pool.getConnection(function (err, con) {
        if (err) return callback(err);

        const sql = `
            UPDATE usuarios 
            SET nombre = ?, correo = ?, contrasena = ?, rol = ?, telefono = ?, id_concesionario = ?, activo = 1
            WHERE id_usuario = ?
        `;

        con.query(
            sql,
            [user.nombre, user.correo, user.contrasena, user.rol, user.telefono, user.concesionario, id],
            function (err, result) {
                con.release();
                if (err) { console.log(err)} return callback(err);
                callback(null, result.affectedRows);
            }
        );
    });
}


function getReservasById(id, callback) {
    pool.getConnection(function (err, con) {
        if (err)
            callback(err);
        else {
            const sql = `SELECT r.id_reserva, r.id_usuario, r.id_vehiculo, r.fecha_inicio, r.fecha_fin, r.estado,
                        r.kilometros_recorridos, r.incidencias_reportadas, v.marca, v.modelo, v.imagen
                        FROM reservas r
                        JOIN vehiculos v 
                        ON r.id_vehiculo = v.id_vehiculo
                        WHERE r.id_usuario = ?;`;

            con.query(sql, [id], function (err, reservas) {
                con.release();
                if (err)
                    callback(err);
                else
                    callback(null, reservas);
            })
        }
    })
}

module.exports = { createConcesionario, findUserByEmailAndPassword, getAllUsers, deleteUserById, updateUserById, getReservasById }