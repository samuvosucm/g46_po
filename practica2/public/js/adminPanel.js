const tableConfigs = {
    user: {
        url: "/user/bd/users",
        idField: "id_usuario",
        columns: [
            { key: "nombre", label: "Nombre" },
            { key: "correo", label: "Correo Electrónico" },
            { key: "contrasena", label: "Contraseña" },
            { key: "telefono", label: "Teléfono" },
            { key: "rol", label: "Rol" },
            { key: "nombre_concesionario", label: "Concesionario", id: "id_concesionario" }
        ],
    },

    concesionario: {
        url: "/concesionario/concesionarios",
        idField: "id_concesionario",
        columns: [
            { key: "nombre", label: "Nombre" },
            { key: "ciudad", label: "Ciudad" },
            { key: "direccion", label: "Dirección" },
            { key: "telefono_contacto", label: "Teléfono" }
        ]
    },

    vehiculo: {
        url: "/vehiculo/bd/vehiculos",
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

// ------------------- Table Loading -------------------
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

                    // Determine if this column should have an ID
                    let colId;
                    if (col.id && item[col.id])
                        colId = item[col.id];

                    // For image columns
                    if (col.key === 'imagen' && value !== "N/A") {
                        value = `<img src="${value}" style="height:40px;">`;
                    }

                    // Add the <td> with optional data-id
                    row += `<td data-column="${col.key}"${colId ? ` data-id="${colId}"` : ""}>${value}</td>`;
                });


                row += $('#action-button').html();
                row += "</tr>";
                tbody.append(row);
            });
        }
    });
}

// ------------------- Sidebar Buttons -------------------
$(document).on('click', '#gestionarUsuarios', function () {
    $('#contenidoAdmin').load('/user/admin/users', function () {
        $('#contenidoAdmin').data('type', 'user');
        loadTable('user');
    });
});

$(document).on('click', '#gestionarConcesionarios', function () {
    $('#contenidoAdmin').load('/user/admin/concesionarios', function () {
        $('#contenidoAdmin').data('type', 'concesionario');
        loadTable('concesionario');
    });
});

$(document).on('click', '#gestionarVehiculos', function () {
    $('#contenidoAdmin').load('/user/admin/vehiculos', function () {
        $('#contenidoAdmin').data('type', 'vehiculo');
        loadTable('vehiculo');
    });
});

// ------------------- Delete -------------------
$(document).on('click', '.delete', function () {
    let tr = $(this).closest('tr');
    $('#delete-item-name').text(tr.data('name'));
    $('#confirmDelete').data('id', tr.data('id')).data('type', tr.data('type'));
});

$(document).on('click', '#confirmDelete', function () {
    let id = $(this).data('id');
    let type = $(this).data('type');

    $.ajax({
        url: `/${type}/delete/${id}`,
        type: 'DELETE',
        success: function () {
            $(`tr[data-id="${id}"]`).remove();
            $('#deleteModal').modal('hide');
        }
    });
});

// ------------------- Table Modal Handlers -------------------
const tableModalHandlers = {
    user: { edit: saveEditUser, add: addUser },
    vehiculo: { edit: saveEditVehicle, add: addVehicle },
    concesionario: { edit: saveEditConcesionario, add: addConcesionario }
};

// ------------------- USER -------------------
function saveEditUser($form, id) {
    const data = {};
    $form.find('input, select').each(function () {
        data[$(this).attr('name')] = $(this).val();
    });

    $.ajax({
        url: `/user/edit/${id}`,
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
        url: `/user/create`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(data),
        success: () => { $('#addModal').modal('hide'); loadTable('user'); },
        error: handleFormErrors.bind(null, $form)
    });
}

// ------------------- VEHICULO -------------------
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
        url: `/vehiculo/edit/${id}`,
        type: 'POST',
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
    const formData = new FormData($form[0]);

    $.ajax({
        url: `/vehiculo/create`,
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: () => { $('#addModal').modal('hide'); loadTable('vehiculo'); },
        error: handleFormErrors.bind(null, $form)
    });
}

// ------------------- CONCESIONARIO -------------------
function saveEditConcesionario($form, id) {
    const data = {};
    $form.find('input, select').each(function () {
        data[$(this).attr('name')] = $(this).val();
    });

    $.ajax({
        url: `/concesionario/edit/${id}`,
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
        url: `/concesionario/create`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(data),
        success: () => { $('#addModal').modal('hide'); loadTable('concesionario'); },
        error: handleFormErrors.bind(null, $form)
    });
}


// ------------------- Edit Modal -------------------
$(document).on('click', '.edit', function () {
    const row = $(this).closest('tr');
    openEditModal(row.data('id'), row);
});

function openEditModal(id, row) {
    const type = row.data('type');
    $("#edit-item-name").text(row.data("name"));
    $("#editModalBody").empty();

    $("#editModalBody").load(`/${type}/edit`, function () {
        const $form = $("#editForm");

        const concesionarioId = row.find("td[data-column='nombre_concesionario']").data("id");
        getConcesionarios(concesionarioId ?? null);
        $form.data('id', id).data('type', type);

        row.find("td[data-column]").each(function () {
            const col = $(this).data("column");

            // Skip file input
            if (col === "imagen") {
                const imgCell = $(this).find('img');
                if (imgCell.length > 0) {
                    $('#currentImagePreview').attr('src', imgCell.attr('src')).show();
                } else {
                    $('#currentImagePreview').hide();
                }
                return;
            }

            $form.find(`[name="${col}"]`).val($(this).text());
        });

        $('#editModal').modal('show');
    });
}

// ------------------- Save Edit -------------------
$(document).on('click', '#saveEdit', function () {
    const $form = $('#editForm');
    const id = $form.data('id');
    const type = $form.data('type');

    tableModalHandlers[type].edit($form, id, type);
});

// ------------------- Add Modal -------------------
$(document).on('click', '.add', function () {
    const type = $('#contenidoAdmin').data('type');
    $("#editModalBody").empty();

    $("#addModalBody").load(`/${type}/edit`, function () {
        const $form = $('#editForm');
        getConcesionarios();
        $form.attr('id', 'addForm');
        $form.data('type', type);
        $('#currentImagePreview').hide(); // Hide preview for add
        $('#addModal').modal('show');
    });
});

// ------------------- Add Item -------------------
$(document).on('click', '#addItem', function () {
    const $form = $('#addForm');
    const type = $form.data('type');

    tableModalHandlers[type].add($form, type);
});

// ------------------- Helpers -------------------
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



// ------------------- Sidebar toggle -------------------
$(document).on('click', '#toggle-btn', function (e) {
    e.preventDefault();
    $('#sidebar').toggleClass('expand');
});

// ------------------- Load Concesionarios -------------------
function getConcesionarios(selectedId = null) {
    $.ajax({
        url: '/concesionario/concesionarios',
        type: 'GET',
        success: function (res) {
            const select = $('#concesionario');
            select.empty();
            select.append(`<option value="">Selecciona un concesionario</option>`);

            res.forEach(concesionario => {
                const isSelected = concesionario.id_concesionario == selectedId ? 'selected' : '';
                select.append(
                    `<option value="${concesionario.id_concesionario}" ${isSelected}>${concesionario.nombre}</option>`
                );
            });
        }
    });
}


