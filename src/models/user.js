const pool = require('../db');

function createUser(user, callback) {
    pool.getConnection(function (err, con) {
        if (err) return callback(err);

        const checkSql = `SELECT id_usuario, activo FROM usuarios WHERE correo = ? LIMIT 1`;
        con.query(checkSql, [user.correo], function (err, result) {
            if (err) {
                con.release();
                return callback(err);
            }

            if (result.length > 0) {
                const existingUser = result[0];

                if (existingUser.activo === 1) {
                    con.release();
                    return callback(new Error('El correo electrónico está en uso'));
                } else {
                    // Reactivate and update inactive concesionario
                    const reactivateSql = `
                        UPDATE usuarios
                        SET nombre = ?, correo = ?, contrasena = ?, id_concesionario = ?, telefono = ?, rol = ?, activo = 1
                        WHERE id_usuario = ?
                    `;
                    con.query(
                        reactivateSql,
                        [user.nombre, user.correo, user.contrasena, user.concesionario, user.telefono, user.rol, existingUser.id_concesionario],
                        function (err, result) {
                            con.release();
                            if (err) return callback(err);
                            callback(null, { action: 'reactivated', id: existingUser.id_concesionario });
                        }
                    );
                }
            } else {
                const insertSql = `
                    INSERT INTO usuarios(nombre, correo, contrasena, id_concesionario, telefono, rol)
                    VALUES (?, ?, ?, ?, ?, ?)
                `;
                con.query(
                    insertSql,
                    [user.nombre, user.correo, user.contrasena, user.concesionario, user.telefono, user.rol],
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



function findUserByEmail(email, callback) {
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
            WHERE u.correo = ? AND u.activo = 1
            LIMIT 1
        `;

        con.query(sql, [email], function (err, result) {
            con.release();
            if (err) return callback(err);
            else if (result.length === 0) return callback(null, null);
            else return callback(null, result[0]);
        });
    });
};

function getUserById(id, callback) {
    pool.getConnection(function (err, con) {
        if (err)
            callback(err);
        else {
            const sql = `
                SELECT 
                    u.id_usuario,
                    u.nombre,
                    u.correo,
                    u.telefono,
                    u.rol,
                    u.id_concesionario,
                    c.nombre AS nombre_concesionario
                FROM usuarios u
                LEFT JOIN concesionarios c 
                ON u.id_concesionario = c.id_concesionario
                WHERE u.activo = 1
                AND u.id_usuario = ?
            `;

            con.query(sql, [id], function (err, result) {
                con.release();
                if (err)
                    callback(err);
                else
                    callback(null, result[0]);
            });
        }
    });
}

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
            SET nombre = ?, correo = ?, rol = ?, telefono = ?, id_concesionario = ?, activo = 1
            WHERE id_usuario = ?
        `;

        con.query(
            sql,
            [user.nombre, user.correo, user.rol, user.telefono, user.concesionario, id],
            function (err, result) {
                con.release();
                if (err) return callback(err);
                callback(null, result.affectedRows);
            }
        );
    });
}

module.exports = { createUser, findUserByEmail, getAllUsers, deleteUserById, updateUserById, getUserById }