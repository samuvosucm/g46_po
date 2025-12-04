$(document).ready(function () {

    function getConcesionarios() {
        $.ajax({
            url: '/concesionario/concesionarios',
            type: 'GET',
            success: function (res) {
                const select = $('#concesionarios');
                res.forEach(concesionario => {
                    select.append(
                        `<option value="${concesionario.id_concesionario}">${concesionario.nombre}</option>`
                    )
                });
            }
        });
    }
    
    getConcesionarios()
    
    $('#registerForm').submit(function (e) {
        e.preventDefault();

        // limpiamos errores
        $('.error-text').text('');
        $('input').removeClass('is-invalid');
        $('#server-error').text('');

        // data
        const user = {
            name: $('#name').val(),
            email: $('#email').val(),
            password: $('#password').val(),
            telefono: $('#telefono').val(),
            concesionario: $('#concesionarios').val()
        };

        $.ajax({
            url: '/auth/register',
            type: 'POST',
            data: user,
            success: function (res) {
                if (res.success)
                    window.location.href = '/auth/login';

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
})