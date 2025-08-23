// --- 1. Elementos del DOM y Variables Globales ---
const pokedexContainer = document.getElementById('pokedex-container');
const searchInput = document.getElementById('search');
const modalContainer = document.getElementById('modal-container');
const modal = document.getElementById('modal');
let allPokemonIndex = [];
let offset = 0;
const limit = 24;
let isLoading = false;
let statsChart = null;
const typeColors = {
    fire: '#F08030',
    grass: '#78C850',
    electric: '#F8D030',
    water: '#6890F0',
    ground: '#E0C068',
    rock: '#B8A038',
    fairy: '#EE99AC',
    poison: '#A040A0',
    bug: '#A8B820',
    dragon: '#7038F8',
    psychic: '#F85888',
    flying: '#A890F0',
    fighting: '#C03028',
    normal: '#A8A878',
    ice: '#98D8D8',
    ghost: '#705898',
    steel: '#B8B8D0',
    dark: '#705848'
};

// --- 2. Funciones Principales de Carga ---
const fetchAllPokemonIndex = async () => {
    try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=1025&offset=0`);
        const data = await response.json();
        allPokemonIndex = data.results;
    } catch (error) {
        console.error("No se pudo cargar el índice de Pokémon", error);
    }
};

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

    // Lógica para crear las insignias de tipo
    const types = pokemon.types.map(typeInfo => typeInfo.type.name);
    const typesHTML = types.map(type => {
        const typeColor = typeColors[type] || '#A8A878';
        return `<span class="pokemon-type-badge" style="background-color: ${typeColor}">${type}</span>`;
    }).join('');

    card.innerHTML = `
        <div class="pokemon-frame-container">
            <div class="pokemon-display">
                <img class="pokemon-sprite" src="${sprite}" alt="${name}">
            </div>
            <img class="pokemon-frame" src="img/image.png" alt="Pokemon Frame">
            <div class="pokemon-types">${typesHTML}</div>
            <div class="pokemon-name">${name}</div>
            <div class="pokemon-number">#${id}</div>
        </div>
    `;

    // --- LÓGICA PARA ELEGIR EL TIPO DE EFECTO (CORREGIDA Y EN SU SITIO) ---
    let main_type;
    if (pokemon.types.length > 1 && pokemon.types[0].type.name === 'normal') {
        main_type = pokemon.types[1].type.name;
    } else if (pokemon.types.length > 1 && pokemon.types[1].type.name === 'normal') {
        main_type = pokemon.types[0].type.name;
    } else {
        main_type = pokemon.types[0].type.name;
    }

    const pokemonDisplay = card.querySelector('.pokemon-display');
    const effectContainer = document.createElement('div');
    effectContainer.classList.add('effect-container');

    // --- SWITCH COMPLETO CON TODOS LOS EFECTOS ---
    switch (main_type) {
        case 'fire':
            effectContainer.classList.add('fire-effect');
            effectContainer.innerHTML = '<div class="flame"></div><div class="jet"></div>';
            pokemonDisplay.style.backgroundColor = '#4d1808';
            break;
        case 'water':
            effectContainer.classList.add('water-effect');
            effectContainer.appendChild(Object.assign(document.createElement('div'), { className: 'vortex' }));
            const cA = document.createElement('div'); cA.className = 'curtain';
            const cB = document.createElement('div'); cB.className = 'curtain';
            effectContainer.append(cA, cB);
            pokemonDisplay.style.backgroundColor = '#173b62';
            break;
        case 'grass':
            effectContainer.classList.add('grass-effect');
            appendMany(effectContainer, 10, 'leaf', () => `left: ${rand(0, 100)}%; animation-delay: ${rand(0, 3)}s; animation-duration: ${rand(2.5, 4)}s;`);
            pokemonDisplay.style.backgroundColor = '#2d4b1e';
            break;
        case 'electric':
            effectContainer.classList.add('electric-effect');
            effectContainer.innerHTML = '<div class="bolt"></div><div class="bolt"></div><div class="bolt"></div>';
            appendMany(effectContainer, 8, 'spark', () => `left:${rand(5, 95)}%; top:${rand(10, 90)}%; --t:${rand(0.9, 1.6)}s;`);
            pokemonDisplay.style.backgroundColor = '#5a5018';
            break;
        case 'ground':
            effectContainer.classList.add('ground-effect');
            appendMany(effectContainer, 3, 'pillar', () => `height:${rand(30, 70)}%; left:${rand(5, 85)}%; animation-delay:${rand(0, 0.4)}s;`);
            pokemonDisplay.style.backgroundColor = '#5d4e2c';
            break;
        case 'rock':
            effectContainer.classList.add('rock-effect');
            appendMany(effectContainer, 6, 'boulder', () => `left:${rand(0, 80)}%; top:${rand(-20, 0)}%; width:${rand(18, 30)}px; height:${rand(18, 30)}px; --t:${rand(1.2, 1.9)}s;`);
            pokemonDisplay.style.backgroundColor = '#4a4018';
            break;
        case 'fairy':
            effectContainer.classList.add('fairy-effect');
            const orb = document.createElement('div'); orb.className = 'fairy-orb';
            effectContainer.appendChild(orb);
            appendMany(effectContainer, 8, 'spark', () => `left:${rand(5, 95)}%; top:${rand(5, 95)}%; animation-delay:${rand(0, 2.5)}s;`);
            pokemonDisplay.style.backgroundColor = '#6b4551';
            break;
        case 'poison':
            effectContainer.classList.add('poison-effect');
            appendMany(effectContainer, 6, 'toxin', () => `width:${rand(18, 36)}px; height:${rand(18, 36)}px; left:${rand(5, 85)}%; top:${rand(10, 80)}%; animation-delay:${rand(0, 3.5)}s;`);
            appendMany(effectContainer, 2, 'skull', (i) => {
                const el = document.createElement('div'); el.className = 'skull';
                el.style.cssText = `left:${rand(10, 80)}%; top:${rand(10, 70)}%; font-size:${rand(16, 22)}px; animation-delay:${rand(0, 4)}s;`;
                el.innerHTML = '💀';
                effectContainer.appendChild(el);
            });
            pokemonDisplay.style.backgroundColor = '#4d194d';
            break;
        case 'bug':
            effectContainer.classList.add('bug-effect');
            appendMany(effectContainer, 10, 'swarm-particle', () => `top: ${rand(40, 90)}%; left: ${rand(10, 90)}%; animation-delay: ${rand(0, 2)}s; animation-duration: ${rand(1.5, 2.5)}s;`);
            pokemonDisplay.style.backgroundColor = '#4e550f';
            break;
        case 'dragon':
            effectContainer.classList.add('dragon-effect');
            effectContainer.appendChild(Object.assign(document.createElement('div'), { className: 'aura' }));
            pokemonDisplay.style.backgroundColor = '#30186b';
            break;
        case 'psychic':
            effectContainer.classList.add('psychic-effect');
            effectContainer.appendChild(Object.assign(document.createElement('div'), { className: 'wave' }));
            effectContainer.appendChild(Object.assign(document.createElement('div'), { className: 'flash' }));
            pokemonDisplay.style.backgroundColor = '#61253b';
            break;
        case 'flying':
            effectContainer.classList.add('flying-effect');
            appendMany(effectContainer, 3, 'gust', () => `top: ${rand(0, 80)}%; animation-delay: ${rand(0, 3)}s;`);
            pokemonDisplay.style.backgroundColor = '#4e426b';
            break;
        case 'fighting':
            effectContainer.classList.add('fighting-effect');
            effectContainer.appendChild(Object.assign(document.createElement('div'), { className: 'ki' }));
            pokemonDisplay.style.backgroundColor = '#4d1310';
            break;
        case 'normal':
            effectContainer.classList.add('normal-effect');
            const burst = document.createElement('div'); burst.className = 'impact-burst';
            for (let i = 0; i < 6; i++) {
                const line = document.createElement('div'); line.className = 'impact-line';
                line.style.transform = `rotate(${i * 30}deg)`;
                burst.appendChild(line);
            }
            effectContainer.appendChild(burst);
            pokemonDisplay.style.backgroundColor = '#4e4e39';
            break;
        case 'ice':
            effectContainer.classList.add('ice-effect');
            appendMany(effectContainer, 6, 'crystal', () => `left:${rand(10, 85)}%; bottom:${rand(5, 60)}%; transform: translate(-50%,0) scale(.2); --t:${rand(0.9, 1.5)}s; animation-delay:${rand(0, .6)}s;`);
            pokemonDisplay.style.backgroundColor = '#3a5961';
            break;
        case 'ghost':
            effectContainer.classList.add('ghost-effect');
            const apparition = document.createElement('div'); apparition.className = 'apparition';
            effectContainer.appendChild(apparition);
            const w1 = document.createElement('div'); w1.className = 'wisp'; w1.style.cssText = 'top:10%;left:12%;';
            const w2 = document.createElement('div'); w2.className = 'wisp'; w2.style.cssText = 'top:42%;left:44%;animation-delay:3s;';
            effectContainer.append(w1, w2);
            pokemonDisplay.style.backgroundColor = '#322845';
            break;
        case 'steel':
            effectContainer.classList.add('steel-effect');
            effectContainer.innerHTML = '<div class="glare"></div><div class="rim"></div>';
            pokemonDisplay.style.backgroundColor = '#565662';
            break;
        case 'dark':
            effectContainer.classList.add('dark-effect');
            effectContainer.innerHTML = '<div class="dark-aura"></div>';
            pokemonDisplay.style.backgroundColor = '#342820';
            break;
        default:
            pokemonDisplay.style.backgroundColor = typeColors[main_type] || '#A8A878';
            break;
    }

    pokemonDisplay.prepend(effectContainer);
    card.addEventListener('click', () => openModal(pokemon));
    pokedexContainer.appendChild(card);
};

// --- 4. Lógica de Búsqueda ---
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

    const types = pokemon.types.map(typeInfo => typeInfo.type.name);
    const typesHTML = types.map(type => {
        const typeColor = typeColors[type] || '#A8A878';
        return `<span class="modal-type-badge" style="background-color: ${typeColor}">${type}</span>`;
    }).join('');

    const statsTextHTML = pokemon.stats.map(stat => {
        const statName = stat.stat.name.replace('special-', 'Sp. ').replace('-', ' ');
        const statValue = stat.base_stat;
        return `<div class="stat-item"><span class="stat-name">${statName}</span><span class="stat-value">${statValue}</span></div>`;
    }).join('');

    modal.innerHTML = `
        <button id="close-modal-btn" class="close-btn">&times;</button>
        <div class="modal-header">
            <h2 class="name">${name}</h2>
            <span class="number">#${id}</span>
            <div class="modal-pokemon-types">
                ${typesHTML}
            </div>
        </div>
        <div class="modal-body">
            <div class="modal-image-container">
                <img src="${image}" alt="${name}">
            </div>
            <div class="modal-stats-container">
                <div class="stats-text-container">
                    ${statsTextHTML}
                </div>
                <div class="stats-chart-container">
                    <canvas id="statsChart"></canvas>
                </div>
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