$(document).ready(function () {

    function loadProfile() {
        $.ajax({
            url: '/user/profile/data',
            method: 'GET',
            success: function (res) {
                console.log(res);
                $('#nombre').text(res.name || '');
                $('#rol').text(res.rol || '');
                $('#email').text(res.email || '');
                $('#telefono').text(res.phone || 'N/A');
                $('#concesionario').text(res.concesionario || 'N/A');
            }
        })
    }

    loadProfile()

    $('#logoutButton').click(function (e) {
        e.preventDefault();

        $.ajax({
            url: '/auth/logout',
            type: 'GET',
            success: function (res) {
                window.location.href = '/auth/login';
            },
            error: function (err) {
                alert('Error al cerrar sesión');
            }
        });
    });
});