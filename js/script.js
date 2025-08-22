// --- 1. Seleccionar Elementos del DOM ---
const pokedexContainer = document.getElementById('pokedex-container');
const searchInput = document.getElementById('search');
const searchResultsContainer = document.getElementById('search-results');
const modalContainer = document.getElementById('modal-container');
const modal = document.getElementById('modal');

// --- Variables Globales ---
const pokemonCount = 151;
let allPokemons = []; // Guardará todos los datos de los Pokémon
let statsChart = null;

// --- 2. Obtención de Datos de la API ---
const fetchPokemons = async () => {
    // Obtenemos los datos de todos los Pokémon a la vez para el buscador
    const promises = [];
    for (let i = 1; i <= pokemonCount; i++) {
        const url = `https://pokeapi.co/api/v2/pokemon/${i}`;
        promises.push(fetch(url).then(res => res.json()));
    }
    allPokemons = await Promise.all(promises);
    displayPokemons(allPokemons); // Mostramos todos al inicio
};

// --- 3. Renderizado de Pokémon en el Grid ---
const displayPokemons = (pokemonList) => {
    pokedexContainer.innerHTML = ''; // Limpiar el contenedor
    pokemonList.forEach(pokemon => {
        const card = document.createElement('div');
        card.classList.add('pokemon-card');

        const name = pokemon.name;
        const id = pokemon.id.toString().padStart(3, '0');
        // Usamos el sprite clásico para el look retro
        const sprite = pokemon.sprites.front_default;

        card.innerHTML = `
            <img src="${sprite}" alt="${name}">
            <div class="pokemon-info">
                <span class="number">#${id}</span>
                <h3 class="name">${name}</h3>
            </div>
        `;

        card.addEventListener('click', () => openModal(pokemon));
        pokedexContainer.appendChild(card);
    });
};

// --- 4. Lógica del Buscador con Autocompletado ---
searchInput.addEventListener('input', () => {
    const searchTerm = searchInput.value.toLowerCase();
    searchResultsContainer.innerHTML = '';

    if (searchTerm.length > 0) {
        const filteredPokemons = allPokemons.filter(pokemon =>
            pokemon.name.toLowerCase().startsWith(searchTerm)
        );

        filteredPokemons.forEach(pokemon => {
            const resultItem = document.createElement('div');
            resultItem.classList.add('result-item');
            resultItem.textContent = pokemon.name;
            resultItem.addEventListener('click', () => {
                searchInput.value = pokemon.name;
                searchResultsContainer.innerHTML = ''; // Ocultar sugerencias
                displayPokemons([pokemon]); // Mostrar solo el Pokémon seleccionado
            });
            searchResultsContainer.appendChild(resultItem);
        });
    } else {
        displayPokemons(allPokemons); // Si se borra la búsqueda, mostrar todos
    }
});

// Ocultar sugerencias si se hace clic fuera del buscador
document.addEventListener('click', function(event) {
    if (!event.target.closest('.search-wrapper')) {
        searchResultsContainer.innerHTML = '';
    }
});

// --- 5. Lógica del Modal y Gráfico (con estilo retro) ---
const openModal = (pokemon) => {
    const name = pokemon.name;
    const id = pokemon.id.toString().padStart(3, '0');
    // Usamos el arte oficial, más grande, para el modal
    const image = pokemon.sprites.other['official-artwork'].front_default;

    modal.innerHTML = `
        <button id="close-modal-btn" class="close-btn">&times;</button>
        <div class="modal-header">
            <h2 class="name">${name}</h2>
            <span class="number">#${id}</span>
        </div>
        <div class="modal-body">
            <img src="${image}" alt="${name}">
            <div class="stats-container">
                <canvas id="statsChart"></canvas>
            </div>
        </div>
    `;
    createStatsChart(pokemon.stats);
    modalContainer.classList.add('active');

    // El botón de cerrar se crea dinámicamente, así que el listener va aquí
    document.getElementById('close-modal-btn').addEventListener('click', () => modalContainer.classList.remove('active'));
};

const createStatsChart = (stats) => {
    const ctx = document.getElementById('statsChart').getContext('2d');
    if (statsChart) statsChart.destroy();

    statsChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['HP', 'ATK', 'DEF', 'SpA', 'SpD', 'SPD'],
            datasets: [{
                label: 'Stats',
                data: stats.map(stat => stat.base_stat),
                backgroundColor: 'rgba(157, 247, 129, 0.4)', // Verde del tema
                borderColor: 'rgba(157, 247, 129, 1)',
                borderWidth: 2,
            }]
        },
        options: {
            scales: {
                r: {
                    angleLines: { color: 'rgba(157, 247, 129, 0.5)' },
                    grid: { color: 'rgba(157, 247, 129, 0.5)' },
                    pointLabels: { font: { family: "'Press Start 2P', cursive", size: 10 }, color: '#9df781' },
                    suggestedMin: 0, suggestedMax: 150,
                    ticks: { display: false } // Ocultar números del eje
                }
            },
            plugins: { legend: { display: false } }
        }
    });
};

modalContainer.addEventListener('click', (e) => {
    if (e.target === modalContainer) modalContainer.classList.remove('active');
});

// --- 6. Iniciar la aplicación ---
fetchPokemons();