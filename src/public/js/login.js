// Login

$(document).ready(function () {

    $('#loginForm').submit(function (e) {
        e.preventDefault();

        // limpiamos errores
        $('.error-text').text('');
        $('input').removeClass('is-invalid');

        // data
        const user = {
            email: $('#email').val(),
            password: $('#password').val()
        };

        $.ajax({
            url: '/auth/login',
            type: 'POST',
            data: user,
            success: function (res) {
                if (res.success)
                    window.location.href = '/'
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
                else if (err.status === 500 || err.status === 401)
                    $('#server-error').text(err.responseJSON.message);

            }
        })
    })
})