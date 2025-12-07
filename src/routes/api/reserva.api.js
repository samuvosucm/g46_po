const express = require('express');
const router = express.Router();
const Reserva = require('../../models/reserva');
const { check, validationResult } = require('express-validator');

// get
router.get('/me', (req, res) => {

    const userId = req.session.user?.id_usuario;

    if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado' });
    }

    Reserva.getReservasById(userId, (err, reservas) => {
        if (err) return res.status(500).json({ error: 'Error al obtener reservas' });

        if (reservas.length === 0) {
            return res.status(404).json({ message: 'No se encontraron reservas para el usuario' });
        }

        res.json(reservas);
    });
});

router.get('/estadisticas', (req, res) => {
    Reserva.reservasByConcesionario((err, reservasConcesionarios) => {
        if (err) return res.status(500).json({ error: err.message });

        Reserva.vehiculoMasReservado((err, vehiculo) => {
            if (err) return res.status(500).json({ error: err.message });

            Reserva.totalReservas((err, total) => {
                if (err) return res.status(500).json({ error: err.message });

                res.json({
                    totalReservas: total,
                    vehiculoMasUsado: vehiculo,
                    reservasPorConcesionario: reservasConcesionarios
                });
            });
        });
    });
});

// post
router.post(
    '/',

    //validaciones
    check("fechaInicio", "La fecha de inicio es obligatoria").notEmpty(),
    check("fechaFin", "La fecha de fin es obligatoria").notEmpty(),
    check("fechaFin").custom((fechaFin, { req }) => {
        if (fechaFin <= req.body.fechaInicio)
            throw new Error('La fecha de fin debe ser posterior a la fecha de inicio')
        return true
    }),

    function (req, res) {
        const errors = validationResult(req);
        if (!errors.isEmpty())
            return res.status(400).json({ errors: errors.mapped() });

        const userId = req.session.user.id_usuario;
        const { vehicleId, fechaInicio, fechaFin } = req.body;

        Reserva.createReservation({ userId, vehicleId, fechaInicio, fechaFin }, (err, insertId) => {
            if (err) return res.status(500).json({ error: 'Error creando la reserva' });
            res.json(insertId)
        })
    }
);

module.exports = router;
