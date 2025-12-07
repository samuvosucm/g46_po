const pool = require('../db');

function createConcesionario(concesionario, callback) {
    pool.getConnection(function (err, con) {
        if (err)
            callback(err);
        else {
            const sql = "INSERT INTO concesionarios(nombre, ciudad, direccion, telefono_contacto) VALUES (?, ?, ?, ?)";

            con.query(sql, [concesionario.nombre, concesionario.ciudad, concesionario.direccion, concesionario.telefono_contacto], function (err, result) {
                con.release();
                if (err)
                    callback(err);
                else
                    callback(null, result.insertId);
            })
        }
    })
};

function getConcesionarios(callback) {
    pool.getConnection(function (err, con) {
        if (err)
            callback(err);
        else {
            const sql = "SELECT * from concesionarios WHERE ACTIVO = 1";

            con.query(sql, function (err, result) {
                con.release();
                if (err)
                    callback(err);
                else
                    callback(null, result)
            })
        }
    });
};

function countConcesionarios(callback) {
    pool.getConnection(function (err, con) {
        if (err)
            callback(err);
        else {
            const sql = "SELECT COUNT(*) AS total FROM concesionarios";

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


function deleteConcesionarioById(id, callback) {
    pool.getConnection(function (err, con) {
        if (err)
            callback(err);
        else {
            const sql = "UPDATE concesionarios SET activo = 0 WHERE id_concesionario = ?";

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

function updateConcesionarioById(id, concesionario, callback) {
    pool.getConnection(function (err, con) {
        if (err)
            (err);
        else {
            const sql = 'UPDATE concesionarios SET nombre = ?, ciudad = ?, direccion = ?, telefono_contacto = ? WHERE id_concesionario = ?';
            con.query(sql, [concesionario.nombre, concesionario.ciudad, concesionario.direccion, concesionario.telefono_contacto, id], function (err, result) {
                con.release();
                if (err)
                    callback(err);
                else
                    callback(null, result.affectedRows);
            })
        }
    })
};

function getConcesionarioById(id, callback) {
    pool.getConnection(function (err, con) {
        if (err) {
            callback(err);
        } else {
            const sql = `
                SELECT 
                    id_concesionario,
                    nombre,
                    ciudad,
                    direccion,
                    telefono_contacto
                FROM concesionarios
                WHERE activo = 1
                AND id_concesionario = ?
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

module.exports = { getConcesionarioById, createConcesionario, countConcesionarios, getConcesionarios, deleteConcesionarioById, updateConcesionarioById }