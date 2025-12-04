
const express = require('express');
const path = require('path');
const fs = require('fs');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const pool = require('./db');
const Vehiculo = require('./models/vehiculo');
const Concesionario = require('./models/concesionario');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
    secret: 'ecomarket-exam',
    resave: false,
    saveUninitialized: false
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// View engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');



app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});


/*
const productos = require('./data/productos.json');
const productosDetalle = require('./data/productos_detalle.json');
app.locals.productos = productos;
app.locals.productosDetalle = productosDetalle;
*/

// Routes
const mainRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const vehicleRoutes = require('./routes/vehiculo');
const concesionarioRoutes = require('./routes/concesionario');
const userRoutes = require('./routes/user');
app.use('/', mainRoutes);
app.use('/auth', authRoutes);
app.use('/vehiculo', vehicleRoutes);
app.use('/concesionario', concesionarioRoutes);
app.use('/user', userRoutes);

// Server
app.listen(PORT, () => {
    console.log(`EcoMarket EXAM app running at http://localhost:${PORT}`);
});
