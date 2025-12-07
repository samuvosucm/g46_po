const express = require('express');
const router = express.Router();
const Concesionario = require('../models/concesionario')
const Vehiculo = require('../models/vehiculo');
const { check, validationResult } = require('express-validator');


router.get('/edit', (req, res) => {
    res.render('partials/concesionarioEditForm');
});

router.get('/form', (req, res) => {
    res.render('partials/concesionarioEditForm', { id: null });
});

router.get('/form/:id', (req, res) => {
    res.render('partials/concesionarioEditForm', { id: req.params.id });
});

module.exports = router;
