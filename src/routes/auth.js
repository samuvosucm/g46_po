const express = require('express');
const { check, validationResult } = require('express-validator');
const User = require('../models/user')
const router = express.Router();

// login
router.get('/login', function (req, res) {
    res.render('login', { currentPage: 'login' });
});


const bcrypt = require('bcrypt');

router.post(
    '/login',

    // validaciones
    check("password", "La contraseña es obligatoria").notEmpty(),
    check("email", "Correo electrónico inválido").isEmail(),

    function (req, res) {

        const errors = validationResult(req);
        if (!errors.isEmpty())
            return res.status(400).json({ errors: errors.mapped() });

        const { email, password } = req.body;

        // Buscar usuario por email
        User.findUserByEmail(email, (err, user) => {
            if (err) return res.status(500).json({ message: 'Error de conexión' });

            if (!user)
                return res.status(401).json({ message: 'Email o contraseña incorrectos' });

            // Validar contraseña con bcrypt
            bcrypt.compare(password, user.contrasena, (err, isMatch) => {
                if (err) return res.status(500).json({ message: 'Error al validar la contraseña' });

                if (!isMatch)
                    return res.status(401).json({ message: 'Email o contraseña incorrectos' });

                // Login correcto
                req.session.user = user;
                res.json({ success: true, user: user });
            });
        });
    }
);


router.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (!err) res.json({ success: true })
    })
})

module.exports = router;