const express = require('express');
const router = express.Router();
const Vehiculo = require('../../models/vehiculo');
const { check, validationResult } = require('express-validator');
const multer = require("multer");
const path = require('path');
const multerFactory = multer({
    storage: multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, path.join(__dirname, "../../public/img"));
        },
        filename: function (req, file, cb) {
            const unique = Date.now() + "-" + file.originalname;
            cb(null, unique);
        }
    })
});

// get

router.get('/', (req, res) => {
    Vehiculo.getAllVehicles(req.query, (err, vehicles) => {
        if (err) return res.status(500).json({ message: 'Error fetching vehicles' });
        res.json(vehicles);
    });
});

router.get('/me', (req, res) => {

    const concesionarioId = req.session.user.id_concesionario;

    Vehiculo.getVehiculosByConcesionarioId({ concesionarioId, filtros: req.query }, (err, vehicles) => {
        if (err) return res.status(500).json({ error: 'Error fetching vehicles' });
        res.json(vehicles);
    });
});

router.get('/:id', (req, res) => {

    Vehiculo.getVehicleById(req.params.id, (err, vehicle) => {
        if (err) return res.status(500).json({ error: 'Error fetching vehicles' });
        res.json(vehicle);
    });
});

// post
router.post(
    '/',

    multerFactory.single('imagen'),
    [
        check('matricula').notEmpty().withMessage('La matrícula es obligatoria'),
        check('marca').notEmpty().withMessage('La marca es obligatoria'),
        check('modelo').notEmpty().withMessage('El modelo es obligatorio'),
        check('anio_matriculacion').notEmpty().withMessage('El año de matriculación es obligatorio'),
        check('numero_plazas').notEmpty().withMessage('El número de plazas es obligatorio'),
        check('autonomia_km').notEmpty().withMessage('La autonomía es obligatoria'),
        check('color').notEmpty().withMessage('El color es obligatorio'),
        check('numero_plazas')
            .notEmpty().withMessage('El número de plazas es obligatorio')
            .isInt({ min: 1, max: 10 }).withMessage('El número de plazas debe estar entre 1 y 10'),

        check('autonomia_km')
            .notEmpty().withMessage('La autonomía es obligatoria')
            .isFloat({ min: 1 }).withMessage('La autonomía debe ser mayor que 0'),
        check('anio_matriculacion')
            .notEmpty().withMessage('El año de matriculación es obligatorio')
            .matches(/^\d{4}$/).withMessage('El año de matriculación debe tener 4 dígitos'),

    ],

    function (req, res) {

        const errors = validationResult(req);
        if (!errors.isEmpty())
            return res.status(400).json({ errors: errors.mapped() });

        const vehiculo = {
            matricula: req.body.matricula,
            marca: req.body.marca,
            modelo: req.body.modelo,
            anio_matriculacion: parseInt(req.body.anio_matriculacion),
            numero_plazas: parseInt(req.body.numero_plazas),
            autonomia_km: parseInt(req.body.autonomia_km),
            color: req.body.color,
            estado: req.body.estado === 'disponible' ? null : req.body.estado,
            id_concesionario: req.body.id_concesionario === '' ? null : req.body.id_concesionario,
            imagen: null
        }

        if (req.file) {
            vehiculo.imagen = "/img/" + req.file.filename;
        }

        Vehiculo.createVehicle(vehiculo, (err, insertId) => {
            if (err) {
                if (err.code === 'ALREADY_EXISTS') {
                    return res.status(409).json({ message: 'El vehículo ya existe', id: err.id });
                }
                return res.status(500).json({ message: 'Error al crear vehículo' });
            }
            res.json({ success: true });

        });

    }
);

// put 

router.put(
    '/:id',

    multerFactory.single('imagen'),

    [
        check('matricula').notEmpty().withMessage('La matrícula es obligatoria'),
        check('marca').notEmpty().withMessage('La marca es obligatoria'),
        check('modelo').notEmpty().withMessage('El modelo es obligatorio'),
        check('anio_matriculacion').notEmpty().withMessage('El año de matriculación es obligatorio'),
        check('numero_plazas').notEmpty().withMessage('El número de plazas es obligatorio'),
        check('autonomia_km').notEmpty().withMessage('La autonomía es obligatoria'),
        check('color').notEmpty().withMessage('El color es obligatorio'),
        check('numero_plazas')
            .notEmpty().withMessage('El número de plazas es obligatorio')
            .isInt({ min: 1, max: 10 }).withMessage('El número de plazas debe estar entre 1 y 10'),

        check('autonomia_km')
            .notEmpty().withMessage('La autonomía es obligatoria')
            .isFloat({ min: 1 }).withMessage('La autonomía debe ser mayor que 0'),
        check('anio_matriculacion')
            .notEmpty().withMessage('El año de matriculación es obligatorio')
            .matches(/^\d{4}$/).withMessage('El año de matriculación no es válido'),

    ],

    (req, res) => {

        const vehiculo = {
            matricula: req.body.matricula,
            marca: req.body.marca,
            modelo: req.body.modelo,
            anio_matriculacion: parseInt(req.body.anio_matriculacion),
            numero_plazas: parseInt(req.body.numero_plazas),
            autonomia_km: parseInt(req.body.autonomia_km),
            color: req.body.color,
            estado: req.body.estado ?? 'disponible',
            imagen: null,
            id_concesionario: req.body.id_concesionario === '' ? null : req.body.id_concesionario,
        }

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
                    return res.status(500).json({ error: 'Error al editar el vehiculo' });
                }
                if (filasAfectadas === 0) return res.status(404).json({ message: 'Vehículo no encontrado' });
                res.status(204).send();
            }
        )
    }
);

// delete

router.delete('/:id', (req, res) => {
    Vehiculo.deleteVehiculoById(req.params.id, (err, filasAfectadas) => {
        if (err) return res.status(500).json({ error: 'Error al eliminar el vehiculo' });
        if (filasAfectadas === 0) return res.status(404).json({ message: 'Vehiculo no encontrado' });
        res.status(204).send();
    });
});


module.exports = router;
