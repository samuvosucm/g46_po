$(document).ready(function () {
    const params = new URLSearchParams(window.location.search);
    const open = params.get('open');

    if (open === 'reservas') {
        $('#gestionarReservas').trigger('click');
    } else if (open === 'vehiculos') {
        $('#gestionarVehiculos').trigger('click');
    }
});


// Botones del sidebar

$(document).on('click', '#gestionarReservas', function () {
    $('#contenidoAdmin').load('/user/reservas', function (response, status, xhr) {
        $('#contenidoAdmin').data('type', 'reservas');
        loadTables();
    });
});

$(document).on('click', '#gestionarVehiculos', function () {
    $('#contenidoAdmin').load('/user/vehiculos', function (response, status, xhr) {
        getVehicles('/api/vehiculos/me', true);
    });
});

function loadTables() {
    $.ajax({
        url: '/api/reservas/me',
        type: 'GET',
        dataType: 'json',
        success: function (data) {
            // Filtrar reservas activas e inactivas
            const activas = data.filter(r => r.estado === 'activa'); 
            const inactivas = data.filter(r => r.estado !== 'activa');

            fillTable('#reservasActivasTable', activas);
            fillTable('#reservasInactivasTable', inactivas);

            // Mostrar mensaje si no hay reservas
            if (data.length === 0) {
                $('#noReservasMsg').removeClass('d-none');
            } else {
                $('#noReservasMsg').addClass('d-none');
            }
        },
        error: function (err) {
            $('#noReservasMsg').removeClass('d-none');
            $('#reservasActivasWrapper').hide();
            $('#reservasInactivasWrapper').hide();
        }
    });
}

// Rellenar tabla de reservas

function fillTable(tableSelector, data) {
    const thead = $(tableSelector + ' thead');
    const tbody = $(tableSelector + ' tbody');

    thead.empty();
    tbody.empty();

    if (data.length === 0) return;

    const header = `<tr>
        <th>#</th>
        <th>Fecha de Inicio</th>
        <th>Fecha de Fin</th>
        <th>Vehículo</th>
        <th></th>
        <th>Kilómetros Recorridos</th>
        <th>Incidencias</th>
    </tr>`;
    thead.append(header);

    data.forEach((item, index) => {
        const fechaInicio = item.fecha_inicio ? new Date(item.fecha_inicio).toLocaleDateString() : 'N/A';
        const fechaFin = item.fecha_fin ? new Date(item.fecha_fin).toLocaleDateString() : 'N/A';
        const vehiculo = `${item.marca || ''} ${item.modelo || ''}`;
        const imagen = item.imagen ? `<img src="${item.imagen}" style="height:40px;">` : 'N/A';
        const row = `<tr>
            <td>${index + 1}</td>
            <td>${fechaInicio}</td>
            <td>${fechaFin}</td>
            <td>${vehiculo}</td>
            <td>${imagen}</td>
            <td>${item.kilometros_recorridos || 0} km</td>
            <td>${item.incidencias_reportadas || 'N/A'}</td>
        </tr>`;
        tbody.append(row);
    });
}

// Reservar

$(document).on('click', '.btn-reservar', function () {
    var vehiculoId = $(this).data('vehiculo-id');

    $('#vehiculoId').val(vehiculoId);

    $('#startDate').val('');
    $('#endDate').val('');

    $('#reservationModal').modal('show'); 
});


$('#reservationForm').submit(function (e) {
    e.preventDefault();

    $('.error-text').text('');
    $('input').removeClass('is-invalid');
    $('#server-error').text('');

    const data = {
        vehicleId: $('#vehiculoId').val(),
        fechaInicio: $('#fechaInicio').val(),
        fechaFin: $('#fechaFin').val(),
    }

    $.ajax({
        url: '/api/reservas',
        type: 'POST',
        data: data,
        success: function (res) {
            $('#reservationModal').modal('hide');
            getVehicles('/api/vehiculos/me', true)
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
                $('#server-error').text(err.responseJSON.err);
            }
        }

    })
})

// Movimiento del sidebar
$(document).on('click', '#toggle-btn', function (e) {
    e.preventDefault();
    $('#sidebar').toggleClass('expand');
});

function aplicarFiltros() {
    const filtros = {
        autonomiaMin: $('#filtroAutonomia').val(),
        plazas: $('#filtroPlazas').val(),
        color: $('#filtroColor').val()
    };

    let url = '/api/vehiculos/me?';

    Object.keys(filtros).forEach(key => {
        if (filtros[key]) {
            url += `${key}=${encodeURIComponent(filtros[key])}&`;
        }
    });

    getVehicles(url, true)
};

$(document).on('change keyup', '#filtroAutonomia, #filtroPlazas, #filtroColor', aplicarFiltros);
