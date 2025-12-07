const pool = require('../db');

function createReservation(data, callback) {
    pool.getConnection(function (err, con) {
        if (err) return callback(err);

        const sql = `
            INSERT INTO reservas (id_usuario, id_vehiculo, fecha_inicio, fecha_fin)
            VALUES (?, ?, ?, ?)
        `;

        con.query(
            sql,
            [data.userId, data.vehicleId, data.fechaInicio, data.fechaFin],
            function (err, result) {
                if (err) {
                    con.release();
                    return callback(err);
                }

                const updateSql = `
                    UPDATE vehiculos
                    SET estado = 'reservado'
                    WHERE id_vehiculo = ?
                `;

                con.query(updateSql, [data.vehicleId], function (err) {
                    con.release();

                    if (err) return callback(err);

                    callback(null, result.insertId);
                });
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

function reservasByConcesionario(callback) {
    pool.getConnection((err, con) => {
        if (err) return callback(err);

        const sql = `
            SELECT c.nombre AS concesionario, COUNT(r.id_reserva) AS total_reservas
            FROM concesionarios c
            LEFT JOIN vehiculos v ON c.id_concesionario = v.id_concesionario
            LEFT JOIN reservas r ON v.id_vehiculo = r.id_vehiculo
            WHERE c.activo = 1
            GROUP BY c.id_concesionario
        `;
        con.query(sql, (err, result) => {
            con.release();
            if (err) return callback(err);
            callback(null, result);
        });
    });
}

function totalReservas(callback) {
    pool.getConnection((err, con) => {
        if (err) return callback(err);

        const sql = `
            SELECT COUNT(*) AS total FROM reservas
        `;

        con.query(sql, (err, result) => {
            con.release();
            if (err) return callback(err);
            callback(null, result[0].total);
        });
    });
}

function vehiculoMasReservado(callback) {
    pool.getConnection((err, con) => {
        if (err) return callback(err);

        const sql = `
            SELECT v.marca, v.modelo, v.matricula, COUNT(r.id_reserva) AS total_reservas
            FROM vehiculos v
            LEFT JOIN reservas r ON v.id_vehiculo = r.id_vehiculo
            GROUP BY v.id_vehiculo
            ORDER BY total_reservas DESC
            LIMIT 1
        `;

        con.query(sql, (err, result) => {
            con.release();
            if (err) return callback(err);
            callback(null, result[0] || null); // null si no hay reservas
        });
    });
}



module.exports = { vehiculoMasReservado, totalReservas, createReservation, getReservasById, reservasByConcesionario }