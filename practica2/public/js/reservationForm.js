$(document).ready(function () {

    function getVehicles() {
        $.ajax({
            url: '/concesionario/vehiculos',
            type: 'GET',
            success: function (res) {
                const select = $('#vehicle');
                res.forEach(vehiculo => {
                    select.append(
                        `<option value="${vehiculo.id_vehiculo}">${vehiculo.marca}</option>`
                    )
                });
            }
        });
    }

    getVehicles();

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
});