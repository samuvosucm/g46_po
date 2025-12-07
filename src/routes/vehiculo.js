const express = require('express');
const { check, validationResult } = require('express-validator');
const router = express.Router();
const Vehiculo = require('../models/vehiculo')

router.get('/vehiculos', (req, res) => {
    res.render('availableVehicles', { currentPage: 'vehiculos' });
});

router.get('/form', (req, res) => {
    res.render('partials/vehiculoEditForm', { id: null });
});

router.get('/form/:id', (req, res) => {
    res.render('partials/vehiculoEditForm', { id: req.params.id });
});

module.exports = router;
