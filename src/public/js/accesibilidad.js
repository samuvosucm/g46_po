$(document).ready(function (e) {
    // Abrir modal al hacer click
    $(document).on('click', '#accesibilidadLink', function (e) {
        e.preventDefault();
        $('#accesibilidadModal').modal('show'); // jQuery style
    });

    // Cambio de contraste
    $(document).on('click', '[data-contraste]', function () {
        var tipo = $(this).data('contraste');
        $('body').removeClass('contraste-alto contraste-daltonismo');
        if (tipo === 'alto') $('body').addClass('contraste-alto');
        if (tipo === 'daltonismo') $('body').addClass('contraste-daltonismo');
        sessionStorage.setItem('contraste', tipo);
    });

    // Tamaño de fuente
    $(document).on('click', '[data-fuente]', function () {
        var tamaño = $(this).data('fuente');
        $('body').removeClass('fuente-80 fuente-100 fuente-120');
        $('body').addClass('fuente-' + tamaño);
        sessionStorage.setItem('fuente', tamaño);
    });


    $(document).on('click', '#activarTeclado', function () {
        $('body').addClass('modo-teclado');
        sessionStorage.setItem('modo-teclado', '1');
    });

    $(document).on('click', '#desactivarTeclado', function () {
        $('body').removeClass('modo-teclado');
        sessionStorage.setItem('modo-teclado', '0');
    });

    // Aplicar preferencias guardadas al cargar
    var contraste = sessionStorage.getItem('contraste');
    if (contraste) $('body').addClass(contraste === 'alto' ? 'contraste-alto' : contraste === 'daltonismo' ? 'contraste-daltonismo' : '');

    var fuente = sessionStorage.getItem('fuente');
    if (fuente) $('body').addClass('fuente-' + fuente);

    if (sessionStorage.getItem('modo-teclado') === '1') {
        $('body').addClass('modo-teclado');
    }
});

// Atajos del teclado

$(document).keydown(function (e) {

    if (e.ctrlKey && e.code === 'KeyE') {
        e.preventDefault();
        window.location.href = '/user/panel?open=reservas';
    }

    if (e.ctrlKey && e.code === 'KeyR') {
        e.preventDefault();
        window.location.href = '/user/panel?open=vehiculos';
    }

    if (e.altKey && e.code === 'KeyV') {
        e.preventDefault();
        window.location.href = '/vehiculo/vehiculos';
    }

    if (e.ctrlKey && e.code === 'KeyM') {
        e.preventDefault();
        window.location.href = '/user/profile';
    }   

    if (e.altKey && e.code === 'KeyU') {
        e.preventDefault();
        window.location.href = '/user/admin?open=usuarios';
    }

    if (e.altKey && e.code === 'KeyC') {
        e.preventDefault();
        window.location.href = '/user/admin?open=concesionarios';
    }

    if (e.altKey && e.code === 'KeyH') {
        e.preventDefault();
        window.location.href = '/user/admin?open=vehiculos';
    }
});

// Mensaje toast

function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toastStack');

    const toastEl = document.createElement('div');
    toastEl.className = 'toast align-items-center border-0 mb-2 show';

    if (type === 'success') toastEl.classList.add('bg-success', 'text-white');
    if (type === 'danger') toastEl.classList.add('bg-danger', 'text-white');
    if (type === 'warning') toastEl.classList.add('bg-warning', 'text-dark');

    toastEl.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">${message}</div>
        </div>
    `;

    toastContainer.appendChild(toastEl);

    const toast = new bootstrap.Toast(toastEl, {
        delay: 4000,
        autohide: true
    });

    toast.show();

    toastEl.addEventListener('hidden.bs.toast', function () {
        toastEl.remove();
    });
}
