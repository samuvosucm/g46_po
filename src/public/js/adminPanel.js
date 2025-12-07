$(document).ready(function () {
    const params = new URLSearchParams(window.location.search);
    const open = params.get('open');

    if (open === 'vehiculos') {
        $('#gestionarVehiculos').trigger('click');
    } else if (open === 'concesionarios') {
        $('#gestionarConcesionarios').trigger('click');
    }
    else if (open === 'usuarios') {
        $('#gestionarUsuarios').trigger('click');
    }
});

// Configuraciones de las tablas

const tableConfigs = {
    user: {
        url: "/api/users",
        idField: "id_usuario",
        columns: [
            { key: "nombre", label: "Nombre" },
            { key: "correo", label: "Correo Electrónico" },
            { key: "telefono", label: "Teléfono" },
            { key: "rol", label: "Rol" },
            { key: "nombre_concesionario", label: "Concesionario", id: "id_concesionario" }
        ],
    },

    concesionario: {
        url: "/api/concesionarios",
        idField: "id_concesionario",
        columns: [
            { key: "nombre", label: "Nombre" },
            { key: "ciudad", label: "Ciudad" },
            { key: "direccion", label: "Dirección" },
            { key: "telefono_contacto", label: "Teléfono" }
        ]
    },

    vehiculo: {
        url: "/api/vehiculos",
        idField: "id_vehiculo",
        columns: [
            { key: "matricula", label: "Matrícula" },
            { key: "marca", label: "Marca" },
            { key: "modelo", label: "Modelo" },
            { key: "anio_matriculacion", label: "Año" },
            { key: "numero_plazas", label: "Plazas" },
            { key: "autonomia_km", label: "Autonomía" },
            { key: "color", label: "Color" },
            { key: "imagen", label: "Imagen" },
            { key: "estado", label: "Estado" },
            { key: "nombre_concesionario", label: "Concesionario", id: "id_concesionario" }
        ]
    }
};

// Carga de la tabla en función de la configuración
function loadTable(type) {
    const cfg = tableConfigs[type];
    let thead = $('#customTable thead');
    thead.empty();

    let header = `<tr><th>#</th>`;
    cfg.columns.forEach(col => header += `<th>${col.label}</th>`);
    header += `<th>Acciones</th></tr>`;
    thead.append(header);

    $.ajax({
        url: cfg.url,
        type: 'GET',
        dataType: 'json',
        success: function (data) {
            let tbody = $("#customTable tbody");
            tbody.empty();

            data.forEach((item, index) => {
                let row = `<tr data-id="${item[cfg.idField]}"
                                data-type="${type}"
                                data-name="${item.nombre || item.marca || ''}">
                           <td>${index + 1}</td>`;

                cfg.columns.forEach(col => {
                    let value = item[col.key] ?? "N/A";

                    let colId;
                    if (col.id && item[col.id])
                        colId = item[col.id];

                    if (col.key === 'imagen' && value !== "N/A") {
                        value = `<img src="${value}" style="height:40px;">`;
                    }

                    row += `<td data-column="${col.key}"${colId ? ` data-id="${colId}"` : ""}>${value}</td>`;
                });


                row += $('#action-button').html();
                row += "</tr>";
                tbody.append(row);
            });
        }
    });
}

// Botones del sidebar
$(document).on('click', '#gestionarUsuarios', function () {
    $('#contenidoAdmin').load('/user/admin/users', function (response, status, xhr) {
        $('#contenidoAdmin').data('type', 'user');
        loadTable('user');

    });
});

$(document).on('click', '#gestionarConcesionarios', function () {
    $('#contenidoAdmin').load('/user/admin/concesionarios', function (response, status, xhr) {
        $('#contenidoAdmin').data('type', 'concesionario');
        loadTable('concesionario');

    });
});

$(document).on('click', '#gestionarVehiculos', function () {
    $('#contenidoAdmin').load('/user/admin/vehiculos', function (response, status, xhr) {

        $('#contenidoAdmin').data('type', 'vehiculo');
        loadTable('vehiculo');

    });
});

$(document).on('click', '#gestionarEstadisticas', function () {
    $('#contenidoAdmin').load('/user/admin/estadisticas', function (response, status, xhr) {
        cargarEstadisticas();
    });
});

$(document).on('click', '#cargarJSON', function (e) {
    e.preventDefault();
    $('#cargarJsonModal').modal('show');
});


// Función borrar

