// Carga de la lista de vehículos común

function getVehicles(url, showButton = false) {
    $.ajax({
        url: url,
        type: 'GET',
        success: function (vehicles) {
            const grid = $('#vehicles-grid');
            grid.empty();
            const template = $('#vehicle-template');

            vehicles.forEach(v => {
                const card = $(template.contents()).clone();

                const imgSrc = v.imagen || "/img/placeholder.png";
                const imgClass = v.imagen ? "vehicle-img card-img-top" : "vehicle-img placeholder card-img-top";

                card.find('.vehicle-img')
                    .prop('src', imgSrc)
                    .attr('class', imgClass);

                card.find('.card-title').text(`${v.marca} ${v.modelo}`);
                card.find('.matricula').text(v.matricula);
                card.find('.autonomia').text(v.autonomia_km || 0);
                card.find('.plazas').text(v.numero_plazas || 0);
                card.find('.concesionario').text(v.nombre_concesionario || 'N/A');

                if (showButton) {
                    const btn = $('<button class="btn btn-primary mt-2 btn-reservar">Reservar</button>');
                    btn.data('vehiculo-id', v.id_vehiculo);
                    card.find('.card-body').append(btn);
                }

                grid.append(card);
            });
        },
        error: function (err) {
            $('.error-text').text(err.responseJSON?.message || 'No se encontraron vehículos');

        }
    });
}