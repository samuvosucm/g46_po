const express = require('express');
const { check, validationResult } = require('express-validator');
const router = express.Router();
const Vehiculo = require('../models/vehiculo')
const multer = require("multer");
const path = require('path');
const multerFactory = multer({
    storage: multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, path.join(__dirname, "../public/img"));
        },
        filename: function (req, file, cb) {
            const unique = Date.now() + "-" + file.originalname;
            cb(null, unique);
        }
    })
});
router.get('/reservar', (req, res) => {
    res.render('reservationForm', { currentPage: 'reservar' });
});

router.get('/vehiculos', (req, res) => {
    res.render('availableVehicles', { currentPage: 'vehiculos' });
});

router.post(
    '/create',

    multerFactory.single('imagen'),
    [
        check('matricula').notEmpty().withMessage('La matrícula es obligatoria'),
        check('marca').notEmpty().withMessage('La marca es obligatoria'),
        check('modelo').notEmpty().withMessage('El modelo es obligatorio'),
        check('anio_matriculacion').notEmpty().withMessage('El año de matriculación es obligatorio'),
        check('numero_plazas').notEmpty().withMessage('El número de plazas es obligatorio')

    ],

    function (req, res) {

        const errors = validationResult(req);
        if (!errors.isEmpty())
            return res.status(400).json({ errors: errors.mapped() });

        const vehiculo = {
            matricula: req.body.matricula,
            marca: req.body.marca,
            modelo: req.body.modelo,
            anio_matriculacion: req.body.anio_matriculacion,
            numero_plazas: req.body.numero_plazas,
            autonomia_km: req.body.autonomia_km === '' ? null : req.body.autonomia_km,
            color: req.body.color === '' ? null : req.body.color,
            estado: req.body.estado === 'disponible' ? null : req.body.estado,
            id_concesionario: req.body.concesionario === '' ? null : req.body.id_concesionario,
            imagen: null
        }

        if (req.file) {
            vehiculo.imagen = "/img/" + req.file.filename;
        }

        Vehiculo.createVehicle(vehiculo, (err, insertId) => {
            if (err) return res.status(500).json({ message: 'Error al crear vehículo' });
            res.json({ success: true });

        });

    }
);

router.get('/edit', (req, res) => {
    res.render('partials/vehiculoEditForm');
})

router.get('/bd/vehiculos', (req, res) => {
    Vehiculo.getAllVehicles((err, vehicles) => {
        if (err) return res.status(500).json({ message: 'Error fetching vehicles' });
        res.json(vehicles);
    });
});

router.delete('/delete/:id', (req, res) => {
    Vehiculo.deleteVehiculoById(req.params.id, (err, filasAfectadas) => {
        if (err) return res.status(500).json({ error: 'Error al eliminar el vehiculo' });
        if (filasAfectadas === 0) return res.status(404).json({ message: 'Vehiculo no encontrado' });
        res.status(204).send();
    });
});

router.post(
    '/edit/:id',

    multerFactory.single('imagen'),

    [
        check('matricula').notEmpty().withMessage('La matrícula es obligatoria'),
        check('marca').notEmpty().withMessage('La marca es obligatoria'),
        check('modelo').notEmpty().withMessage('El modelo es obligatorio'),
        check('anio_matriculacion').notEmpty().withMessage('El año de matriculación es obligatorio'),
        check('concesionario').notEmpty().withMessage('El concesionario es obligatorio')
    ],

    (req, res) => {

        const vehiculo = {
            matricula: req.body.matricula,
            marca: req.body.marca,
            modelo: req.body.modelo,
            anio_matriculacion: req.body.anio_matriculacion,
            numero_plazas: req.body.numero_plazas ?? null,
            autonomia_km: req.body.autonomia_km ?? null,
            color: req.body.color ?? null,
            estado: req.body.estado ?? 'disponible',
            imagen: null,
            id_concesionario: req.body.concesionario
        }
        console.log(vehiculo);

        if (req.file) {
            vehiculo.imagen = "/img/" + req.file.filename;
        }

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.mapped() });
        }
        Vehiculo.updateVehiculoById(req.params.id,
            vehiculo, (err, filasAfectadas) => {
                if (err) {
                    console.log(err);
                    return res.status(500).json({ error: 'Error al editar el vehiculo' });

                }
                if (filasAfectadas === 0) return res.status(404).json({ message: 'Vehículo no encontrado' });
                res.status(204).send();
            }
        )
    }
);
router.post(
    '/reservar',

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

        Vehiculo.createReservation({ userId, vehicleId, fechaInicio, fechaFin }, (err, insertId) => {
            if (err) return res.status(500).json({ error: 'Error creando la reserva' });
            res.json(insertId)
        })
    })

module.exports = router;
