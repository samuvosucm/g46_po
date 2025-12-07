const express = require('express');
const router = express.Router();
const Concesionario = require('../../models/concesionario');
const { check, validationResult } = require('express-validator');

// get

router.get('/', (req, res) => {
    Concesionario.getConcesionarios((err, concesionarios) => {
        if (err) return res.status(500).json({ error: 'Error fetching concesionarios' });
        res.json(concesionarios);
    })
});

router.get('/:id', (req, res) => {
    const { id } = req.params;

    Concesionario.getConcesionarioById(id, (err, user) => {
        if (err)
            return res.status(500).json({ message: 'Error fetching user' });

        if (!user)
            return res.status(404).json({ message: 'User not found' });

        res.json(user);
    });
});

// post

router.post(
    '/',

    check("nombre", "El nombre es obligatorio").notEmpty(),
    check("ciudad", "La ciudad es obligatoria").notEmpty(),
    check("direccion", "La dirección es obligatoria").notEmpty(),
    check("telefono_contacto", "El número de teléfono no es válido").isMobilePhone('es-ES'),

    function (req, res) {

        const errors = validationResult(req);
        if (!errors.isEmpty())
            return res.status(400).json({ errors: errors.mapped() });

        const concesionario = {
            nombre: req.body.nombre,
            ciudad: req.body.ciudad,
            direccion: req.body.direccion,
            telefono_contacto: req.body.telefono_contacto ?? null
        }

        Concesionario.createConcesionario(concesionario, (err, insertId) => {
            if (err) return res.status(500).json({ message: 'Error al crear concesionario' });
            res.json({ success: true, userId: insertId });

        });

    }
);

// put

router.put(
    '/:id',

    check('nombre').notEmpty().withMessage('El nombre es obligatorio'),
    check('ciudad').notEmpty().withMessage('La ciudad es obligatoria'),
    check('direccion').notEmpty().withMessage('La dirección es obligatoria'),
    check('telefono_contacto').notEmpty().withMessage('El teléfono es obligatorio'),

    (req, res) => {

        const { nombre, ciudad, direccion, telefono_contacto } = req.body;

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.mapped() });
        }
        Concesionario.updateConcesionarioById(req.params.id,
            { nombre, ciudad, direccion, telefono_contacto }, (err, filasAfectadas) => {
                if (err) return res.status(500).json({ error: 'Error al eliminar el concesionario' });
                if (filasAfectadas === 0) return res.status(404).json({ message: 'Concesionario no encontrado' });
                res.status(204).send();
            }
        )
    }
);

// delete

router.delete('/:id', (req, res) => {
    Concesionario.deleteConcesionarioById(req.params.id, (err, filasAfectadas) => {
        if (err) return res.status(500).json({ error: 'Error al eliminar el concesionario' });
        if (filasAfectadas === 0) return res.status(404).json({ message: 'Concesionario no encontrado' });
        res.status(204).send();
    });
});

module.exports = router;