$(document).on('click', '.delete', function () {
    let tr = $(this).closest('tr');
    $('#delete-item-name').text(tr.data('name'));
    $('#confirmDelete').data('id', tr.data('id')).data('type', tr.data('type'));
});

$(document).on('click', '#confirmDelete', function () {
    let id = $(this).data('id');
    let type = $(this).data('type');
    const cfg = tableConfigs[type];

    $.ajax({
        url: `${cfg.url}/${id}`,
        type: 'DELETE',
        success: function () {
            $(`tr[data-id="${id}"]`).remove();
            $('#deleteModal').modal('hide');
        }
    });
});

// Handlers de los objetos

const tableModalHandlers = {
    user: { edit: saveEditUser, add: addUser },
    vehiculo: { edit: saveEditVehicle, add: addVehicle },
    concesionario: { edit: saveEditConcesionario, add: addConcesionario }
};

// Usuario

function saveEditUser($form, id) {
    const data = {};
    $form.find('input, select').each(function () {
        data[$(this).attr('name')] = $(this).val();
    });

    $.ajax({
        url: `/api/users/${id}`,
        type: 'PUT',
        contentType: 'application/json',
        data: JSON.stringify(data),
        success: () => { $('#editModal').modal('hide'); loadTable('user'); },
        error: handleFormErrors.bind(null, $form)
    });
}

function addUser($form) {
    const data = {};
    $form.find('input, select').each(function () {
        data[$(this).attr('name')] = $(this).val();
    });

    $.ajax({
        url: `/api/users`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(data),
        success: () => { $('#addModal').modal('hide'); loadTable('user'); },
        error: handleFormErrors.bind(null, $form)
    });
}

// Vehículos 

function saveEditVehicle($form, id) {
    const formData = new FormData();

    $form.find('input, select').each(function () {
        const name = $(this).attr('name');

        if ($(this).attr('type') === 'file') {
            formData.append(name, this.files[0]);
        } else {
            formData.append(name, $(this).val());
        }
    });

    $.ajax({
        url: `/api/vehiculos/${id}`,
        type: 'PUT',
        data: formData,
        processData: false,
        contentType: false,
        success: () => {
            $('#editModal').modal('hide');
            loadTable('vehiculo');
        },
        error: handleFormErrors.bind(null, $form)
    });
}



function addVehicle($form) {
    const formData = new FormData();

    $form.find('input, select').each(function () {
        const name = $(this).attr('name');

        if ($(this).attr('type') === 'file') {
            formData.append(name, this.files[0]);
        } else {
            formData.append(name, $(this).val());
        }
    });
    $.ajax({
        url: `/api/vehiculos`,
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: () => { $('#addModal').modal('hide'); loadTable('vehiculo'); },
        error: handleFormErrors.bind(null, $form)
    });
}


// Concesionarios

function saveEditConcesionario($form, id) {
    const data = {};
    $form.find('input, select').each(function () {
        data[$(this).attr('name')] = $(this).val();
    });

    $.ajax({
        url: `/api/concesionarios/${id}`,
        type: 'PUT',
        contentType: 'application/json',
        data: JSON.stringify(data),
        success: () => { $('#editModal').modal('hide'); loadTable('concesionario'); },
        error: handleFormErrors.bind(null, $form)
    });
}

function addConcesionario($form) {
    const data = {};
    $form.find('input, select').each(function () {
        data[$(this).attr('name')] = $(this).val();
    });

    $.ajax({
        url: `/api/concesionarios`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(data),
        success: () => { $('#addModal').modal('hide'); loadTable('concesionario'); },
        error: handleFormErrors.bind(null, $form)
    });
}

// Función editar 

$(document).on('click', '.edit', function () {
    const tr = $(this).closest('tr');
    const name = tr.data('name');
    const type = tr.data('type');
    const id = tr.data('id');

    const modalBody = $('#editModalBody');

    $.ajax({
        url: `/${type}/form/${id}`,
        type: 'GET',
        success: function (html) {
            modalBody.html(html);

            const cfg = tableConfigs[type];

            $.ajax({
                url: `${cfg.url}/${id}`,
                type: 'GET',
                success: function (data) {
                    Object.keys(data).forEach(key => {

                        const form = $('#editForm');
                        const field = form.find(`[name="${key}"]`);

                        form.data('id', id);
                        form.data('type', type);

                        // Manejar el selector de concesionarioos
                        if (field.is('select') && key === 'id_concesionario') {
                            getConcesionarios(data[key], field);


                        } else if (field.attr('type') === 'file') {
                            field.val('');
                            const preview = $('#currentImagePreview');
                            if (preview.length && data[key]) {
                                preview.attr('src', data[key]).show();
                            }
                        }
                        else {
                            field.val(data[key] ?? '');
                        }
                    });

                    $('#editModal').modal('show');

                },
                error: function (err) {
                    console.error('Error fetching data:', err);
                }
            });
        },
        error: function (err) {
            console.error('Error loading form HTML:', err);
        }
    });
});

