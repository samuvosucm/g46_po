const express = require('express');
const path = require('path');

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Rutas estáticas
app.use(express.static(path.join(__dirname, 'public')));

// Datos
const tablaData = [
    { nombre: 'Carmelo', apellidos: 'Cotón', nota: 8 },
    { nombre: 'Felipe', apellidos: 'Lotas', nota: 7 },
    { nombre: 'Alba', apellidos: 'Didas', nota: 4 },
    { nombre: 'Aitor', apellidos: 'Tilla', nota: 6 },
    { nombre: 'Alberto', apellidos: 'Dadiscos', nota: 7 },
    { nombre: 'Borja', apellidos: 'Món de York', nota: 9 },
    { nombre: 'Carmen', apellidos: 'Opausia', nota: 8 },
    { nombre: 'Diego', apellidos: 'Norrea', nota: 5},
  ];

// Ruta para manejar el inicio de sesión
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  // Simulación de verificación de credenciales
  if (username === 'user' && password === 'pass') {
    res.json({ success: true, username: username });
  } else {
    res.json({ success: false });
  }
});

// Ruta para manejar el cierre de sesión
app.post('/logout', (req, res) => {
  res.sendStatus(200);
});

// Ruta para obtener la página principal
app.get('/mainContent', (req, res) => {
  const userName = req.query.userName;
  const mainContent = [
        "Bienvenido a la Página Principal"
        ,userName, tablaData
    ];
   
  res.send(mainContent);
});

// Iniciando el servidor
app.listen(3000, () => {
  console.log(`Servidor en ejecución en http://localhost:3000`);
});
