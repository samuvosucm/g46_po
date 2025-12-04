$(document).ready(function () {
    function showMessageForm(message, color) {
      const messageElement = $('#messageForm');
      messageElement.text(message);
      messageElement.css('color', color);
    }
  
    function showMainContent(userName, mensaje) {
      // Realizar una solicitud AJAX para obtener la página principal
      $.ajax({
        type: 'GET',
        url: '/mainContent',  // Ajusta la ruta según tu configuración
        data: { userName },
        success: function (data) {
            $('#registrationForm').hide();            
            $('#mainContent h1').html(data[0]);  // Actualizar el contenido de la página principal
            $('#mainContent').show();  // <-- Corrección aquí
            $('#message').text(mensaje);
            $('#message').css('color', 'darkgreen');
            $('#userName').text(data[1]);
            $('#menu').show();
            // Construir la tabla desde el objeto JSON
            buildTableFromJson(data[2]);
        },
        error: function () {
          showMessageForm('Error al cargar la página principal.', 'red');
        }
      });
    }
  
    function buildTableFromJson(tablaData) {
        // Encabezados de la tabla
        const tableHeaders = Object.keys(tablaData[0]);
      
        // Construir la tabla
        let tableHTML = '<table class="table table-bordered">';
        
        // Agregar encabezados a la tabla
        tableHTML += '<thead><tr>';
        tableHeaders.forEach(header => {
          tableHTML += `<th>${header}</th>`;
        });
        tableHTML += '</tr></thead>';
        
        // Abrir el cuerpo de la tabla
        tableHTML += '<tbody>';
      
        // Agregar filas de datos a la tabla
        tablaData.forEach(row => {
          tableHTML += '<tr>';
          // Agregar celdas de datos a la fila
          tableHeaders.forEach(header => {
            tableHTML += `<td>${row[header]}</td>`;
          });
          tableHTML += '</tr>';
        });
      
        // Cerrar el cuerpo de la tabla y la tabla en sí
        tableHTML += '</tbody></table>';
      
        // Mostrar la tabla en el elemento con el id 'tablaContainer'
        $('#tablaContainer').html(tableHTML);
    }
  

    $('#form').submit(function (event) {
      event.preventDefault();
      const username = $('#username').val();
      const password = $('#password').val();
  
      if (!username || !password) {
        showMessageForm('Por favor, complete todos los campos.', 'red');
        return;
      }

    $('#logoutButton').click(function () {
        // Ocultar el contenido principal y mostrar el formulario de registro
        $('#form')[0].reset();
        $('#mainContent').hide();
        $('#registrationForm').show();
    });
  
      // Realizar una solicitud AJAX para verificar el usuario
      $.ajax({
        type: 'POST',
        url: '/login',  // Ajusta la ruta según tu configuración
        data: { username, password },
        success: function (data) {
          if (data.success) {
            const mensaje ='¡Bienvenido de nuevo ' + username + '!';
            showMainContent(username, mensaje);
          } else {
            showMessageForm('Error al iniciar sesión. Verifica tus credenciales.', 'red');
          }
        },
        error: function () {
          showMessageForm('Error al iniciar sesión.', 'red');
        }
      });
    });
  });
  