$(document).ready(function () {
    loadConcesionarios();
    getVehicles('/api/vehiculos');
});

// Cargar concesionarios

function loadConcesionarios() {
    $.ajax({
        url: '/api/concesionarios',
        type: 'GET',
        success: function (res) {
            const select = $('#filtroConcesionario');
            select.empty();
            select.append(`<option value="">Todos</option>`);

            res.forEach(concesionario => {
                select.append(
                    `<option value="${concesionario.id_concesionario}">${concesionario.nombre}</option>`
                );
            });
        }
    });
};

// Filtros

function aplicarFiltros() {
    const filtros = {
        concesionario: $('#filtroConcesionario').val(),
        ciudad: $('#filtroCiudad').val(),
        autonomiaMin: $('#filtroAutonomia').val(),
        plazas: $('#filtroPlazas').val(),
        color: $('#filtroColor').val()
    };

    let url = '/api/vehiculos?';

    Object.keys(filtros).forEach(key => {
        if (filtros[key]) {
            url += `${key}=${encodeURIComponent(filtros[key])}&`;
        }
    });

    getVehicles(url);

};

$('select, input').on('change keyup', aplicarFiltros);
