$(document).ready(function () {

    // Cargar perfil

    function loadProfile() {
        $.ajax({
            url: '/api/users/me',
            method: 'GET',
            success: function (res) {
                $('#nombre').text(res.name || '');
                $('#rol').text(res.rol || '');
                $('#email').text(res.email || '');
                $('#telefono').text(res.phone || 'N/A');
                $('#concesionario').text(res.concesionario || 'N/A');
            }
        })
    }

    loadProfile()

    // Cerrar sesión
    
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