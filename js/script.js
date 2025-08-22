// --- 1. Elementos del DOM y Variables Globales ---
const pokedexContainer = document.getElementById('pokedex-container');
const searchInput = document.getElementById('search');
const modalContainer = document.getElementById('modal-container');
const modal = document.getElementById('modal');

let allPokemonIndex = []; // Guardará el "índice" ligero de todos los Pokémon
let offset = 0; // Para la carga infinita
const limit = 24; // Cantidad de Pokémon a cargar por tanda
let isLoading = false; // Flag para evitar cargas múltiples
let statsChart = null; // Variable para el gráfico

// --- 2. Funciones Principales de Carga ---

// Carga el "índice" ligero de todos los Pokémon al iniciar
const fetchAllPokemonIndex = async () => {
    try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=1025&offset=0`);
        const data = await response.json();
        allPokemonIndex = data.results;
    } catch (error) {
        console.error("No se pudo cargar el índice de Pokémon", error);
    }
};

// Carga un lote de Pokémon para la carga infinita
const loadMorePokemons = async () => {
    if (isLoading) return;
    isLoading = true;

    const pokemonBatchUrls = allPokemonIndex.slice(offset, offset + limit).map(p => p.url);
    const pokemonPromises = pokemonBatchUrls.map(url => fetch(url).then(res => res.json()));
    const pokemonBatchData = await Promise.all(pokemonPromises);

    pokemonBatchData.forEach(createPokemonCard);
    
    offset += limit;
    isLoading = false;
};

// --- 3. Renderizado y Creación de Tarjetas ---

const createPokemonCard = (pokemon) => {
    const card = document.createElement('div');
    card.classList.add('pokemon-card');

    const name = pokemon.name;
    const id = pokemon.id.toString().padStart(3, '0');
    const sprite = pokemon.sprites.front_default;

    // ESTRUCTURA ACTUALIZADA: El nombre y el número ahora están
    // dentro del contenedor del marco para poder posicionarlos encima.
    card.innerHTML = `
        <div class="pokemon-frame-container">
            <div class="pokemon-display">
                <img class="pokemon-sprite" src="${sprite}" alt="${name}">
            </div>
            <img class="pokemon-frame" src="img/image.png" alt="Pokemon Frame">
            <div class="pokemon-name">${name}</div>
            <div class="pokemon-number">#${id}</div>
        </div>
    `;

    card.addEventListener('click', () => openModal(pokemon));
    pokedexContainer.appendChild(card);
};

// --- 4. Lógica de Búsqueda (Modo Búsqueda) ---

const handleSearch = async () => {
    const searchTerm = searchInput.value.toLowerCase();

    if (searchTerm === '') {
        pokedexContainer.innerHTML = '';
        offset = 0;
        loadMorePokemons();
        return;
    }

    const startsWith = [];
    const contains = [];
    for (const pokemon of allPokemonIndex) {
        if (pokemon.name.startsWith(searchTerm)) {
            startsWith.push(pokemon);
        } else if (pokemon.name.includes(searchTerm)) {
            contains.push(pokemon);
        }
    }
    const filteredIndex = [...startsWith, ...contains];

    pokedexContainer.innerHTML = '<p class="loading-text">Buscando...</p>';
    if (filteredIndex.length === 0) {
        pokedexContainer.innerHTML = '<p class="loading-text">No se encontraron resultados.</p>';
        return;
    }

    const pokemonPromises = filteredIndex.map(p => fetch(p.url).then(res => res.json()));
    const searchResultsData = await Promise.all(pokemonPromises);
    
    pokedexContainer.innerHTML = '';
    searchResultsData.forEach(createPokemonCard);
};

// --- 5. Lógica del Modal ---

const openModal = (pokemon) => {
    const name = pokemon.name;
    const id = pokemon.id.toString().padStart(3, '0');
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
                backgroundColor: 'rgba(157, 247, 129, 0.4)',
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
                    ticks: { display: false }
                }
            },
            plugins: { legend: { display: false } }
        }
    });
};

// --- 6. Event Listeners ---

searchInput.addEventListener('input', handleSearch);

window.addEventListener('scroll', () => {
    if (searchInput.value === '' && (window.innerHeight + window.scrollY) >= document.body.offsetHeight - 100) {
        loadMorePokemons();
    }
});

modalContainer.addEventListener('click', (e) => {
    if (e.target === modalContainer) modalContainer.classList.remove('active');
});

// --- 7. Inicialización de la Aplicación ---

const init = async () => {
    pokedexContainer.innerHTML = '<p class="loading-text">Cargando Pokédex...</p>';
    await fetchAllPokemonIndex();

    if (allPokemonIndex && allPokemonIndex.length > 0) {
        pokedexContainer.innerHTML = '';
        loadMorePokemons();
    } else {
        pokedexContainer.innerHTML = '<p class="error-text">Error al cargar la Pokédex.<br>Revisa tu conexión o inténtalo más tarde.</p>';
    }
};

init();