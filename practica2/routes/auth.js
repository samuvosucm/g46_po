const express = require('express');
const { check, validationResult } = require('express-validator');
const User = require('../models/user')
const router = express.Router();

// login
router.get('/login', function (req, res) {
    res.render('login', { currentPage: 'login' });
});

router.post(
    '/login',

    // validaciones
    check("password", "La contraseña es obligatoria").notEmpty(),
    //check("email", "Correo electrónico inválido")
        //.matches(/^[a-zA-Z0-9._%+-]+@ucm\.es$/),

    function (req, res) {

        const errors = validationResult(req);
        if (!errors.isEmpty())
            return res.status(400).json({ errors: errors.mapped() });

        const { email, password } = req.body;

        User.findUserByEmailAndPassword(email, password, (err, user) => {
            if (err) return res.status(500).json({ message: 'Error de conexión' });
            else if (!user) return res.status(401).json({ message: 'Email o contraseña incorrectos' });

            req.session.user = user;
            res.json({ success: true, user: user})
        });

    }
);

// register
router.get('/register', function (req, res) {
    res.render('register', { currentPage: 'register' });
});

router.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (!err) res.json({ success: true })
    })
})

module.exports = router;