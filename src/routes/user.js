const express = require('express');
const router = express.Router();
const Vehiculo = require('../models/vehiculo');
const User = require('../models/user')
const isAdmin = require('../middlewares/admin');
const isEmpleado = require('../middlewares/empleado');
const isAuthenticated = require('../middlewares/auth');

// perfil

router.get('/profile', isAuthenticated, (req, res) => {
    res.render('profile', { currentPage: 'perfil' })
});

// panel de empleado

router.get('/panel', isEmpleado, (req, res) => {

    res.render('userPanel', {
        currentPage: 'panel de empleado',
    });
});

router.get('/vehiculos', isEmpleado, (req, res) => {
    res.render('partials/userVehicleList');
});

router.get('/reservas', isEmpleado, (req, res) => {
    res.render('partials/reservationsTable');
});

router.get('/form', (req, res) => {
    res.render('partials/userAddForm', { id: null });
});

router.get('/form/:id', (req, res) => {
    res.render('partials/userEditForm', { id: req.params.id });
});

// panel de admin 

router.get('/admin', isAdmin, (req, res) => {
    res.render('adminPanel', { currentPage: 'panel de administrador' })
})

router.get('/admin/concesionarios', isAdmin, (req, res) => {
    res.render('partials/customTable', { title: 'Listado de Concesionarios' });
});

router.get('/admin/vehiculos', isAdmin, (req, res) => {
    res.render('partials/customTable', { title: 'Listado de Vehiculos' });
});

router.get('/admin/users', isAdmin, (req, res) => {
    res.render('partials/customTable', { title: 'Listado de Usuarios' });
});

router.get('/admin/estadisticas', isAdmin,  (req, res) => {
    res.render('partials/estadisticas');
});

module.exports = router;