$(document).on('click', '#saveEdit', function () {
    const $form = $('#editForm');
    const id = $form.data('id');
    const type = $form.data('type');

    tableModalHandlers[type].edit($form, id, type);

});

// Función añadir
$(document).on('click', '.add', function (e) {
    e.preventDefault();

    const type = $('#contenidoAdmin').data('type').toLowerCase();

    const modalBody = $('#addModalBody');

    $.ajax({
        url: `/${type}/form`,
        type: 'GET',
        success: function (html) {
            modalBody.html(html);

            const form = modalBody.find('form');
            form.attr('id', 'addForm');
            form.data('type', type);

            if (form.find('#id_concesionario').length) {
                getConcesionarios();
            }

            $('#addModal').modal('show');
        },
        error: function (err) {
            console.error('Error fetching data:', err);
        }
    });
});

$(document).on('click', '#addItem', function (e) {

    e.preventDefault();
    const form = $('#addForm');
    const type = $(form).data('type');

    tableModalHandlers[type].add(form, type);
});


// helpers para los errores
function handleFormErrors($form, err) {
    $form.find('.form-errors').text('');
    $form.find('input').removeClass('is-invalid');
    $form.find('select').removeClass('is-invalid');
    $form.find('.error-text').text('');

    if (err.status === 400) {
        const errors = err.responseJSON.errors;
        for (const field in errors) {
            const input = $form.find(`[name="${field}"]`);
            input.addClass('is-invalid');
            input.next('.error-text').text(errors[field].msg);
        }
    } else if (err.status === 404) {
        $form.find('.form-errors').text(err.responseJSON?.message || 'Recurso no encontrado');
    } else if (err.status === 500 || err.status === 401) {
        $form.find('.form-errors').text(err.responseJSON?.message || 'Error del servidor');
    }
}

function getFormData($form, isFile = false) {
    if (isFile) {
        const formData = new FormData($form[0]);
        return formData;
    } else {
        const data = {};
        $form.find('input, select').each(function () {
            data[$(this).attr('name')] = $(this).val();
        });
        return data;
    }
}

// Toggle del sidebar

$(document).on('click', '#toggle-btn', function (e) {
    e.preventDefault();
    $('#sidebar').toggleClass('expand');
});

// Cargar concesionarios

function getConcesionarios(selectedId = null, select = null) {
    const targetSelect = select || $('#id_concesionario');
    $.ajax({
        url: '/api/concesionarios',
        type: 'GET',
        success: function (res) {
            targetSelect.empty();

            const placeholderSelected = !selectedId ? 'selected' : '';
            targetSelect.append(`<option value="" ${placeholderSelected}>Selecciona un concesionario</option>`);

            res.forEach(concesionario => {
                const isSelected = concesionario.id_concesionario == selectedId ? 'selected' : '';
                targetSelect.append(
                    `<option value="${concesionario.id_concesionario}" ${isSelected}>${concesionario.nombre}</option>`
                );
            });
        }
    });
}

// Procesar el JSON

$(document).on('click', '#procesarJsonBtn', function () {

    $('#cargarJsonModal').modal('hide');

    const input = $('#cargarJsonModal input[type="file"]')[0];
    if (!input.files || input.files.length === 0) {
        showToast("JSON no seleccionado", "danger");
        return;
    }

    const file = input.files[0];
    const reader = new FileReader();

    reader.onload = function (e) {

        try {
            data = JSON.parse(e.target.result);
        } catch (err) {
            showToast("El archivo JSON no es válido", "danger");
            return;
        }

        let index = 0;

        const { concesionarios = [], vehiculos = [] } = data;

        cargarConcesionarios(concesionarios);
        cargarVehiculos(vehiculos);

    };

    reader.readAsText(file);
});

