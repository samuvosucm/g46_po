const express = require('express');
const router = express.Router();
const Vehiculo = require('../models/vehiculo');
const User = require('../models/user')
const { check, validationResult } = require('express-validator');

// perfil
router.get('/profile', (req, res) => {
    res.render('profile', { currentPage: 'perfil' })
});

router.get('/profile/data', (req, res) => {
    const user = req.session.user;
    res.json({
        name: user.nombre,
        email: user.correo,
        rol: user.rol,
        telefono: user.telefono,
        concesionario: user.nombre_concesionario
    })
});

// reservas
router.get('/bd/reservas', (req, res) => {

    const userId = req.session.user?.id_usuario;

    if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado' });
    }

    User.getReservasById(userId, (err, reservas) => {
        if (err) return res.status(500).json({ error: 'Error al obtener reservas' });

        if (reservas.length === 0) {
            return res.status(404).json({ message: 'No se encontraron reservas para el usuario' });
        }

        res.json(reservas);
    });
});

// panel de empleado
router.get('/empleado', (req, res) => {
    res.render('userPanel', { currentPage: 'panel de empleado' })
});

router.get('/vehiculos', (req, res) => {
    res.render('partials/vehiclesList');
});

router.get('/reservas', (req, res) => {
    res.render('partials/reservationsTable');
});

// panel de admin
router.get('/admin', (req, res) => {
    res.render('adminPanel', { currentPage: 'panel de administrador' })
})

router.get('/bd/users', (req, res) => {
    User.getAllUsers((err, users) => {
        if (err) return res.status(500).json({ message: 'Error fetching users' });
        res.json(users);
    });
});

router.get('/edit', (req, res) => {
    res.render('partials/userEditForm');
});


router.get('/admin/concesionarios', (req, res) => {
    res.render('partials/customTable', { title: 'Listado de Concesionarios' });
});

router.get('/admin/vehiculos', (req, res) => {
    res.render('partials/customTable', { title: 'Listado de Vehiculos' });
});

router.get('/admin/users', (req, res) => {
    res.render('partials/customTable', { title: 'Listado de Usuarios' });
});

router.get('/bd/vehiculos', (req, res) => {

    const concesionarioId = req.session.user.id_concesionario;

    Vehiculo.getVehiculosByConcesionarioId(concesionarioId, (err, vehicles) => {
        if (err) return res.status(500).json({ error: 'Error fetching vehicles' });
        res.json(vehicles);
    });
});

router.delete('/delete/:id', (req, res) => {
    User.deleteUserById(req.params.id, (err, filasAfectadas) => {
        if (err) return res.status(500).json({ error: 'Error al eliminar el usuario' });
        if (filasAfectadas === 0) return res.status(404).json({ message: 'Usuario no encontrado' });
        res.status(204).send();
    });
});

router.put(
    '/edit/:id',

    check('nombre').notEmpty().withMessage('El nombre es obligatorio'),
    check('contrasena').notEmpty().withMessage('La contraseña es obligatoria'),
    check('correo').notEmpty().withMessage('El correo es obligatorio'),
    check("correo", "Correo inválido").isEmail(),
    /*check("correo", "Correo corporativo inválido")
        .matches(/^[a-zA-Z0-9._%+-]+@empresa\.com$/),

    check("contrasena", "La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número")
        .matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/),*/

    check("concesionario", "El concesionario es obligatorio").notEmpty(),

    (req, res) => {

        const user = {
            nombre: req.body.nombre,
            contrasena: req.body.contrasena,
            correo: req.body.correo,
            rol: req.body.rol,
            telefono: req.body.telefono ?? null,
            concesionario: req.body.concesionario
        }

        console.log(req.body);

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.mapped() });
        }
        User.updateUserById(req.params.id,
            user, (err, filasAfectadas) => {
                if (err) return res.status(500).json({ error: 'Error al editar el usuario' });
                if (filasAfectadas === 0) return res.status(404).json({ message: 'Usuario no encontrado' });
                res.status(204).send();
            }
        )
    }
);

router.post(
    '/create',

    check("nombre", "El nombre es obligatorio").notEmpty(),
    check("correo", "Correo inválido").isEmail(),
    check("contrasena", "La contraseña es obligatoria").notEmpty(),
    check("telefono", "El número de teléfono no es válido").optional({ checkFalsy: true }).isMobilePhone('es-ES'),
    check("concesionario", "El concesionario es obligatorio").notEmpty(),
    check("rol", "El rol es obligatorio").notEmpty(),
    /*check("correo", "Correo corporativo inválido")
        .matches(/^[a-zA-Z0-9._%+-]+@empresa\.com$/),

    check("contrasena", "La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número")
        .matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/),*/

    function (req, res) {

        const errors = validationResult(req);
        if (!errors.isEmpty())
            return res.status(400).json({ errors: errors.mapped() });

        const { nombre, correo, contrasena, concesionario, telefono, rol } = req.body;

        User.createUser({ nombre, correo, contrasena, telefono, concesionario, rol }, (err, insertId) => {
            if (err) return res.status(500).json({ message: 'Error al crear usuario' });
            res.json({ success: true, userId: insertId });

        });

    }
);

module.exports = router;
