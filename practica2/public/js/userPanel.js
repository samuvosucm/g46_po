// ------------------- Sidebar Buttons -------------------
$(document).on('click', '#gestionarReservas', function () {
    $('#contenidoAdmin').load('/user/reservas', function () {
        $('#contenidoAdmin').data('type', 'reservas');
        loadTable('reservas');
    });
});

$(document).on('click', '#gestionarVehiculos', function () {
    $('#contenidoAdmin').load('/user/vehiculos', function () {
        getVehicles('/user/bd/vehiculos', true)
    });
});

// ------------------- Table Loading -------------------
function loadTable(type) {
    let thead = $('#customTable thead');
    thead.empty();

    let header = '<tr><th>#</th>';
    header += '<th>Fecha de Inicio</th>';
    header += '<th>Fecha de Fin</th>';
    header += '<th>Vehículo</th>';
    header += '<th></th>';
    header += '<th>Kilómetros Recorridos</th>';
    header += '<th>Incidencias</th></tr>';

    thead.append(header);

    $.ajax({
        url: '/user/bd/reservas',
        type: 'GET',
        dataType: 'json',
        success: function (data) {
            let tbody = $("#customTable tbody");
            tbody.empty();

            $('#reservasTitle').show();
            $('#reservasTableWrapper').show();
            $('#noReservasMsg').addClass('d-none');

            data.forEach((item, index) => {
                let row = '<tr>';

                row += `<td>${index + 1}</td>`;

                // Fecha inicio / fin (solo día/mes/año)
                const fechaInicio = item.fecha_inicio ? new Date(item.fecha_inicio).toLocaleDateString() : 'N/A';
                const fechaFin = item.fecha_fin ? new Date(item.fecha_fin).toLocaleDateString() : 'N/A';
                row += `<td>${fechaInicio}</td>`;
                row += `<td>${fechaFin}</td>`;

                // Vehículo
                const vehiculo = `${item.marca || ''} ${item.modelo || ''}`;
                row += `<td>${vehiculo}</td>`;

                const imagen = item.imagen ? `<img src="${item.imagen}" style="height:40px;">` : 'N/A';
                row += `<td>${imagen}</td>`;


                // Kilómetros recorridos
                row += `<td>${item.kilometros_recorridos || 0} km</td>`;

                // Incidencias
                row += `<td>${item.incidencias_reportadas || 'N/A'}</td>`;

                row += '</tr>';
                tbody.append(row);
            });
        },
        error: function (err) {
            $('#reservasTitle').hide();
            $('#reservasTableWrapper').hide();
            $('#noReservasMsg').removeClass('d-none');
        }
    });
}

// Attach click handler to all .btn-reservar buttons
$(document).on('click', '.btn-reservar', function () {
    // Get vehicle ID from data attribute
    var vehiculoId = $(this).data('vehiculo-id');

    // Set it in the hidden input inside the modal
    $('#vehiculoId').val(vehiculoId);

    // Clear previous dates
    $('#startDate').val('');
    $('#endDate').val('');

    // Show the modal using jQuery
    $('#reservationModal').modal('show'); // jQuery way
});


$('#reservationForm').submit(function (e) {
    e.preventDefault();

    // limpiamos errores
    $('.error-text').text('');
    $('input').removeClass('is-invalid');
    $('#server-error').text('');

    //data
    const data = {
        vehicleId: $('#vehicle').val(),
        fechaInicio: $('#fechaInicio').val(),
        fechaFin: $('#fechaFin').val(),
    }

    $.ajax({
        url: '/vehiculo/reservar',
        type: 'POST',
        data: data,
        success: function (res) {
            if (res.success)
                window.location.href = '/index';
        },
        error: function (err) {
            if (err.status === 400) {
                const errors = err.responseJSON.errors;
                for (const field in errors) {
                    const input = $('#' + field);
                    input.addClass('is-invalid');
                    input.next('.error-text').text(errors[field].msg);
                }
            }
            else if (err.status === 500) {
                $('#server-error').text(err.responseJSON.message);
            }
        }

    })
})

// ------------------- Sidebar toggle -------------------
$(document).on('click', '#toggle-btn', function (e) {
    e.preventDefault();
    $('#sidebar').toggleClass('expand');
});