function cargarConcesionarios(concesionarios) {

    concesionarios.forEach(c => {

        $.ajax({
            url: '/api/concesionarios',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify(c),
            success: function (res) {
                showToast(`Concesionario ${c.nombre} guardado correctamente`, "success");
                console.log(`Concesionario ${c.nombre} guardado correctamente`);
            },
            error: function (err) {
                showToast(`Error guardando ${c.nombre}`, "danger");
                console.log(`Error guardando ${c.nombre}`);
            }
        });
    });
}
async function cargarVehiculos(vehiculos) {
    let resolveToast = null;
    let vehiculoActual = null;

    // Función que muestra un toast con confirmación y devuelve true/false
    function preguntarActualizacion(c) {
        vehiculoActual = c;

        // Creamos el toast dinámicamente
        const toastHtml = `
        <div id="confirmToast" class="toast text-bg-warning border-0 position-fixed top-50 start-50 translate-middle" role="alert" aria-live="assertive" aria-atomic="true" style="min-width: 300px; z-index:1055;">
            <div class="toast-body text-center">
                <div id="toastBody" class="mb-3">
                    El vehículo ${c.matricula} ya existe. ¿Quieres actualizarlo?
                </div>
            <div class="d-flex justify-content-center gap-2">
            <button type="button" class="btn btn-success btn-sm" id="toastYes">Sí</button>
            <button type="button" class="btn btn-danger btn-sm" id="toastNo">No</button>
            </div>
            </div>
        </div>
            `;
        $('body').append(toastHtml);

        const toastEl = new bootstrap.Toast($('#confirmToast')[0], { autohide: false });
        toastEl.show();

        return new Promise((resolve) => {
            resolveToast = resolve;

            $('#toastYes').on('click', function () {
                resolveToast(true);
                resolveToast = null;
                toastEl.hide();
                $('#confirmToast').remove();
            });

            $('#toastNo, .btn-close').on('click', function () {
                resolveToast(false);
                resolveToast = null;
                toastEl.hide();
                $('#confirmToast').remove();
            });
        });
    }

    for (let i = 0; i < vehiculos.length; i++) {
        const c = vehiculos[i];
        try {
            await $.ajax({
                url: '/api/vehiculos',
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify(c),
            });
            showToast(`Vehículo ${c.matricula} guardado correctamente`, "success");
        } catch (err) {
            if (err.status === 409) {
                const actualizar = await preguntarActualizacion(c);
                if (actualizar) {
                    try {
                        await $.ajax({
                            url: `/api/vehiculos/${err.responseJSON.id}`,
                            type: 'PUT',
                            contentType: 'application/json',
                            data: JSON.stringify(c),
                        });
                        showToast(`Vehículo ${c.matricula} actualizado`, "success");
                    } catch {
                        showToast(`Error actualizando ${c.matricula}`, "danger");
                    }
                } else {
                    showToast(`Vehículo ${c.matricula} no actualizado`, "danger");
                }
            } else {
                showToast(`Error guardando ${c.matricula}`, "danger");
            }
        }
    }
}


// Cargar estadísticas

function cargarEstadisticas() {
    $.ajax({
        url: '/api/reservas/estadisticas',
        type: 'GET',
        dataType: 'json',
        success: function (data) {
            // Total reservas
            $('#totalReservas').text(data.totalReservas ?? '0');

            // Vehículo más usado
            if (data.vehiculoMasUsado) {
                $('#vehiculoMasUsado').text(`${data.vehiculoMasUsado.marca} ${data.vehiculoMasUsado.modelo} (${data.vehiculoMasUsado.matricula}) - ${data.vehiculoMasUsado.total_reservas} reservas`);
            } else {
                $('#vehiculoMasUsado').text('N/A');
            }

            // Reservas por concesionario
            const container = $('#reservasPorConcesionario');
            container.empty();

            if (!data.reservasPorConcesionario || data.reservasPorConcesionario.length === 0) {
                container.append('<p class="text-muted">No hay reservas registradas.</p>');
                return;
            }

            data.reservasPorConcesionario.forEach(c => {
                const col = $(`
                        <div class="col-md-4 mb-3">
                            <div class="card border-primary h-100">
                                <div class="card-body d-flex justify-content-between align-items-center">
                                    <h5>${c.concesionario}</h5>
                                    <span class="badge bg-primary rounded-pill">${c.total_reservas}</span>
                                </div>
                            </div>
                        </div>
                    `);
                container.append(col);
            });
        },
        error: function (err) {
            $('#totalReservas').text('Error');
            $('#vehiculoMasUsado').text('Error');
            $('#reservasPorConcesionario').html('<p class="text-danger">Error al cargar datos</p>');
        }
    });
}