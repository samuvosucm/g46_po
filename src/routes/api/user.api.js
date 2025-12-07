const express = require('express');
const router = express.Router();
const User = require('../../models/user');
const { check, validationResult } = require('express-validator');
const bcrypt = require('bcrypt');

// get

router.get('/me', (req, res) => {
    const user = req.session.user;
    res.json({
        name: user.nombre,
        email: user.correo,
        rol: user.rol,
        telefono: user.telefono,
        concesionario: user.nombre_concesionario
    })
});

router.get('/', (req, res) => {
    User.getAllUsers((err, users) => {
        if (err) return res.status(500).json({ message: 'Error fetching users' });
        res.json(users);
    });
});

router.get('/:id', (req, res) => {
    const { id } = req.params;

    User.getUserById(id, (err, user) => {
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
    check("correo", "Correo inválido").isEmail(),
    check("contrasena", "La contraseña es obligatoria").notEmpty(),
    check("telefono", "El número de teléfono no es válido").optional({ checkFalsy: true }).isMobilePhone('es-ES'),
    check("id_concesionario", "El concesionario es obligatorio").notEmpty(),
    check("rol", "El rol es obligatorio").notEmpty(),

    check("contrasena", "La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número")
        .matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/),

    check("correo", "Correo inválido")
        .matches(/^[a-zA-Z0-9._%+-]+@ucm\.es$/),

    function (req, res) {

        const errors = validationResult(req);
        if (!errors.isEmpty())
            return res.status(400).json({ errors: errors.mapped() });

        // ✅ ENCRIPTAR CONTRASEÑA SIN AWAIT
        bcrypt.genSalt(10, function (err, salt) {
            if (err) return res.status(500).json({ message: 'Error al generar el salt' });

            bcrypt.hash(req.body.contrasena, salt, function (err, hashedPassword) {
                if (err) return res.status(500).json({ message: 'Error al encriptar la contraseña' });

                const user = {
                    nombre: req.body.nombre,
                    correo: req.body.correo,
                    contrasena: hashedPassword, // ✅ YA ENCRIPTADA
                    concesionario: req.body.id_concesionario,
                    telefono: req.body.telefono ?? null,
                    rol: req.body.rol
                }

                User.createUser(user, (err, insertId) => {
                    if (err) return res.status(500).json({ message: 'Error al crear usuario' });

                    res.json({ success: true, userId: insertId });
                });
            });
        });
    }
);


// put

router.put(
    '/:id',

    check("nombre", "El nombre es obligatorio").notEmpty(),
    check("correo", "Correo inválido").isEmail(),
    check("telefono", "El número de teléfono no es válido").optional({ checkFalsy: true }).isMobilePhone('es-ES'),
    check("id_concesionario", "El concesionario es obligatorio").notEmpty(),
    check("rol", "El rol es obligatorio").notEmpty(),
    check("correo", "Correo inválido")
        .matches(/^[a-zA-Z0-9._%+-]+@ucm\.es$/),

    (req, res) => {

        const user = {
            nombre: req.body.nombre,
            contrasena: req.body.contrasena,
            correo: req.body.correo,
            rol: req.body.rol,
            telefono: req.body.telefono ?? null,
            concesionario: req.body.id_concesionario,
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

// delete

router.delete('/:id', (req, res) => {
    User.deleteUserById(req.params.id, (err, filasAfectadas) => {
        if (err) return res.status(500).json({ error: 'Error al eliminar el usuario' });
        if (filasAfectadas === 0) return res.status(404).json({ message: 'Usuario no encontrado' });
        res.status(204).send();
    });
});


module.exports = router;
